# Areas and common requirements

This page lists the parts ModAVD is made of, which repository each is in, and what environment you need to develop and test. Each area's page says how to verify. For credit, licensing and how to send PRs, see [Contributing to ModAVD](./).

## Repositories and areas

| Area | Repository / directory | Main language | Difficulty | What GitHub CI can verify |
|---|---|---|---|---|
| [Emulator](./emulator) (launcher, QEMU, graphics, network and window patches) | `patches/` of [ModAVD](https://github.com/ModAVD/ModAVD), new patches go in `incoming/`; the patched source repositories and their branches are listed in [The emulator itself](./emulator) | C / C++ | High | Only replays the patches and compares the source tree; does not build |
| [The manager and CLI](./manager) | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | Go; the pages are plain JS / CSS | Medium | Unit tests, build, reproducible-build check |
| [The host IME](./ime) | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | Java (Android) | Medium to low | Protocol self-test, APK build, release check |
| The ARM64 translator | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis), patches on top of upstream Digitalis | C++ | High | Build and the upstream tests |
| Release and build tools, CI checks | `tools/` and `scripts/` of ModAVD | Python, PowerShell | Medium | Offline tests, privacy scan |
| [Documentation and this site](./docs) | This site's repository [modavd.github.io](https://github.com/ModAVD/modavd.github.io), and the READMEs of the repositories | Markdown | Low | Builds the site, checks dead links, privacy scan |
| [AUTO-MAS integration](./automas) | [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) | Python, front end | Medium | AUTO-MAS's own CI |
| [Testing on real games, compatibility reports](./testing) | [Open an issue](https://github.com/ModAVD/ModAVD/issues) with the configuration output | — | Low to medium | Nothing |
| [Making a new game work](./adapt-game) (won't start, runs poorly) | Once the cause is found, it ends up in the translator, the emulator itself or the automation scripts | Depends on the cause | Medium to high | Nothing |

The end-to-end regression before a release is run by the maintainer; its results are in [Test results](./test-results).

## Component repositories and releases {#component-releases}

| Component | Source and how to build it | Published artifacts |
|---|---|---|
| Manager and CLI | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | [Releases](https://github.com/ModAVD/ModAVDManager/releases), independently versioned |
| Capture library and compatibility shell | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) | [Releases](https://github.com/ModAVD/ModAVDExtras/releases) |
| Host IME | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | [Releases](https://github.com/ModAVD/ModAVDHostIME/releases) |
| KernelSU modules for ModAVD | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) | [Releases](https://github.com/ModAVD/ModAVDKernelSU/releases) |
| App-list launcher | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) | [Releases](https://github.com/ModAVD/ModAVDLauncher/releases) |
| The ARM64 translator Digitalis | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis) | [Releases](https://github.com/ModAVD/ModAVDDigitalis/releases) |
| Boot prefetch (archived repository; the package keeps using the last version) | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) | [Releases](https://github.com/ModAVD/ModAVDBridge/releases) |

Follow the README in the component repository for local build and test steps. The maintainer tags a component commit that is already on `main`. CI builds the artifacts and publishes an immutable GitHub Release. Release CI signs the official IME and launcher APKs. The package workflow assembles published artifacts rather than rebuilding the components. Every manager release has a Windows x64 package; for Linux x64 and macOS ARM64, look at the assets of each release.

Two places hold unmodified mirrors of third-party files: [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) keeps the upstream tags, and the tags starting with `upstream-v` in [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) are upstream KernelSU files.

The [ModAVD package release workflow](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.en.md) resolves the latest eligible release for each component at the start of the run. To hold a component back, set an explicit tag in the component configuration. The chain records the selected versions, reuses the same selection when it resumes and assembles the package, and publishes the record with the release. On the release-PR path it is also stored in `release/<version>.components.json`. When components change, the announcement ends with **Component updates**, listing what changed and each affected component's old and new versions.

## Requirements for all areas

- **System**: Windows 11 x64 (Windows 10 is tested less, and reports are welcome), virtualization turned on in the BIOS, and Windows Hypervisor Platform (WHPX) turned on.
- **GPU**: Install a GPU driver with Vulkan (a discrete GPU or a fairly recent integrated GPU). Without a usable GPU, only software rendering is possible, and games will use up the CPU.
- **CPU, RAM, disk**: These differ a lot by area. What matters is whether you build the emulator itself, run instances and install games. They are collected in the table under [Hardware by area](#hardware-by-area). The minimum configuration works, but slowly.
- **Common tools**:
  - PowerShell 7;
  - Python 3.12;
  - Git for Windows.
- **Shutting down the emulator**: Run `adb -P <port> -s <device> shell sync` first, then `adb -P <port> -s <device> emu kill`, or use the shutdown of AUTO-MAS, the manager or the CLI. Without sync, files the guest just wrote can become 0 bytes.
- **adb port**: Do not use the adb server on the default port 5037. It fights with the adb that other emulators bring along. Use the private port in `mas-avd.json` in the ModAVD root folder; the one for scripts is `scriptAdbServerPort` (20049 by default), the same one AUTO-MAS gives to scripts.
- **Test data**: Use newly created instances and test accounts. Do not run tests such as force-kill on an instance logged in to your main account.
- **Playing games**: Do not pull gacha, buy anything or use stamina items; operate in the game with scripts only; stop when the game shows an update prompt; do not change game files or bypass the game's protection.

### What it takes to run an instance

Verification in several areas needs a running instance:

- **CPU**: x86_64, with virtualization turned on in the BIOS (Intel VT-x / AMD SVM). An instance can use 1–6 cores, 6 by default.
- **RAM**: An instance can have 1–8 GB of memory, 6 GB by default. The emulator process takes about 1.5 GB more than that.
- **Disk**: On an NTFS drive; for the space ModAVD and a new instance need, see [Installation](../guide/install). An instance with games installed takes tens of GB.

## Hardware by area

Each cell says "recommended / minimum":

| Area | CPU | RAM | Free disk space |
|---|---|---|---|
| [The emulator itself](./emulator) | 16 cores, 32 threads / 8 cores, 16 threads | 32 GB / 16 GB | 150 GB (SSD) / 120 GB |
| [The manager and CLI](./manager) | 8 cores, 16 threads / 4 cores, 8 threads | 16 GB / 16 GB | 30 GB / 20 GB |
| [The host IME](./ime) | 8 cores, 16 threads / 4 cores, 8 threads | 16 GB / 16 GB | 30 GB / 20 GB |
| [Documentation and this site](./docs) | No limit | No limit | No limit |
| [AUTO-MAS integration](./automas) | 8 cores, 16 threads / 4 cores, 8 threads | 32 GB / 16 GB | 100 GB / 50 GB |
| [Testing on real games](./testing) | 8 cores, 16 threads / 4 cores, 8 threads | 32 GB / 16 GB | 30–80 GB per game |
| [Adapting a new game](./adapt-game) | Same as game testing | Same as game testing | Same as game testing, plus the disk space of this game |

A few notes:

- **The emulator itself**: the disk figure is what [Building from source](./build) uses, plus test instances and one game. With 16 GB of RAM, lower the build parallelism and do not run instances while building. Incremental builds are much faster than full builds.
- **The manager and CLI**: only building, running unit tests, and changing the interface with `--dev` needs 4 cores, 8 GB of RAM and 2 GB of disk; the 16 GB in the table is for testing on a real instance.
- **The host IME**: building only needs the JDK and the two Android SDK components, about 1 GB together; 4 cores and 8 GB of RAM are enough.
- **Documentation and this site**: no limit. Anything that can run Node.js and Python is fine.
- **AUTO-MAS integration**: in addition to AUTO-MAS's own development environment. If you need to start instances, it is best to also install a game for real runs.

## What is in progress

Look here before you start, to avoid collisions:

- Issues that are [assigned to someone](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20assignee%3A*) are being worked on;
- open PRs in each repository, including drafts.

If what you want to do overlaps with these, say so first in an issue in the ModAVD repository (issues for every component are there).
