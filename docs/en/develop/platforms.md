# Engine and guest on each platform

On every platform ModAVD has two layers: the **engine** on the host, and the **guest** Android running inside a virtual machine. The manager is one codebase shared by all three platforms; the engine and the guest differ per platform. The Windows package works out of the box. Linux has a package too from 0.61.0 on, but you prepare the engine and the image yourself. There is no package for macOS yet.

For the processes and components on Windows, see [Overall architecture](./architecture).

## How the two layers split {#layers}

- The **engine** is a few programs on the host:
  - the launcher builds the arguments, prepares the disks, then starts QEMU;
  - QEMU uses the host's virtualization (WHPX, KVM, HVF) to run guest code directly on the CPU, and gives the guest its virtio hardware: disks, network, input, memory balloon;
  - the host side of gfxstream hands the guest's drawing commands to the host GPU;
  - the window is a separate program that connects to the engine, shows the picture and sends input.
- The **guest** is a whole Android system, from the kernel to the apps, taken from Google's system images. The image files are not modified; anything added is added at boot.
- The two layers only meet through the virtual hardware and the graphics pipe. The **manager** runs on the host and manages the guest through adb and the emulator console. On Windows there is also a guest channel without adb, so data can be saved and Android shut down properly when adb cannot connect; see [Components in the guest](./architecture#guest).

The diagram below switches between platforms. Solid boxes are built or patched by ModAVD, and dashed boxes are used as they come.

<PlatformArch lang="en" />

## Windows x64 {#windows}

- **Status**: released; the package is `ModAVD-<version>-win-x64.zip`. There is also `ModAVD-<version>-win-x64-full.zip` with the community UIs; see [What is in the package](./architecture#package).
- **The engine is built by ModAVD**: the launcher comes from AOSP's goldfish, the virtual machine is upstream QEMU 11, plus gfxstream and libslirp, and all four carry ModAVD patches (`patches/engine/` in the ModAVD repository). See [Building from source](./build) for the build.
- **The window**: `fishtank.exe`, built by ModAVD, with its patches in `patches/window/`.
- **Guest**: the Google Play Android 17 image, x86_64.
- **Added at boot**: a ramdisk with KernelSU, shared by instances with the same contents; ModAVD's KernelSU module and the Digitalis translator, installed on each instance's own data disk and mounted before any app process starts. See [Startup and shutdown](./boot#modules).

## Linux x64 (experimental) {#linux}

- **Status**: from 0.61.0 on there is a package, `ModAVD-<version>-linux-x64.tar.gz`, in [ModAVD Releases](https://github.com/ModAVD/ModAVD/releases), with the community-maintained Flutter manager, the command line and the window program. Extract it to a new folder whose path has only ASCII characters and run `./modavd-gui`. You prepare the SDK Platform-Tools, the emulator, the engine and the system image yourself, following `README.en.md` in the package. Releases can also come out without a Linux package, so look at the files of each release.
- **Updates**: check for and install them under **Settings → Update** in the manager. This keeps the SDK, the instances and the settings, and downloads the whole package each time. The command line can only check for a new version, not install it. Do not extract a new package over the old folder.
- **The engine is the official one**: the Linux preview of Google's next-generation emulator (QEMU 11), used as it comes, in `sdk/emulator/engine-next/`; the regular SDK only supplies tools such as `qemu-img`. Virtualization is KVM. Features ModAVD adds itself, such as the screenshot shared memory, are not in the official engine.
- **The window**: a Linux build of Fishtank 0.1.1, included in the package; it needs X11 or XWayland. If you download the manager separately, install it in `ui/fishtank/` yourself; without it, instances only run headless. It does not yet have what the Windows window can do with recording and playback, looping macros and extra keys such as the mouse wheel and the F keys.
- **The guest** uses the same Android 17 x86_64 Google Play image as on Windows. The Linux package includes KernelSU and [Digitalis](https://github.com/ModAVD/ModAVDDigitalis).
- For **ARM64 apps**, the manager loads Digitalis through KernelSU by default. If Digitalis is unavailable, the manager falls back to Google's translator in the image. The instance cold boots one extra time when the manager first installs or updates the module.
- **Computers with IBT protection**: on recent Intel processors (such as 12th-generation Core) with Linux 6.18 or later, KVM passes IBT protection on to Android, and the bundled KernelSU module makes such a guest restart over and over ([ModAVD#1045](https://github.com/ModAVD/ModAVD/issues/1045)). The manager asks KVM before each start. On such a computer it leaves KernelSU out, uses Google's translator and says so. Do not set `next_kernelsu = "on"` there: KernelSU is then loaded anyway, with only a warning.
- With KernelSU enabled, **the guest ADB shell has root access**. Apps have no root access by default. To disable both KernelSU and Digitalis, set `next_kernelsu = "off"` under `[guest]` in the instance's `modavd.toml`. The change takes effect on the next cold boot.
- **Device presets** still require an explicit `next_kernelsu = "on"` in the same section, so they cannot be used on computers with IBT protection. With the standalone manager, you can also set `next_linker_alias = true` alongside it to add legacy symbol names to `linker64`.
- **Not there yet**: copying instances, offline disk tools, root for apps, guest library patches, downloading components.

## macOS (Apple Silicon) {#macos}

- **Status**: there is no ModAVD package. Some manager releases include a `macos-arm64.zip`, on [ModAVDManager Releases](https://github.com/ModAVD/ModAVDManager/releases). What runs today is a test package for verification on your own machine; how to assemble it is in [the headless Next test package](https://github.com/ModAVD/ModAVD/blob/main/docs/macos/NextHeadless.en.md) of the ModAVD repository.
- **The engine is the official one**: the Apple Silicon preview of Google's next-generation emulator, used as it comes, with Hypervisor.framework for virtualization.
- **The window**: instances start headless by default. ModAVD is working on a native window, NextDisplay (Swift / AppKit + Metal), with its source in [`ports/macos/next-display`](https://github.com/ModAVD/ModAVD/tree/main/ports/macos/next-display); `--window` works only after you have built it and bound it to the manager. Closing it does not shut the instance down.
- **Guest**: the Android 17 Google Play image, arm64-v8a, unmodified. Host and guest are both ARM64, so ARM64 apps run directly, without a translator.
- **Signing**: no Apple Developer ID and no notarization. The programs are ad-hoc signed, and users allow them on first launch ([ModAVD#30](https://github.com/ModAVD/ModAVD/issues/30)).
- **Not there yet**: KernelSU, copying instances, offline disk tools, the screenshot shared memory.
- The roadmap, the checklists and the release process are in [`docs/macos/`](https://github.com/ModAVD/ModAVD/tree/main/docs/macos) of the ModAVD repository.

## Side by side {#compare}

| | Windows x64 | Linux x64 | macOS (Apple Silicon) |
|---|---|---|---|
| Package | Yes | Yes; you prepare the engine and the image | No |
| Engine | Built by ModAVD: goldfish, QEMU 11, gfxstream, libslirp, patched | Official preview, as it comes | Official preview, as it comes |
| Virtualization | WHPX | KVM | Hypervisor.framework |
| Window | `fishtank.exe`, in the package | Fishtank, in the package | NextDisplay, built and bound by you |
| Guest image | Android 17, Google Play, x86_64 | Same as Windows | Android 17, Google Play, arm64-v8a |
| ARM64 apps | Digitalis by default, falling back to Google's translator | Digitalis by default, falling back to Google's translator | Run directly |
| KernelSU | In the package, on by default | Bundled, loads automatically as needed | No |
| Screenshot shared memory | Yes | No | No |

## Where the architecture is heading {#target}

- All platforms share one patch series and one set of version numbers; no platform gets a branch of its own. Platform-specific changes are kept apart by file or by `#ifdef`.
- The guest is an unmodified Android 17 Google Play image everywhere, with everything extra mounted by the KernelSU module at boot.

The overall plan and who does what on each platform are in [ModAVD/ModAVD#27](https://github.com/ModAVD/ModAVD/issues/27).
