# Engine and guest on each platform

On every platform ModAVD has two layers: the **engine** on the host, and the **guest** Android running inside a virtual machine. The manager is one codebase shared by all three platforms; the engine and the guest differ per platform. This page follows what is on `main` in each repository, and marks what has not been released.

For the processes and components of the classic engine on Windows (Android 14 instances), see [Overall architecture](./architecture).

## How the two layers split {#layers}

- The **engine** is a few programs on the host:
  - the launcher builds the arguments, prepares the disks, then starts QEMU;
  - QEMU uses the host's virtualization (WHPX, KVM, HVF) to run guest code directly on the CPU, and gives the guest its virtio hardware: disks, network, input, memory balloon;
  - the host side of gfxstream hands the guest's drawing commands to the host GPU.
- The **guest** is a whole Android system, from the kernel to the apps, taken from Google's system images. The image files are not modified; anything added is added per instance at boot.
- The two layers only meet through the virtual hardware and the graphics pipe. The **manager** runs on the host and manages the guest through adb and the emulator console.

The diagram below switches between platforms. Solid boxes are built or patched by ModAVD, and dashed boxes are used as they come.

<PlatformArch lang="en" />

## Windows x64 {#windows}

- **Status**: released; the package is `ModAVD-<version>-win-x64.zip`. New instances are Android 17 only; existing Android 14 instances keep using the classic engine.
- **The engine is built by ModAVD**: the launcher comes from AOSP's goldfish, the virtual machine is upstream QEMU 11, plus gfxstream, and all three carry ModAVD patches (`patches/next/` in the ModAVD repository). See [Building from source](./build) for the build and [Moving to the next-generation official emulator](../archive/next-migration) for how the migration went.
- **The window is a separate program**: the engine runs without a window, and the manager starts `fishtank.exe` to show the picture and send input.
- **Guest**: the Google Play Android 17 image (API 37.0, x86_64). The kernel, the system partitions and the translator all come with the image, and the files are not modified.
- **Added per instance at boot**: every instance has its own ramdisk, which loads the KernelSU kernel module at boot; the module mounts the patches that are needed before any app process starts. The optional [execution bridge](../archive/bridge) is installed through the module too.

## Linux x64 (experimental) {#linux}

- **Status**: supported on the manager's `main` ([ModAVDManager#551](https://github.com/ModAVD/ModAVDManager/pull/551)); there is no package and nothing has been released. You build the manager and prepare the SDK yourself.
- **The engine is the official one**: the manager calls `emulator` from the official SDK (37.3.10 is required at the moment), with no ModAVD patches. Virtualization is KVM, and the window is the emulator's own. The manager also records these instances as `next`, meaning the Android 17 kind of instance; it is not the same program as the engine ModAVD builds for Windows: the QEMU in this package is the classic engine's 2.12 branch, not the QEMU 11 used on Windows.
- **Guest**: the same Google Play Android 17 image as on Windows, used as it comes. There is no KernelSU, no execution bridge and no guest library patches, and no cloning or offline disk tools either.
- **Being tried**: an Android 17 AOSP image with the Digitalis translator integrated ([ModAVDManager#554](https://github.com/ModAVD/ModAVDManager/pull/554), draft); a standalone window with key mapping ([ModAVD-FlutterUI#7](https://github.com/ModAVD/ModAVD-FlutterUI/pull/7)). The translator may move over as a whole later; Linux is where it is tried first.

## macOS (Apple Silicon) {#macos}

- **Status**: supported by the manager, and an instance has been started on a real machine with the official emulator; the packaging tools are in `ports/macos` in the ModAVD repository. No package has been released.
- **The engine is the classic one**: what runs today is the unmodified official emulator; a core built with ModAVD's patches is still in progress. The window is the emulator's own.
- **Signing**: no Apple Developer ID and no notarization. The programs in the package are ad-hoc signed, QEMU carries the entitlement for Hypervisor.framework, and users allow it themselves on first launch ([ModAVD#30](https://github.com/ModAVD/ModAVD/issues/30)).
- **Guest**: the Android 15 (API 35) Google APIs image, arm64-v8a. Host and guest are both ARM64, so ARM64 apps run directly, without a translator, and the execution bridge is not needed.
- **In progress** (all still drafts):
  - a build receipt for the self-built core, so that assembling and verifying a package can check which core it is ([ModAVD#545](https://github.com/ModAVD/ModAVD/pull/545));
  - installing the manager and the core separately: the SDK and instance data stay in a workspace and the core lives on its own ([ModAVDManager#376](https://github.com/ModAVD/ModAVDManager/pull/376)); a new pair is trial-started first and rolled back to the previous pair if it fails ([ModAVDManager#375](https://github.com/ModAVD/ModAVDManager/pull/375));
  - deriving a new instance's data disk from a cached ART baseline, with APFS clones when possible ([ModAVDManager#378](https://github.com/ModAVD/ModAVDManager/pull/378));
  - a manual check of Hypervisor.framework that does not need an Android image ([ModAVD#546](https://github.com/ModAVD/ModAVD/pull/546)).
- There is no Android 17 yet.

## Side by side {#compare}

| | Windows x64 | Linux x64 | macOS (Apple Silicon) |
|---|---|---|---|
| Status | Released | Experimental, no package | No package released |
| Engine | Built by ModAVD: goldfish, QEMU 11, gfxstream, patched | The official SDK emulator (classic engine, QEMU 2.12), as it comes | Classic engine: the official emulator; a self-built core is in progress |
| Virtualization | WHPX | KVM | Hypervisor.framework |
| Window | Separate `fishtank.exe` | The emulator's own | The emulator's own |
| Guest image | Android 17, Google Play, x86_64 | Same as Windows | Android 15, Google APIs, arm64-v8a |
| ARM64 apps | Through the image's translator | Through the image's translator | Run directly |
| KernelSU, execution bridge | Yes | No | No |
| Package update | Yes | No | Code is there, no package to update yet |

For who does what on each platform, see [ModAVD/ModAVD#27](https://github.com/ModAVD/ModAVD/issues/27).

## Where the architecture is heading {#target}

The three platforms are meant to converge on one set of parts: a shared manager; Windows and Linux on the same self-built engine sources and patches, built once per platform; fishtank as the window everywhere; and an unmodified Android 17 Play image as the guest, with everything extra mounted by the KernelSU module at boot.

<TargetArch lang="en" />

- **Linux moves to the self-built new engine**, from the same sources and patches as Windows, and stops using the official SDK package. The official next-generation preview package is not used because it would lack the patches for the capture shared memory, for staying offline, and the rest.
- **Linux needs KernelSU first**: the translator, the execution bridge and the boot-time setup that needs root all go through the module.
- **The translator does not need its own image.** Which translator is used is only decided before app processes start, so the KernelSU module can mount a different translator onto the Play image. Whether to switch to Digitalis is decided after testing on real instances.
- **Window**: on Windows `fishtank.exe` becomes a standalone package that no longer borrows libraries from the classic engine's directory; the Linux window joins the same patch series and is built per platform.
- **Classic engine**: from 0.56.1 the Windows package no longer carries it; an installed copy is kept on update, and old instances still start.
- **Releases and builds**: each platform publishes its own releases in the main repository, told apart by tag prefix; the engine, the window and packaging all move to GitHub builds, and only device tests stay local.
- **macOS**: the engine, the window and the guest image are undecided.
