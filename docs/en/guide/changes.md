# How ModAVD differs from the official emulator

ModAVD is Google's next-generation Android Emulator (the goldfish launcher, QEMU 11, gfxstream and libslirp) with its own patches. This page lists only what you notice when using it. For the individual patches, see [`patches/engine/`](https://github.com/ModAVD/ModAVD/tree/main/patches/engine) in the ModAVD repository, and [`patches/window/`](https://github.com/ModAVD/ModAVD/tree/main/patches/window) for the window program. For the changes in each version, see the [Release notes](https://github.com/ModAVD/ModAVD/releases).

## Nothing is sent out

The emulator does not upload usage statistics or crash reports, does not check for updates at boot, and does not download feature flags. Crash dumps stay on this machine. For details see [Privacy](./privacy).

## Survives a force-kill

- When the emulator process is force-killed, data that Android has finished writing is not lost and the virtual disk is not damaged. A power cut or a blue screen can still lose data that has not reached the drive.
- When the whole computer stalls for about half a minute, the emulator does not quit. It carries on afterwards, and only logs the stall and saves a dump.
- When you sign out of, restart or shut down Windows, instances that are still running sync their data first and then have Android shut down.

## Uses less memory and disk

- Memory that Android frees goes back to Windows.
- The graphics staging buffer grows on demand and thread stacks are committed only when used, which saves about 0.5 GB of committed memory per instance.
- In a new large data disk, the file system itself takes much less space: 256 MB instead of 4 GB on a 256 GB disk.
- The space of files deleted in Android can go back to the computer; see [freeing up space](./faq#reclaim).
- An existing data disk can be enlarged without touching game data.
- Adjacent small blocks in one disk write go to Windows in one call. A failed read of an image is reported instead of being taken as zeros. Creating a data disk stops when there is not enough space, and can be retried once there is.

## Windows Hypervisor Platform (WHPX)

- Fixed the guest clock going out of sync around pause and resume, and the emulator sometimes quitting when Android is rebooted from inside.
- Reports an invariant TSC to Android, so that Android does not fall back to a slow clock on some computers and load several times slower. `next_cpu_invariant_tsc = "off"` turns it off.
- Keeps the XSAVE / AVX instructions on Windows 10. `next_cpu_xsave = "off"` turns them off.

## Network

- With more than 64 connections open at once, every one of them still receives data.
- When the other side refuses a connection, the app knows within seconds instead of waiting for a timeout.
- A connection whose other side has gone away closes after about 8 seconds, so the app can retry sooner.

## Graphics (gfxstream) {#graphics}

- On discrete GPUs, games do not write directly to the part of video memory that the CPU can reach (ReBAR), because some games would wait for the GPU on every write. This is always on when you start with the manager or the CLI.
- When the thread that reads graphics commands runs out of work, it waits 200 microseconds before it sleeps. The graphics thread in Android then sends far fewer wake-up notifications and uses less CPU. `next_gpu_low_latency = "off"` turns this off.
- ASTC textures are stored as BC7, a format the GPU supports directly, so games with many textures use much less video memory. This is skipped when the GPU does not support BC7. If the colors or details of textures look wrong, `next_texture_compression = "off"` turns it off. For details, see [Graphics and screenshots](../develop/graphics#render).
- Fixed colored noise when the screen changes on AMD GPUs, overly dark backgrounds behind some Android dialogs, and several Vulkan problems that made the emulator crash or hang.

For what to try first when the picture looks wrong, see [Common problems](./faq#graphics). The switches on this page are in the instance's `modavd.toml`; for the steps, see [Change a switch](./faq#env).

## Screenshots and touch

The screen is written to shared memory, so tools such as MAA get it without going through adb, in a millisecond or two per shot. Taps can also go straight to the emulator's touch screen. For how to use this, see [Connecting automation tools](./automation).

## Window and home screen

- ModAVD has its own window, with app tabs in the title bar, full screen, key mapping and macros, and typing with your Windows input method; see [The emulator window](./window).
- The graphics card scales and shows the Android picture in the window, which takes less CPU. `next_window_gpu = "off"` goes back to drawing it with the CPU. To record the window with OBS, change the capture method; see [Recording the window](./window#record).
- The Android home screen is replaced with an [app grid](./install#home-screen).
- KernelSU is loaded at boot for the settings that need root. Apps get no root by default; see [KernelSU and root](./next-engine#kernelsu).

## Input method {#ime}

The host IME lets you type in the emulator window with your Windows input method. For how to use it and how it gets installed, see [Typing with your computer's input method](./window#ime).
