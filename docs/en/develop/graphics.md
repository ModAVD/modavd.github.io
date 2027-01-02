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

- **Hardware and software rendering**: set by `next_render_mode` under `[emulator]` in `modavd.toml`; when it is missing or `"auto"`, by `hw.gpu.mode` in `config.ini`. Hardware rendering (`"hardware"`, `host` in `config.ini`) uses the GPU; software rendering (`"software"`) uses the bundled lavapipe, which runs entirely on the CPU and is slow for games. Without a usable GPU driver the engine also ends up on lavapipe.
- **The software rendering warning**: at the first initialization, after the render setting has changed, or when no renderer has been read yet, the manager reads the Vulkan device name from `dumpsys SurfaceFlinger` and warns when it is a software renderer. Instances with a custom GPU vendor or name are skipped.
- **The window**: `fishtank.exe` connects to the engine over gRPC. The engine writes the pixels straight into shared memory, and gRPC only carries the frame information. The window has the graphics card scale the picture to its real pixels and show it (D3D11 with DirectComposition); Qt still draws the title bar and the menus. After an error of the graphics card, over Remote Desktop, or while a notice covers the picture, Qt draws the picture with the CPU instead. `next_window_gpu = "off"` under `[emulator]` always uses the CPU, from the next time the window opens. The line `Window picture:` in the window's log says which way is in use and why. While the window is minimized or hidden, or the computer is locked, it receives no frames.
- **The orientation**: the window reads it through the instance's private adb. After adb disconnects, the window goes on showing the picture and taking touches with the last orientation it confirmed, and confirms it again once adb is back. Before the first reading it takes no touches.
- **Composition**: by default the host puts the layers together. If you suspect it of a garbled picture, write `next_host_composer = "off"` under `[emulator]` in the instance's `modavd.toml`; after a cold boot Android composes by itself.

What we changed on this path, by purpose:

| Change | Notes |
|---|---|
| ReBAR hidden | On a discrete GPU, memory that is both device-local and host-visible is reported to Android as device-local only, so games do not write into video memory piece by piece. The manager always starts the engine with `ANDROID_EMU_VK_HIDE_REBAR=1` |
| Render threads sleep less | When a thread runs out of commands it spins for 200 microseconds before sleeping, which saves a wake-up. `next_gpu_low_latency = "off"` turns it off from the next start |
| ASTC textures | Stored as BC7 by default, which takes less video memory. `next_texture_compression = "off"` goes back to RGBA8 from the next start. Details are below the table |
| Batched descriptor updates | The start arguments turn on `VulkanBatchedDescriptorSetUpdate`, which removes a large number of synchronous round trips between the guest and the host |
| Memory use | The Vulkan staging area grows on demand, thread stacks are reserved but not committed, large buffers are returned after use, and on NVIDIA image memory is allocated later |
| Correct pictures | Buffers are composed in the layout the guest released them in (garbled pictures on AMD), and the dimming behind dialogs is no longer too dark |
| Process exit | When a game is force-killed, its render threads are cleaned up properly instead of spinning |

ASTC textures stored as BC7:

- **Size**: 1 byte per pixel, where RGBA8 takes 4.
- **What is converted**: the LDR formats, SRGB and UNORM, with any block size. Only two-dimensional, single-layer, single-sample textures that are just sampled are converted, up to 8192×8192 pixels in total. The rest is decoded to RGBA8, and so is everything when the GPU lacks something the conversion needs.
- **How**: in tiles of 2048×2048, one dispatch each, so that the GPU can switch to other work in between.
- **The cost**: when a game changes a small part of a large atlas in every frame, the whole mip level is converted again each time, which is slower than RGBA8 ([ModAVD#1076](https://github.com/ModAVD/ModAVD/issues/1076)).
- **Which one is in use**: the number after `ASTC BC3 mode` in the emulator log is what this boot really uses. `0` is RGBA8, `2` converts only SRGB to BC3, and `3` is the default, BC7. When the GPU cannot use BC7 it is `0`, and the same line says what is missing.

The `next_` switches above go under `[emulator]` in the instance's `modavd.toml`. `next_window_gpu`, `next_gpu_low_latency` and `next_texture_compression` exist only on Windows. The manager turns them into environment variables for the engine or the window; the mapping is in the manager's [`next_env.go`](https://github.com/ModAVD/ModAVDManager/blob/main/internal/instsettings/next_env.go). The launcher only passes the variables it knows on to QEMU, so a new switch also needs a change to `env_passthrough_device.cc` in goldfish.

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
  - The picture is not rotated; it has the virtual display's own orientation. Since 0.64.3 the virtual display of a portrait instance is itself upright on the new engine on Windows. On Linux and macOS it is still wide and Android rotates it, so the picture lies on its side. When an app turns the screen, the picture lies on its side on every system;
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
