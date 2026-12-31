# What is ModAVD

ModAVD is an Android emulator based on Google's open-source Android Emulator. It runs [Android 17 instances](./next-engine) on Windows. The system image includes the Google Play Store, and an instance can run in a window or without one (headless).

- **Managing instances**: [the manager](./manager), `ModAVD.exe`, creates instances, starts and shuts them down, changes their settings and shows their screens. Scripts use the [CLI](../reference/cli), `tools\modavd.exe`; AI tools use [MCP](../reference/mcp).
- **Settings per instance**: memory, cores, frame rate, resolution, orientation and device profile are chosen for each instance.
- **The emulator window**: full screen, key mapping and macros, APK install by drag and drop, and typing with your Windows input method; see [The emulator window](./window).
- **Copies and backups**: a copy of an instance keeps its games, sign-in state and settings. You can also [export an instance to a backup file](./manager#settings).
- **Automation tools**: connects to AUTO-MAS, MAA, MaaFramework tools (M9A and others), the ALAS family (AzurPilot, SRC and others) and other tools that work over ADB; see [Connecting automation tools](./automation).
- **Updates**: click **Update** in the manager. Instances, games and sign-in state are kept; see [Upgrade](./upgrade).

The emulator uses the Windows Hypervisor Platform (WHPX) for hardware acceleration. It comes from Google's open-source Android Emulator. We changed the launcher (goldfish), QEMU, gfxstream (graphics streaming) and libslirp (networking), and publish the changes as patches; see [How ModAVD differs from the official emulator](./changes).

adb and the Android system images belong to Google and are covered by the Android Software Development Kit License Agreement. We cannot distribute them, so they are not in the Release. **Download** (under **Components**) in the manager, or `tools\modavd.exe components fetch`, downloads them from the official channels on your computer.

For Android 14 instances you already have, see [the archive](../archive/). There is also a package for Linux x64. It is experimental, and you have to provide adb, the emulator engine and the system image yourself; see [Linux x64](../develop/platforms#linux). There is no package for macOS yet; for progress, see [#27](https://github.com/ModAVD/ModAVD/issues/27).

## Quick start {#quick-start}

1. Follow [Install](./install) to extract the Windows package and turn on virtualization.
2. Open `ModAVD.exe`, open **Components** in the top bar and click **Download** to get adb and the Android 17 system image.
3. Click the plus button in the middle of the window (**Create the first instance**), enter a name, choose memory and processor, and click **Create**. When it is ready, click **Start** on its card.
4. Install apps in the instance from the Play Store or a trusted source, and sign in inside the game or app yourself. Games you already have in MuMu or LDPlayer can be [imported](./apps#from-other-emulators).

## What is in the package

One package holds the emulator, the manager, the CLI, the capture library, the input method and the home screen. For each part and its repository, see [What is in the package and where it comes from](../develop/architecture#package). Each component has its own version number and is updated with the package, so the package is all you need for everyday use; MirrorChyan also updates only the package. It comes as a standard package and a `-full` package that adds the community interfaces; for which to choose, see [Install](./install).

## Requirements

| Item | Requirement |
|---|---|
| System | Windows 10 / 11, 64-bit |
| CPU | x86_64 (Intel / AMD), with virtualization turned on in the BIOS (Intel VT-x / AMD SVM) |
| Windows feature | Windows Hypervisor Platform (WHPX) |
| GPU | A discrete GPU or a recent integrated GPU with Vulkan support |
| Memory | 6 GB per instance by default, 1–8 GB can be chosen (up to 6 GB in 0.61.2 and earlier); the emulator itself needs about 1.5 GB more |
| Disk | Put it on an NTFS drive. Downloading the components needs about 5.5 GB free. Every start needs at least 8 GB free on the drive that holds the instance. After that it grows with game data, usually tens of GB per game |
| Path | A path with only English letters and digits, for example `D:\ModAVD` |
| AUTO-MAS (optional) | 5.9.0-beta.1 or newer |

## Disclaimer

- Android is a trademark of Google LLC.
- The software is provided "as is", without warranty of any kind. See each license for details.
- Whether running a game with an emulator and scripts complies with the game's user agreement is for you to judge.
