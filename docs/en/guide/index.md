# What is ModAVD

ModAVD is an Android emulator based on Google's open-source Android Emulator. This guide focuses on the [Android 17 new engine](./next-engine) on Windows. The image includes the Google Play Store, and instances can run in a window or headless. See [Existing Android 14 instances](./next-engine#migrate) and [#27](https://github.com/ModAVD/ModAVD/issues/27) for classic instances and platform work.

The package includes a manager, `ModAVD.exe`, and a CLI, `tools\modavd.exe`, for creating instances and starting and stopping them. Automation tools such as [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) can also drive it and take care of instance orchestration and task flows.

- An Android emulator that runs on Windows today and uses the Windows Hypervisor Platform (WHPX) for hardware acceleration. More platforms are planned.
- It can run with a window as an ordinary emulator, or without one (headless). In the manager, **Start** shows the window and **Start hidden** does not; the CLI, MCP and scripts can start it headless too. Either mode can be shut down in the manager or CLI when done.
- The emulator itself comes from Google's open-source [Android Emulator](https://android.googlesource.com/platform/external/qemu/). We changed QEMU, gfxstream (graphics streaming) and Crashpad (crash handling) in it, and the changes are published as patches.
- adb and the Android system images belong to Google and are covered by the Android Software Development Kit License Agreement. We cannot distribute them, so they are not in the Release. **Download** (under **Components**) in the manager, or `tools\modavd.exe components fetch`, downloads them from the official channels on your computer.

For the differences from the official emulator, item by item, see [How ModAVD differs from the official emulator](./changes).

## Quick start {#quick-start}

1. Follow [Install](./install) to extract the Windows package and turn on virtualization.
2. Open `ModAVD.exe`, open **Components** in the top bar and click **Download** to get adb and the Android 17 Google Play image. From 0.54.0, downloading components and creating an instance on Windows already use Android 17 by default. On 0.53.0, choose “New engine (preview)” in **Create instance** and follow the form's download prompt.
3. When creation finishes, click **Start**. Install apps from the Play Store or a trusted source in the instance. Sign in inside the game or app yourself.
4. To move games from an existing Android 14 instance, keep the old instance and use [Import games](./apps#from-old-instance) in the new one. It moves app packages and readable game resources, not sign-in state.

## What is in the package

A Release package contains the following:

| Part | Location in the package | Repository |
|---|---|---|
| The emulator itself (the patched AOSP Emulator) | `sdk\emulator\` | `patches/` in [ModAVD](https://github.com/ModAVD/ModAVD) |
| Classic arm64 execution bridge | `sdk\emulator\resources\modavd\` | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge); see [the optional new-engine bridge](./bridge#next-bridge) separately |
| The script that installs the bridge | `tools\modavd-bridge.ps1` | `package/` in ModAVD |
| The manager and the CLI (including fetching the components, exporting logs and copying the configuration info) | `ModAVD.exe`, `tools\modavd.exe` | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) |
| The host IME | `components\modavd-ime.apk` | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) |
| The capture library; tools such as MAA load it from `extras\` in the ModAVD root directory to take screenshots and tap | `extras\modavd_extras.dll` | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) |
| The MuMu compatibility shell, for tools that only know MuMu's screenshot interface (such as MAA before v6.23.0): set the MuMu path to `<ModAVD root>\mumu-shim` | `mumu-shim\shell\sdk\external_renderer_ipc.dll` | ModAVDExtras |
| The system installer for APKs in an instance (third-party InstallerX-Revived) | `components\installerx-revived.apk` | [ModAVDInstallerX mirror](https://github.com/ModAVD/ModAVDInstallerX/releases), from [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived) |
| [App grid on the home screen](./install#home-screen) | `components\com.modavd.applist_<version code>.apk` | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| Licenses and third-party component notices | `LICENSES\` | — |
| The package manifest: the version, the build number, the upstream version, and the size and SHA-256 of every file in the package | `modavd-manifest.json` | generated at release time |

- The capture library, IME, KernelSU module, launcher, and bridge (including boot prefetch) have their own versions and CI releases. The manager also has a CI release with its own version numbers (from 1.0.0), and reaches users inside the full package. See [component repositories and releases](../develop/overview#component-releases).
- For everyday use, the full package is all you need. MirrorChyan also updates only the full ModAVD package.

## Requirements

| Item | Requirement |
|---|---|
| System | Windows 10 / 11, 64-bit |
| CPU | x86_64 (Intel / AMD), with virtualization turned on in the BIOS (Intel VT-x / AMD SVM) |
| Windows feature | Windows Hypervisor Platform (WHPX) |
| GPU | A discrete GPU or a recent integrated GPU with Vulkan support |
| Memory | Each instance gets 6 GB by default (3–6 GB can be chosen), and the PC needs about 1.5 GB more free when an instance boots |
| Disk | Put it on an NTFS drive. Fetching the components needs about 6.5 GB free. Each instance needs more than 10 GB free on its first boot, then grows with game data, usually tens of GB per game |
| Path | A path with only English letters and digits, for example `D:\ModAVD` |
| AUTO-MAS (optional) | If you manage instances with AUTO-MAS, check the release notes for your ModAVD version to find a compatible AUTO-MAS version |

## Disclaimer

- Android is a trademark of Google LLC.
- The software is provided "as is", without warranty of any kind. See each license for details.
- Whether running a game with an emulator and scripts complies with the game's user agreement is for you to judge.
