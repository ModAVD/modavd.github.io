# Graphics and screenshots

This page explains how the guest's picture is drawn on the host GPU, what the frame rate setting controls, and where the shared-memory screenshots used by tools like MAA come from. The emulator patches are in `patches/` of the ModAVD repository (qemu, gfxstream); the capture library and the MuMu-compatible shell are in [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras).

## The rendering path {#render}

The instance uses the Android 14 (API 34) Google APIs x86_64 image, with graphics going through gfxstream: the encoder in the guest writes GLES and Vulkan calls into a shared ring buffer (ASG); on the host, one thread per render context reads them out and hands them to the host GPU.

```mermaid
flowchart TD
  subgraph guest["Guest Android"]
    G1["The game's GLES calls"] --> ENC["the guest encoder"]
    G2["The game's Vulkan calls"] --> ENC
    SF["SurfaceFlinger<br/>(composition handed to the host)"]
  end
  ENC --> ASG["ASG ring buffer"]
  SF --> ASG
  subgraph host["Host: gfxstream inside the qemu process"]
    ASG --> RT["RenderThread<br/>one per render context"]
    RT --> GLES["GLES decode → converted to desktop OpenGL (WGL)"]
    RT --> VK["Vulkan decode → host Vulkan"]
    GLES --> CB["ColorBuffer<br/>(shared by GL and Vulkan)"]
    VK --> CB
    CB --> POST["FrameBuffer::post"]
  end
  GLES --> GPU["the host GPU driver"]
  VK --> GPU
  POST --> WIN["the emulator window (with a window)"]
  POST --> SHM["the screenshot shared memory (below)"]
```

- The manager always passes `-gpu host` at start: GLES is converted to desktop OpenGL (WGL) on the host, and Vulkan calls the host's Vulkan driver directly. This also avoids the automatic mode being switched to software rendering when there is no window. GuestAngle is not turned on on Windows.
- **What we changed on this path** (about 100 gfxstream patches; the main groups are below):
  - **ASTC textures**: gfxstream's ASTC / ETC2 emulation is turned on; on the Vulkan path, ASTC is converted into BC3, which the GPU can use directly. By default only colour textures are converted; at boot the GPU's capability is checked first, and if it is not enough, it falls back to decoding into RGBA8. `ANDROID_EMU_VK_ASTC_BC3=0` decodes everything into RGBA8, `=1` converts everything.
  - **ASG**: when the render thread has no work, it spins for 200 µs before sleeping, saving one wake-up delay (`ANDROID_EMU_ASG_AWAKE_SPIN_US`, `0` restores upstream); destroying a context no longer gets stuck on a full channel.
  - **Memory types**: non-cached host-visible memory is allocated with caching (`ANDROID_EMU_VK_WC_AS_CACHED=0` turns this off); the manager hides ReBAR at start (`ANDROID_EMU_VK_HIDE_REBAR=1`).
  - **Stability**: a failed WGL context switch no longer reports success; holding the lock while draining the render thread; an unrecognized Vulkan extension structure no longer makes the host exit (*Arknights: Endfield*); cleaning up the resources of a guest process that has died, and so on.
  - **Memory use**: staging buffers start at 16 MB and grow on demand; thread stacks are kept but not committed.

## Frame rate {#fps}

- The frame rate setting writes `hw.lcd.vsync` in `config.ini`, that is, the display's refresh rate. The manager only offers the three steps 15, 30 and 60; other values fall to the nearest lower step at start.
- It controls two things at once: as a startup property it tells the guest the rhythm of composition, and it sets the period of the host's VsyncThread.
- Only divisors of 30 are offered, because a game locked at 30 fps gets alternating long and short frame intervals at other refresh rates (at 45, alternating 22 ms / 44 ms, for example).

## Screenshot shared memory {#shm}

MAA, MaaFramework and AUTO-MAS do not take screenshots through adb; they read directly the latest frame the emulator process puts in shared memory, a few milliseconds per picture.

