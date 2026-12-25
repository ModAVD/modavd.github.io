# How ModAVD differs from the official emulator

Below are the changes in ModAVD (based on Google's AOSP Android Emulator 37.2.10) that affect users. For the individual patches, see [`patches/`](https://github.com/ModAVD/ModAVD/tree/main/patches) in the ModAVD repository. For the changes in each version, see the [Release notes](https://github.com/ModAVD/ModAVD/releases).

## Nothing is sent out

The emulator does not upload usage statistics or crash reports, does not check for updates at boot, and does not download feature flags. Crash dumps stay on this machine.

For details see [Privacy](./privacy).

## Survives a force-kill

- The data disk is handed to Android write-through, so force-killing the emulator process does not corrupt the virtual disk's (qcow2) metadata. Our hard-kill tests have not produced any corruption. Files that were still not written to disk in the last few seconds before shutdown can still be lost.
- Fixed the crash handler (crashpad_handler) exiting at random. Before the fix, once it had exited, the emulator hung the next time it crashed and left no dump.
- Hang detection only records and saves a dump by default; it does not end the emulator (`ANDROID_EMU_HANG_CRASH=1` restores the upstream behavior).

## Uses fewer resources

- It supports free page reporting for the memory balloon: memory that Android frees goes back to Windows. What it saves is physical memory actually in use, not the commit charge, and the effect depends on the load.
- A new instance no longer takes up the full data disk limit temporarily on its first boot. When the drive holding the data disk is NTFS or ReFS, creating the disk for the first time only requires 10 GB free (the official build requires 1.2 times the limit: 77 GB for a 64 GB limit).
- Without `-logcat`, Android logs are no longer forwarded to the host.
- The graphics staging buffer grows on demand from 16 MB (the limit is still 128 MB) instead of allocating 128 MB at boot. On NVIDIA GPUs each idle instance uses about 140 MB less memory.

## Disk

- When Android submits several small reads or writes at once (64 KiB in total at most), they are merged into one block before being handed to Windows. This cuts the system calls per disk write from about 4 to 1.
- The data disk can be enlarged without touching game data: when the configured data disk is larger than the existing one, only the virtual disk is enlarged before boot (it is never shrunk), and Android expands it online after boot. In this case the official build either ignores the change or wipes the whole instance.
- A new data disk gets at most 1,048,576 inodes (the default for a 16 GB partition). For a 64 GB data disk the inode table goes from 1 GiB to 256 MiB, so a new instance uses about 0.7 GB less disk. Existing disks are unchanged.
- The resize inode of a new data disk is laid out as the kernel's online resize requires, so disks created at 16 GB from now on can be enlarged fully (before, they could only grow to about 30 GB).
- The data disk supports discard; on Windows this punches holes in the image file, so space deleted inside the guest can be returned to the host (`ANDROID_EMU_USERDATA_NO_DISCARD=1` turns discard off).

## Windows Hypervisor Platform (WHPX)

- Fixed several problems where the guest clock (TSC) went out of sync around pause, resume and loading a snapshot.
- The local APIC is emulated by the Windows hypervisor by default.
- The virtual CPU limit is half the computer's logical processors, at least 6 and at most 16.
- Reports an invariant TSC to the guest (`ANDROID_EMU_WHPX_INVTSC=0` turns it off).
- Keeps XSAVE / AVX enabled on Windows 10 (`ANDROID_EMU_WHPX_KEEP_XSAVE=0` turns it off).

## Network

- The buffer of each TCP connection goes from 8 KiB to 128 KiB.
- On Windows all network connections are polled. Before, only the first 128 were looked at.
- Connections on the host side have a short keepalive, so they close sooner when the peer is lost.
- Fixed a null pointer read, which made the whole emulator exit, when unregistering a connection that was never registered. It was hit when adb reconnected after an instance restart, and the official code has it too.

## Graphics (gfxstream) {#graphics}

- Fixed about 2%–5% of frames being read back all black on NVIDIA GPUs (flicker, and occasional all-black screenshots). Submitted upstream.
- Fixed render threads contending for the OpenGL context. Before, when a game switched videos, the YUV conversion shader could fail to compile and the whole emulator would exit.
- When a program in Android adds extension structures that the host does not recognize (ray tracing, mesh shaders and so on) to a Vulkan query, the emulator no longer exits. *Arknights: Endfield* used to make the emulator exit as soon as it created a Vulkan device.
- Fixed some compatibility problems in Vulkan descriptor template updates and OpenGL ES compute shaders, and a crash and several video memory leaks in the hardware video decoding (CUDA) path.
- The host's "video memory and host-visible" memory (NVIDIA ReBAR) is reported to Android as video memory only: whenever an instance is started through the manager or the command line, the emulator always gets `ANDROID_EMU_VK_HIDE_REBAR=1` (`0` on macOS), so a value you set yourself has no effect.
- The ASTC textures used by Vulkan games (such as *Honkai: Star Rail* and *Arknights: Endfield*) are by default converted on the GPU into BC3, a compressed format the GPU supports directly, instead of all being decoded into uncompressed RGBA8. This saves about 0.2–0.4 GB of memory and video memory. Only the textures that are safe to convert are converted (2D, single-layer, plainly sampled SRGB colour textures); the rest are handled as before. The GPU is checked at startup, and GPUs that do not support it are left on the old path automatically.
- The graphics notification optimization for OpenGL ES games (such as *Arknights* and *Onmyoji*) is on by default: when the host thread that reads graphics commands finds none left, it waits a moment (200 microseconds by default) before sleeping, so the graphics thread in Android does not have to keep sending notifications to wake it, and uses less CPU inside Android.
- Environment variable switches:
  - `ANDROID_EMU_VK_ASTC_BC3`: unset means the default described above; `0` turns it off, decoding all ASTC textures into RGBA8; `1` converts every ASTC texture into BC3 (experimental);
  - `ANDROID_EMU_ASG_AWAKE_SPIN_US`: unset means 200; `0` turns the graphics notification optimization off.

### Going back to the old behaviour when graphics or performance look wrong

The two items above are on by default. If you suspect one of them (for example, broken textures or wrong colours in a Vulkan game, or an OpenGL ES game that got slower), turn it off to compare:

1. Shut down all instances and exit the manager (from the tray too). If you start instances with AUTO-MAS, close AUTO-MAS as well.
2. In Windows, open “Edit environment variables for your account” and add a user variable:
   - for graphics problems in a Vulkan game: `ANDROID_EMU_VK_ASTC_BC3` with the value `0`;
   - for problems in an OpenGL ES game: `ANDROID_EMU_ASG_AWAKE_SPIN_US` with the value `0`.
3. Open the manager (or AUTO-MAS) again, then start the instance. The variable has to be set before the manager starts; programs that are already running do not see the new value.
4. Check that it took effect in `logs\mas_<index>-<time>.log` in the root folder (that instance's emulator log):
   - `MAS: GPU ASTC emulation, ASTC BC3 mode 0 (off), from ANDROID_EMU_VK_ASTC_BC3=0`
   - `asg-awake: spin_us=0 (ANDROID_EMU_ASG_AWAKE_SPIN_US=0), off`
5. If the problem goes away with the switch off, please [report it](./feedback) and say which switch you turned off. When you are done testing, delete the variable and restart the manager and the instance.

## Screenshots

- The screenshot shared memory has a seqlock, so the capture library can recognize and skip frames that are half written; it now copies synchronously on the render thread by default, and `ANDROID_EMU_SHM_SYNC_COPY=0` falls back to a separate copy thread.

## Interface and logs

- On Windows, the title bar of the new engine's window has Back and Home buttons, and a volume button when sound is enabled. Rotation, screenshots, key mapping and the frame rate display are in the three-dot menu, which also takes buttons that do not fit in a narrow window. The classic engine keeps its rotate button on the title bar. To restore the full toolbar, set `ANDROID_EMU_FULL_TOOLBAR=1` before starting the emulator.
- The [home screen](./install#home-screen) shows installed apps in a grid. Press and hold an empty area to change the background; pressing and holding an app icon opens the app menu.
- Each log line is written immediately, and standard error is no longer buffered in blocks, so the last lines before a crash are not lost.
- The program icon and window icon are now ModAVD's own icon (see [Licenses and source code](./license#icon-and-artwork)).

## Input method {#ime}

- Added a host IME channel (the goldfish pipe service `modavd_ime`) and the console command `ime`. Together with the guest IME in Android, they let you type Chinese and other text into Android directly in the emulator window with a Windows input method.
- The guest IME comes with the package (`components\modavd-ime.apk`) and is installed automatically when you start with the manager or the CLI. When it is not installed, the emulator behaves as before.

A headless input method, `org.modavd.ime`, installed in the emulator's Android. Its source is in [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME).

When you use the emulator with a window, it lets you type into Android directly with the Windows IME: Chinese, AltGr combinations and dead keys all work. Automation scripts can also type text in any language with the emulator console's `ime commit <text>`.

- It shows no input interface. Physical keys and `adb shell input` injection still go straight to the app, so games and automation are not affected.
- It requests no permissions, stores no data, and does not log the text that is typed.
- It needs an emulator from ModAVD 0.35.0 or newer and Android 11 or later. On an older emulator, installing it is harmless: it only backs off and retries the connection in the background and does not crash.

### How it gets installed

The package includes `components\modavd-ime.apk`, which is handled automatically when you start with the manager or the CLI:

- It is installed when it is not installed yet, when the installed version is older than the one in the package, or when the version number is the same but the content differs. It is never downgraded;
- After a fresh install it is enabled, and the decision whether to make it the default input method is made only once: it becomes the default only if the default at that time is still the image's own keyboard (or none). After that, if you switch to another input method, it is not changed back.

If you use a ModAVD release package, you do not need to install it manually.

## arm64 execution bridge

- When the instance directory has the boot marker `modavd-writable-system`, the instance boots with a writable system image no matter who starts it.
- The arm64 execution bridge puts this marker there when it is installed into an instance and removes it when uninstalled. So an instance with the bridge installed is started as usual by AUTO-MAS, and the bridge is still there. Instances without the marker behave as before. See [The arm64 execution bridge](../archive/bridge).

## Removed files

Compared with the files that an official build installs, the Release package does not have these (the emulator does not need them to run):

- `bin64\` (Cygwin e2fsprogs) and `drivers\` (the USB passthrough driver);
- the virtual camera scenes, the macro samples and the Pixel 10 skin, and the FlatBuffers development files;
- the ARM and 32-bit x86 `qemu-system`.

So only x86_64 system images can run, and there is no `-usb-passthrough` and no virtual scene camera.
