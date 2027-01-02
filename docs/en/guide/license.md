# Licenses and source code

## What is in the ModAVD repository

- **Everything except `package/`, `assets/` and the `.patch` files under `patches/`** (the README and other documents, `docs/`, `scripts/`, `tools/`, `.github/` and so on): Apache License 2.0, see [LICENSE](https://github.com/ModAVD/ModAVD/blob/main/LICENSE) in the repository root. Copyright 2026 qiyinxi. A file whose header names another license follows its header.
- `package/` (the bundled script) is under AGPL-3.0-or-later.
- Patches follow the license of the file each one changes; see [Patches](#patches).
- The images and program icons under `assets/` are covered in [Icon and artwork](#icon-and-artwork).

The documents on this site are also published under the Apache License 2.0.

## ModAVD's own programs

These programs in the package were written for ModAVD:

| Program | License | Source |
|---|---|---|
| The manager `ModAVD.exe` and the CLI `tools\modavd.exe` | AGPL-3.0-or-later | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) |
| The host IME `components\modavd-ime.apk` | AGPL-3.0-or-later | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) |
| The launch prefetch program `modavd-prefetch` and the new engine's bridge libraries `bridge-next\` | AGPL-3.0-or-later | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) |
| The bridge install script `tools\modavd-bridge.ps1` | AGPL-3.0-or-later | [`package/`](https://github.com/ModAVD/ModAVD/tree/main/package) in the ModAVD repository |
| The capture library `extras\modavd_extras.dll` and the MuMu compatibility shell `mumu-shim\` | LGPL-3.0-or-later | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) |
| The home screen app `components\com.modavd.applist_<version code>.apk` | MIT, based on [android-app-list](https://github.com/alexeygrigorev/android-app-list) | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |

If you distribute the AGPL programs (modified or not), or put a modified version online for others to use, you must provide the corresponding source under the same license. Other programs that only call `modavd.exe`, the MCP server or the manager's local API are not affected.

## Third-party apps and components {#third-party-apps}

In the package:

| Component | License | Origin and source |
|---|---|---|
| The ARM64 translator Digitalis (`sdk\emulator\engine-next\digitalis\`) | Mostly Apache-2.0; the bionic parts are mostly BSD | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis), built from upstream [Digitalis](https://github.com/DigitalisX64) with ModAVD's patches; `SOURCES.json` in the component lists every upstream project and commit |
| The KernelSU kernel module `kernelsu.ko` (`engine-next\kernelsu\`) | GPL-2.0-only | Built by [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) for the Android kernel ModAVD uses; for its source and patches, see THIRD_PARTY.md in that repository |
| `ksuinit`, `ksud` and the manager app of KernelSU (`engine-next\kernelsu\`) | GPL-3.0-or-later | Unmodified from upstream [KernelSU](https://github.com/tiann/KernelSU) |
| The system installer InstallerX-Revived (`components\installerx-revived.apk`) | GPL-3.0-only | Unmodified from upstream [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived); its source is on [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases). New Android 17 instances use it by default, and existing ones [can switch to it](./apps#installerx). [Android 14 instances with the execution bridge](../archive/#installerx) use it too |
| The community manager interfaces `ModAVD-NuxtUI(beta).exe` and `ModAVD-FlutterUI(beta).exe` (in the package up to 0.59.0, only in the `-full` package after that) | AGPL-3.0-or-later | [ModAVD-NuxtUI](https://github.com/ModAVD/ModAVD-NuxtUI), [ModAVD-FlutterUI](https://github.com/ModAVD/ModAVD-FlutterUI) |

Not in the package, downloaded on demand for Android 14 instances only:

| Component | License | Origin |
|---|---|---|
| [KernelSU for Android 14](../archive/kernelsu): `kernelsu.ko` | GPL-2.0-only | Releases of [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) |
| The same: `ksuinit`, `ksud`, `KernelSU.apk`, `meta-overlayfs.zip` | GPL-3.0-or-later for the first three, GPL-3.0 for `meta-overlayfs.zip` | Releases of [KernelSU](https://github.com/tiann/KernelSU) and [meta-overlayfs](https://github.com/KernelSU-Modules-Repo/meta-overlayfs) |

## Patches

Each patch is published under the license of the file it changes, consistent with the upstream file header. The licenses of each group are listed in [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md).

- The emulator engine: goldfish (the launcher), QEMU, gfxstream (graphics) and libslirp (networking), under [`patches/engine/`](https://github.com/ModAVD/ModAVD/tree/main/patches/engine).
- The window program: [`patches/window/`](https://github.com/ModAVD/ModAVD/tree/main/patches/window), which changes AOSP's `platform/external/qemu`. Patches to QEMU's own files and to files with a GPL-2.0 header are under GPL-2.0; patches to files with an Apache-2.0 header are under the Apache License 2.0.
- The gfxstream patches are under the Apache License 2.0.

## Programs in the Release

The emulator and the window program contain third-party components such as QEMU (GPL-2.0), FFmpeg and x264 (GPL-2.0 or later, statically linked), Qt (LGPL-3.0), and GLib and 7-Zip (LGPL-2.1 or later). Programs that contain QEMU are published as a whole under GPL-2.0. The license of each component is in `LICENSES\NOTICE.txt` in the package, those of the community interfaces are in `LICENSES\ModAVD-community-NOTICE.txt` in the `-full` package (up to 0.59.0: `LICENSES\ModAVD-NuxtUI-NOTICE.txt` and `LICENSES\ModAVD-FlutterUI-NOTICE.txt` in the package), and a summary is in [THIRD_PARTY.md](https://github.com/ModAVD/ModAVD/blob/main/THIRD_PARTY.md).

## Source code

`SOURCES.txt` in the source bundle of the same Release (`ModAVD-<version>-sources.zip`) describes each file in it and where it comes from. Roughly, the bundle holds:

- the AOSP repositories used by the window program and the disk tools, at the exact versions they were built from, with their repository lists;
- the source of FFmpeg, x264, 7-Zip, GLib, Qt, libvpx and other third-party libraries, and of the SeaBIOS and iPXE firmware;
- `modavd-src.tar.xz`: the source used in this version for ModAVD's own programs, the build repositories of Digitalis and KernelSU, and the community manager interfaces from the two tables above;
- the source of InstallerX-Revived.

The patched emulator source is in the repositories below: the AOSP history plus ModAVD's patches. `<N>` is the second part of the package version, `<version>` the full version number:

| Repository | What it is | Branch | Tag |
|---|---|---|---|
| [ModAVDGoldfish](https://github.com/ModAVD/ModAVDGoldfish) | The launcher | `release/0.<N>` | `v<version>` |
| [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | QEMU 11, used by the engine | `next/release/0.<N>` | `next-v<version>` |
| [ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream) | Graphics streaming | `next/release/0.<N>` | `next-v<version>` |
| [ModAVDLibslirp](https://github.com/ModAVD/ModAVDLibslirp) | Networking | `next/release/0.<N>` | `next-v<version>` |
| [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | The window program | `release/0.<N>` | The exact commit is in [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml) in ModAVD |

Copies of the third-party library source are also in [ModAVDFFmpeg](https://github.com/ModAVD/ModAVDFFmpeg), [ModAVDx264](https://github.com/ModAVD/ModAVDx264), [ModAVD7Zip](https://github.com/ModAVD/ModAVD7Zip) and [ModAVDQt](https://github.com/ModAVD/ModAVDQt). To build it yourself, see [Building from source](../develop/build).

## Google components

adb and the system images are not in the Release. **Download** (under **Components**) in the manager, or `tools\modavd.exe components fetch`, downloads them from the official channels. They are covered by the Android Software Development Kit License Agreement, which you must accept before downloading.

## Icon and artwork

- The images under `assets/` in the ModAVD repository (banner, avatar, social preview image), and the icons compiled into the programs (the program and window icons of the emulator, the window program and `ModAVD.exe`, and the images in the manager's pages), are ModAVD's own icon and artwork and **are not covered by the grant of any code or document license**.
- The game icons on the home page, [Lowest settings per game](./players) and other pages come from each game's app store page. They belong to their publishers and are used only to identify the games.
- If you have a copyright concern, please contact us through [Issues](https://github.com/ModAVD/ModAVD/issues) or by email at qiyinxi@foxmail.com, and we will deal with it immediately.