```mermaid
flowchart TD
  P["FrameBuffer::post<br/>(a frame composed by the guest)"] --> RB["Asynchronous readback to a PBO<br/>BGRA, three buffers in rotation"]
  RB --> BR["GpuFrameBridge<br/>repeats the last frame every 41 ms when there is no new one"]
  BR --> VS["VideoFrameSharer<br/>copies into shared memory"]
  VS --> SHM[("SHM_videmulator#60;console port#62;<br/>24-byte header + BGRA pixels")]
  SHM --> LIB["the capture library modavd_extras.dll<br/>reads a whole frame by seqlock"]
  LIB --> SHIM["the MuMu-compatible shell<br/>external_renderer_ipc.dll"]
  SHIM --> OLDMAA["tools that only know MuMu's interface<br/>(MAA before v6.23.0, etc.)"]
  LIB --> MAA["MAA (the ModAVD connection preset)"]
  LIB --> OTHER["manager card thumbnails, the screen view,<br/>tools that load the capture library directly"]
  ADB["For comparison: adb screencap"] -.->|"captured by SurfaceFlinger in the guest,<br/>sent through adb,<br/>not through shared memory"| X["the caller"]
```

- **Who opens it**: after boot, the manager sends `screenrecord webrtc start` through the console, then makes SurfaceFlinger repaint once (otherwise a still picture is black in the shared memory). When the capture library cannot open the shared memory, it also sends this command itself.
- **Format**:
  - The shared memory is called `SHM_videmulator<console port>`; the first 24 bytes are width, height, fps and frame number (4 bytes each) and a timestamp (8 bytes), followed immediately by width × height × 4 bytes of BGRA pixels, rows from top to bottom.
  - The size is fixed at creation; when the resolution changes, the capture library returns "the size changed", and it has to be reopened.
  - The fps in the header is always written as 60, unrelated to the frame rate setting.
- **How a frame is written in**: the copy lags one frame behind. The frame number is incremented by 1 (to odd) before the pixels are written, and by 1 again (to even) after writing; that is, a seqlock.
  - By default it is now copied synchronously on the render thread. In the 0.47.0 regression, headless instances had 0 torn frames in 3601 captures; instances with a window still had a few (screenshot library 6/3601, shim 8/3601), about half of what the 0.46.0 copy thread had (library 11/5401, shim 37/3601).
  - `ANDROID_EMU_SHM_SYNC_COPY=0` falls back to the copy thread.
  - The emulator log records one line of copy statistics every minute.
- **How it is read**:
  - When the capture library sees the seqlock marker (bit 31 of the fps in the header), it waits for the frame number to become even before copying, and after copying checks that the frame number has not changed before counting it as a whole frame; it tries at most 3 times, and returns "not ready" if that fails.
  - Older emulators do not have this marker; it falls back to the "frame number the same before and after the copy" check.
  - The capture library uses the console port to find which emulator process it is; when that process exits, the shared memory is released, so the next instance can rebuild it at its own size.
- **The MuMu-compatible shell**:
  - It is for tools that only know MuMu's screenshot interface (such as MAA before v6.23.0; later MAA picks the "ModAVD" connection preset and loads the capture library directly). The shell exports a few functions with the same names (`nemu_connect`, `nemu_capture_display`, etc.), and inside uses the capture library to read ModAVD's shared memory.
  - The number-to-port mapping is computed from `portBase` in `mas-avd.json`, and it also recognizes the number MAA derives from `emulator-<port>`.
  - Output is RGBA, rows from bottom to top, following MuMu's format.
  - Before the first frame is out, a black picture is handed over first, so MAA does not give up on this path when connecting.
  - A frame that might be torn is retried for at most 10 rounds; torn frames are never handed over.
  - The shell only handles screenshots; taps still go through adb or MaaTouch. For how to set it up, see [Older MAA: set it up as MuMu](../guide/maa#mumu).

## The host IME's channel {#ime}

- The emulator patch registers a goldfish pipe service `modavd_ime`.
- The frame format is a 4-byte little-endian length plus payload; the first byte of the payload is the type:
  - Guest to host: `V` version, `F` focused edit box, `R` cursor position;
  - Host to guest: `C` commit, `P` composing, `E` end composing, `K` key, `D` delete.
- On Windows, when a window enters "text mode", the Windows IME's composing and committed text go through this channel.
- The console command `ime commit <text>` also goes through it, so scripts can type text in any language this way.
- On the guest side, see [Overall architecture](./architecture#guest).