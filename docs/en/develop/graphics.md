# Graphics and screenshots

This page explains how an Android 17 instance's picture is drawn on the host GPU and how it reaches the window, what the refresh rate setting controls, and where the shared-memory screenshots used by tools like MAA come from. The engine's patches are in `patches/engine/` of the ModAVD repository (goldfish, gfxstream), the window program's in `patches/window/`; the capture library and the MuMu-compatible shell are in [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras).

For the rendering path of Android 14 instances, see [the archive](../archive/classic-engine#graphics).

## The rendering path {#render}

In the guest everything goes through Vulkan: ANGLE translates GLES calls into Vulkan inside the guest, and together with the game's own Vulkan calls they go through a shared ring buffer (ASG) to the host, where gfxstream hands them to the host's Vulkan driver.

```mermaid
flowchart TD
  subgraph guest["Guest Android"]
    G1["The game's GLES calls"] --> ANGLE["ANGLE<br/>translates to Vulkan"]
    G2["The game's Vulkan calls"] --> ENC["the guest Vulkan driver<br/>vulkan.ranchu.so"]
    ANGLE --> ENC
    SF["SurfaceFlinger<br/>(composition handed to the host)"]
  end
  ENC --> ASG["ASG ring buffer<br/>virtio-gpu"]
  SF --> ASG
  subgraph host["Host: the qemu process"]
    ASG --> RT["gfxstream render threads<br/>one per guest graphics thread"]
    RT --> VK["the host Vulkan driver"]
    VK --> CB["the composed main display"]
    CB --> DISP["goldfish's display pipeline<br/>reads it back and serves the readers"]
  end
  DISP --> WIN["the window fishtank.exe<br/>pixels over shared memory, frame info over gRPC"]
  DISP --> SHM["the screenshot shared memory (below)"]
```

- **Hardware and software rendering**: set by `hw.gpu.mode` in `config.ini`. `host` uses the GPU; `software` uses the bundled lavapipe, which runs entirely on the CPU and is slow for games. Without a usable GPU driver the engine also ends up on lavapipe; the manager reads the renderer after boot and warns about it.
- **The window**: `fishtank.exe` connects to the engine over gRPC. The engine writes the pixels straight into shared memory, gRPC only carries the frame information, and scaling is done in the window. While the window is minimized or hidden, or the computer is locked, it receives no frames.
- **Composition**: by default the host puts the layers together. If you suspect it of a garbled picture, write `next_host_composer = "off"` under `[emulator]` in the instance's `modavd.toml`; after a cold boot Android composes by itself.

What we changed on this path, by purpose:

| Change | Notes |
|---|---|
| ReBAR hidden | On a discrete GPU, memory that is both device-local and host-visible is reported to Android as device-local only, so games do not write into video memory piece by piece. The manager always starts the engine with `ANDROID_EMU_VK_HIDE_REBAR=1` |
| Render threads sleep less | When a thread runs out of commands it spins for 200 microseconds before sleeping, which saves a wake-up. `ANDROID_EMU_ASG_AWAKE_SPIN_US` changes the time, `0` turns it off |
| ASTC textures | Decoded to RGBA8 by default. `ANDROID_EMU_VK_ASTC_BC3=2` converts two-dimensional, single-layer SRGB color textures to BC3, which takes less video memory; the rest stays as it is |
| Batched descriptor updates | The start arguments turn on `VulkanBatchedDescriptorSetUpdate`, which removes a large number of synchronous round trips between the guest and the host |
| Memory use | The Vulkan staging area grows on demand, thread stacks are reserved but not committed, large buffers are returned after use, and on NVIDIA image memory is allocated later |
| Correct pictures | Buffers are composed in the layout the guest released them in (garbled pictures on AMD), and the dimming behind dialogs is no longer too dark |
| Process exit | When a game is force-killed, its render threads are cleaned up properly instead of spinning |

Set environment variables before you start the manager; a manager that is already running does not see new values. The launcher only passes the variables it knows on to QEMU, so a new switch also needs a change to `env_passthrough_device.cc` in goldfish.

## Refresh rate {#fps}

- The setting is written to `hw.lcd.vsync` in `config.ini`, that is, the refresh rate of the virtual display. The choices are [`NextFPSChoices`](https://github.com/ModAVD/ModAVDManager/blob/main/internal/engine/engine.go) in `internal/engine/engine.go`; the default is 60 Hz.
- Above 60 Hz, the manager sets Android's minimum and peak refresh rates to this value after boot and turns off matching the content frame rate; otherwise Android still renders at a divisor of it. Going back to 60 Hz or lower restores the original settings.
- For a game with a frame cap, choose a refresh rate that is a multiple of the cap, so that the frames are evenly spaced: a game capped at 30 fps alternates between 22 ms and 44 ms at 45 Hz.

## Screenshot shared memory {#shm}

MAA, MaaFramework and AUTO-MAS do not take screenshots through adb; they read directly the latest frame the engine puts in shared memory, a few milliseconds per picture.

```mermaid
flowchart TD
  D["goldfish's display pipeline<br/>a frame of the main display"] --> VS["VideoShareWriter<br/>converts to BGRA, at most 30 frames per second"]
  VS --> SHM[("SHM_videmulator#60;console port#62;<br/>24-byte header + BGRA pixels")]
  SHM --> LIB["the capture library modavd_extras.dll<br/>reads a whole frame by seqlock"]
  LIB --> MAA["MAA (the ModAVD connection preset)"]
  LIB --> OTHER["manager card thumbnails, the screen view,<br/>tools that load the capture library directly"]
  LIB --> SHIM["the MuMu-compatible shell<br/>external_renderer_ipc.dll"]
  SHIM --> OLDMAA["tools that only know MuMu's interface<br/>(MAA before v6.23.0, etc.)"]
```

- **Who opens it**: `-share-vid` in the start arguments. It is on from the start, headless instances included.
- **Format**:
  - The shared memory is called `SHM_videmulator<console port>`; the first 24 bytes are width, height, fps and frame number (4 bytes each) and a timestamp (8 bytes), followed immediately by width × height × 4 bytes of BGRA pixels, rows from top to bottom;
  - The picture is not rotated; it has the virtual display's own orientation;
  - When the resolution changes the memory is rebuilt; the capture library returns "the size changed", and it has to be reopened.
- **How a frame is written in**: the frame number is incremented by 1 (to odd) before the pixels are written, and by 1 again (to even) after writing; that is, a seqlock. When the picture changes faster than 30 times a second, frames in between are skipped, but the last one is always written, so after an animation stops you get the picture it stopped at.
- **How it is read**:
  - When the capture library sees the seqlock marker (bit 31 of the fps in the header), it waits for the frame number to become even before copying, and after copying checks that the frame number has not changed before counting it as a whole frame; it tries at most 3 times, and returns "not ready" if that fails;
  - The capture library uses the console port to find which engine process it is; when that process exits, the shared memory is released, so the next instance can rebuild it at its own size.
- **Taps**: the capture library sends multi-touch with `event send` on the emulator console. It goes straight to the main display's virtual touchscreen, without adb and without anything installed in the guest.
- **The MuMu-compatible shell**:
  - It is for tools that only know MuMu's screenshot interface. The shell exports a few functions with the same names (`nemu_connect`, `nemu_capture_display`, etc.), and inside uses the capture library to read ModAVD's shared memory;
  - The number-to-port mapping is computed from `portBase` in `mas-avd.json`, and it also recognizes the number MAA derives from `emulator-<port>`;
  - Output is RGBA, rows from bottom to top, following MuMu's format. Before the first frame is out, a black picture is handed over, so MAA does not give up on this path when connecting. A frame that might be torn is retried for at most 10 rounds; torn frames are never handed over;
  - The shell only handles screenshots; taps go through adb or MaaTouch. For how to set it up, see [Connect MAA to ModAVD](../guide/maa).

## The host IME's channel {#ime}

- The input method in the guest, `org.modavd.ime`, listens on the abstract local socket `modavd_ime`. It opens no TCP port and only accepts connections from shell and root.
- The window program connects to it through the instance's private adb. After connecting, it first checks that the socket really belongs to this input method, and sends no text if it does not.
- The guest tells the window whether a text field has the focus and where the cursor is. When one does, the window enters "text mode" and sends over what the Windows IME composes and commits. Outside text mode, keys go straight to the app as usual.
- The frame format is in [protocol-v1.en.md](https://github.com/ModAVD/ModAVDHostIME/blob/main/docs/protocol-v1.en.md); for the guest side, see [The host IME](./ime).
