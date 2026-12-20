# Areas and common requirements

ModAVD is the AOSP Android Emulator plus a set of patches, with WHPX acceleration and gfxstream rendering, and a few components written by the project. The areas below are sorted by development area. Each area's page says what environment it needs and how to verify. The hardware each area needs is collected in one table, [Hardware by area](#hardware-by-area), and for which model to pick when you use AI tools, see [Using AI tools](./ai).

For how to take part (credit, licensing, how to submit), [Contributing to ModAVD](./) is authoritative.

## Repositories and areas

| Area | Repository / directory | Main language | Difficulty | What GitHub CI can verify |
|---|---|---|---|---|
| [Emulator](./emulator) (qemu / gfxstream / crashpad patches) | `patches/` and `manifests/` of [ModAVD](https://github.com/ModAVD/ModAVD); the patched source is in [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu), [ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream) and [ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad) (one `release/0.<N>` branch per version, for example `release/0.47`) | C / C++ | High | Only replays the patches and compares the source tree; does not build |
| [arm64 execution bridge](./bridge) and boot prefetch | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) | C++ (NDK) | High | Build, binary checks and tests; game regression runs separately |
| [The manager and CLI](./manager) | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | Go; the pages are plain JS / CSS | Medium | Unit tests, build, reproducible-build check |
| [The host IME](./ime) | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | Java (Android) | Medium to low | Protocol self-test, APK build, release check |
| [Bundled scripts](./package) | `package/` of ModAVD | PowerShell | Medium to low | Privacy scan |
| Pre-release regression tests (end-to-end tests) | [ModAVDE2E](https://github.com/ModAVD/ModAVDE2E) | PowerShell, Python | Medium | Syntax parsing, privacy scan; the regression run itself is not run |
| [Documentation and this site](./docs) | This site's repository [modavd.github.io](https://github.com/ModAVD/modavd.github.io), and the READMEs of the repositories | Markdown | Low | Builds the site, checks dead links, privacy scan |
| [AUTO-MAS integration](./automas) | [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) | Python, front end | Medium | AUTO-MAS's own CI |
| [Testing on real games, compatibility reports](./testing) | [Open an issue](https://github.com/ModAVD/ModAVD/issues) with the configuration output | — | Low to medium | Nothing |
| [Making a new game work](./adapt-game) (won't start, runs poorly) | Once the cause is found, it ends up in the bridge, the emulator itself or the automation scripts | Depends on the cause | Medium to high | Nothing |

## Component repositories and releases {#component-releases}

| Component | Source and how to build it | Published artifacts |
|---|---|---|
| Manager and CLI | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | [Releases](https://github.com/ModAVD/ModAVDManager/releases), same version as the full package |
| Capture library and compatibility shell | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) | [Releases](https://github.com/ModAVD/ModAVDExtras/releases) |
| Host IME | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | [Releases](https://github.com/ModAVD/ModAVDHostIME/releases) |
| KernelSU modules for ModAVD | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) | [Releases](https://github.com/ModAVD/ModAVDKernelSU/releases) |
| App-list launcher | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) | [Releases](https://github.com/ModAVD/ModAVDLauncher/releases) |
| Execution bridge and boot prefetch | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) | [Releases](https://github.com/ModAVD/ModAVDBridge/releases) |

Follow the README in the component repository for local build and test steps. The maintainer starts its release workflow from `main`; CI builds the artifacts and publishes an immutable GitHub Release. Release CI signs the official IME and launcher APKs. The full-package workflow assembles published artifacts rather than rebuilding the components. The manager must already be published at the same version as the package.

Third-party mirrors are separate from builds maintained by ModAVD: [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) keeps the upstream tag, and [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) uses `upstream-v` tags for original upstream KernelSU files.

The [ModAVD package release workflow](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.en.md) resolves the latest eligible release for each component at the start of the run. To hold a component back, set an explicit tag in the component configuration. The chain records the selected versions, reuses the same selection when it resumes and assembles the package, and writes the record to `release/<version>.components.json` in the release commit. When components change, the announcement ends with **Component updates**, listing what changed and each affected component's old and new versions.

## Requirements for all areas

- **System**: Windows 11 x64 (Windows 10 is tested less, and reports are welcome), virtualization turned on in the BIOS, and Windows Hypervisor Platform (WHPX) turned on.
- **GPU**: Install a GPU driver with Vulkan (a discrete GPU or a fairly recent integrated GPU). Without a usable GPU, only software rendering is possible, and games will use up the CPU.
- **CPU, RAM, disk**: These differ a lot by area. What matters is whether you build the emulator itself, run instances and install games. They are collected in the table under [Hardware by area](#hardware-by-area). The minimum configuration runs but is slow; the recommended one is what the maintainer finds comfortable.
- **Common tools**:
  - PowerShell 7 (development scripts); the bundled scripts must also work on Windows PowerShell 5.1;
  - Python 3.12;
  - Git for Windows.
- **Shutting down the emulator**: Run `adb -s <device> shell sync` first, then `adb -s <device> emu kill`, or use the shutdown of AUTO-MAS, the manager or the CLI. Without sync, files the guest just wrote can become 0 bytes.
- **adb port**: Do not use the adb server on the default port 5037. It fights with the adb that other emulators bring along. Use the private port in `mas-avd.json` in the ModAVD root folder; the one for scripts is `scriptAdbServerPort` (20049 by default), the same one AUTO-MAS gives to scripts.
- **Test data**: Use newly created instances and test accounts. Do not run tests such as force-kill on an instance logged in to your main account.
- **Playing games**: Do not pull gacha, buy anything or use stamina items; operate in the game with scripts only; stop when the game shows an update prompt; do not change game files or bypass the game's protection.
- **Open an issue first**: Say what you want to change and why in an issue before you start; if an issue is already assigned to someone, that person is working on it.
- **Submitting**:
  - Open PRs from your own fork;
  - sign with your own name or a pseudonym;
  - CI for external PRs only runs after the maintainer approves it.
- **Using AI tools**: You may. The AI must test the change itself: build, run the unit tests, and if it can start an instance, start one and look at the result. State in the PR what was tested and with what result. Do not give accounts, keys or private paths to AI tools. The rules for AI tools are in [AGENTS.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.md) at the root of the ModAVD repository; Codex, Claude Code and others read it on their own. See [Using AI tools](./ai).

### What it takes to run an instance

Verification in several areas needs a running instance. The numbers come from ModAVD's documentation and from measurements on the maintainer's machine:

- **CPU**: x86_64, with virtualization turned on in the BIOS (Intel VT-x / AMD SVM). Android can use at most half of the computer's logical processors as virtual CPUs, so an instance with 4 cores needs 8 threads, and 6 cores need 12 threads.
- **RAM**: Instance memory can be 3 / 4 / 5 / 6 / 8 GB (6 GB by default). At boot the computer needs about another 1.5 GB free, and the emulator itself takes about 0.6–0.75 GB more.
- **Disk**: On an NTFS drive. The components and the emulator itself take about 5 GB together (6.5 GB must be free when fetching the Google components). The drive of each instance needs 10 GB or more free on its first boot; a new instance with no games installed actually takes only about 1.1 GB. An instance with games installed takes tens of GB; see [Testing on real games](./testing).

## Hardware by area

The area pages no longer each carry their own hardware section; it is all collected in this table. Each cell says "recommended / minimum":

| Area | CPU | RAM | Free disk space |
|---|---|---|---|
| [The emulator itself](./emulator) | 16 cores, 32 threads / 8 cores, 16 threads | 32 GB / 16 GB | 150 GB (SSD) / 120 GB; rebuilding the classic engine needs 200 GB / 140 GB |
| [arm64 execution bridge](./bridge) | 8 cores, 16 threads / 6 cores, 12 threads | 32 GB / 16 GB | 50 GB / 35 GB |
| [The manager and CLI](./manager) | 8 cores, 16 threads / 4 cores, 8 threads | 16 GB / 16 GB | 30 GB / 20 GB |
| [The host IME](./ime) | 8 cores, 16 threads / 4 cores, 8 threads | 16 GB / 16 GB | 30 GB / 20 GB |
| [Bundled scripts](./package) | 8 cores, 16 threads / 4 cores, 8 threads | 16 GB / 16 GB | 30 GB / 20 GB |
| [Documentation and this site](./docs) | No limit | No limit | No limit |
| [AUTO-MAS integration](./automas) | 8 cores, 16 threads / 4 cores, 8 threads | 32 GB / 16 GB | 100 GB / 50 GB |
| [Testing on real games](./testing) | 8 cores, 16 threads / 4 cores, 8 threads | 32 GB / 16 GB | 30–80 GB per game |
| [Adapting a new game](./adapt-game) | Same as game testing | Same as game testing | Same as game testing, plus the disk space of this game |

A few notes:

- **The emulator itself**: from 0.54 only the new engine and the window program are built; for disk, use the rough figures in [Building from source](./build): once built, the new engine actually uses about 27 GiB and the window program about 25 GB; the new engine's build script keeps 60 GiB of headroom on the disk while it builds, so plan for at least 120 GB free (less if you lower `-MinFreeGB`), and the recommended 150 GB also covers test instances and one game (estimate). Rebuilding the classic engine (normally no longer needed): a full build takes about 1.5 hours on 16 cores; on 8 cores it is estimated at over 3 hours (estimated from the core count, not measured). With 16 GB of RAM, lower the build parallelism and do not run instances while building (estimate). The 140 GB minimum is source plus output at about 110 GB, plus one instance with no games installed; the 200 GB recommended includes build output, test instances and one game. Incremental builds are much faster than full builds.
- **arm64 execution bridge**: if you only compile, 4 cores and 8 GB of memory are enough (NDK r27c is about 2.2 GB). Verification needs a running instance with *Onmyoji* installed (6 GB of memory and 6 cores for testing; the instance is about 26 GB). For the 6-core / 12-thread minimum the instance gets 6 cores; 4 cores, 8 threads also works, but the instance can only get 4 cores and the frame rate is lower.
- **The manager and CLI**: only building, running unit tests, and changing the interface with `--dev` needs 4 cores, 8 GB of RAM and 2 GB of disk; the 16 GB in the table is for testing on a real instance.
- **The host IME**: building only needs the JDK and the two Android SDK components, about 1 GB together; 4 cores and 8 GB of RAM are enough.
- **Bundled scripts**: to run them for real on an installed ModAVD, you need to start an instance.
- **Documentation and this site**: no limit. Anything that can run Node.js and Python is fine.
- **AUTO-MAS integration**: in addition to AUTO-MAS's own development environment. If you need to start instances, it is best to also install a game for real runs.

What each game's instance looks like in practice on the maintainer's machine:

| Game | RAM of the test instance | Disk used by the instance |
|---|---|---|
| *Onmyoji* | 6 GB | 26 GB |
| *Arknights* | 4 GB | 38 GB |
| *Arknights: Endfield* | 8 GB | 56 GB |
| *Reverse: 1999* | 6 GB | 67 GB |
| *Honkai: Star Rail* | 6 GB | 77 GB |

## What is in progress

Look here before you start, to avoid collisions:

- Issues that are [assigned to someone](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20assignee%3A*) are being worked on;
- open PRs in each repository, including drafts.

If what you want to do overlaps with these, say so first in an issue in the ModAVD repository (issues for every component are there).
