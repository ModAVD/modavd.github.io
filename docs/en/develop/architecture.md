# Overall architecture

ModAVD consists of four parts:

- **The emulator engine**: on Windows this is an engine ModAVD builds itself (the goldfish launcher, QEMU 11, gfxstream), with the window as a separate program;
- **The manager and the CLI**: start and stop instances, change settings, download components;
- **The components installed into the guest Android**: the KernelSU module, the ARM64 translator, the host IME, the app list launcher, the per-app proxy daemon, and more;
- **The capture library and the MuMu-compatible shell**: tools like MAA take screenshots and tap through the capture library; tools that only know MuMu's screenshot interface take screenshots through the shell.

This page explains how they connect on Windows; the details of each part are on the other pages of this group. For how the engine and the guest split into layers, and what Linux and macOS use, see [Engine and guest on each platform](./platforms). Android 14 instances run on [the classic engine](../archive/classic-engine), which differs from what is described here.

<OverallArch lang="en" />

The diagram shows an Android 17 instance. Automation tools tap through the capture library (the emulator console) or MaaTouch.

## Processes on the host {#processes}

- **The manager** `ModAVD.exe`:
  - It starts a service that listens only on a random port of `127.0.0.1`, then opens a window for the page: first a native Wails window; if that fails, or `MODAVD_UI_WINDOW=edge` is set, Edge in app mode; if Edge is not found, the default browser.
  - The pages are embedded in the program. The service only accepts the local Host, a login cookie generated at every start, and its own Origin, so other web pages cannot use it. Third-party interfaces use the same API; see [Local HTTP API](../reference/http).
  - One root directory runs one manager; starting it again just reopens the window. On Windows it stays in the tray after the window is closed.
- **The CLI** `tools\modavd.exe`: for scripts and AUTO-MAS; `modavd mcp` is the MCP server for AI assistants, over stdio. `ModAVD.exe` followed by a command also just runs the command, without opening the interface; see [The manager and CLI](./manager).
- **The shared core**: the manager, the CLI and MCP are thin layers over `emu.Manager` in `internal/emu`, so the same operation behaves the same in all three.
- **The engine**:
  - `sdk\emulator\engine-next\emulator.exe` is the launcher: it builds the arguments and starts `bin\qemu-system-x86_64.exe`. The engine always runs without a window.
  - When a window is wanted, the manager starts `fishtank.exe` separately. It connects to the instance's console port, shows the picture and sends input. Key mapping (looping macros included) and the recording and playback of operations live in it too; the manager only edits saved recordings.
  - The engine's own temporary and discovery directories are kept per root directory, under `<root>\runtime\next\`, so instances of two root directories do not disturb each other. When another Windows account made the ModAVD folder, or its path goes through a link, the temporary directory is under `%LOCALAPPDATA%\ModAVD\tmp\` instead.
- The manager starts the engine through an intermediate process, so Ctrl+C in the CLI, an MCP client disconnecting, or the manager exiting does not affect instances.
- **Helper processes**: every running instance also has a boot guard (which gives back windows the boot screen left covered and records resource use) and a logcat collector, plus the boot screen when started with a window. See [Startup and shutdown](./boot#after).
- **adb server**: ModAVD uses its own adb server (20050) and a separate one for scripts (20049); neither touches the default 5037.
- **Ports**: instance `i` has console port `20000 + 10 × i`, adb at plus 1 and gRPC at plus 2 (`portBase` in `mas-avd.json` changes the base). Index 5 is not used: its ports collide with ModAVD's own adb server.

## Inside the manager {#manager}

```mermaid
flowchart LR
  GUI["cmd/modavd-gui"] --> ui
  MAIN["main.go"] --> cli
  cli --> mcp
  ui --> emu
  cli --> emu
  mcp --> emu
  ui --> components
  cli --> components
  ui --> update
  cli --> update
  emu --> engine["engine<br/>what differs per engine"]
  emu --> avd["avd<br/>instance files, config.ini"]
  emu --> root["root<br/>root directory, mas-avd.json, ports"]
  emu --> adb["adb<br/>private adb server"]
  emu --> host["host / win / linux / macos<br/>processes, locks, windows"]
  emu --> guest["guest<br/>guest scripts"]
  emu --> appproxy["appproxy<br/>per-app proxy"]
  emu --> kernelsu
```

- `engine` is one table: for each platform and engine, its launcher, where QEMU is, the system image, the data disk file names, and which features it supports. Shared code looks things up in this table by the instance's engine kind instead of hard-coding them elsewhere.
- `avd` and `root` handle what is on disk: the root directory layout, `mas-avd.json` (written the same way as AUTO-MAS, so instances made by either can be started by the other), and each instance's `config.ini`. See [Disks and data](./storage).
- `guest` holds the shell scripts pushed into the guest; `appproxy` contains the proxy daemon that runs in the guest (written in Go, built for linux/amd64 and embedded in the exe); the scripts of the KernelSU modules are in `emu/ksu`.
- `components` is "download components": it downloads platform-tools and the system image from Google's download points (mirrors in China first, then `dl.google.com`), checks size and hash, and puts them under `sdk\`.
- `update` is the package update: it replaces `sdk\emulator` and the program files and leaves instances alone.
- To start developing, see [The manager and CLI](./manager).

## The emulator {#emulator}

The engine is based on AOSP's next-generation emulator: the launcher and the Android-specific layer are in goldfish, and the virtual machine is upstream QEMU 11. Its patches are in `patches/engine/` in the ModAVD repository; [`patches/series.json`](https://github.com/ModAVD/ModAVD/blob/main/patches/series.json) has the count and base of each group:

| Project | What the patches do |
|---|---|
| goldfish | No feature-flag downloads, update checks, metrics or crash uploads; a write-through data disk that passes guest discards on to the qcow2 and stops creating the disk when a write fails; the main display shared through the capture shared memory; multi-touch from the console delivered to the main display; Android shut down first when Windows ends the session; graphics, WHPX and network switches passed to QEMU |
| qemu | Keeps running when the host's WHPX lacks the supplemental interfaces; fixes guest reboots and the clock; the memory balloon returns the free pages the guest reports to Windows; failed disk reads are reported instead of returning zeroes |
| gfxstream | The Vulkan staging area grows on demand; the ASG transport sleeps less; compressed texture formats; fixes for corrupted frames when switching screens and for overly dark dialog backgrounds; lower memory use |
| libslirp | Failed connections are reported to the guest at once; dead host connections are detected; no reads while the guest's buffer is full |

The window program `fishtank.exe` is built separately; its patches are in `patches/window/`. See [Building from source](./build) for the build.

- To change patches, see [The emulator itself](./emulator); for the differences from the official emulator, see [How ModAVD differs from the official emulator](../guide/changes).

## Components in the guest {#guest}

Android 17 instances use the Google Play system image. The image files are not modified; everything below is added on top:

- **The KernelSU module**:
  - Its files ship in the package (ksuinit, ksud and the kernel module `kernelsu.ko`). The manager adds them to the image's ramdisk, stores the result separately and points `-ramdisk` at it on boot; instances with the same contents share one file.
  - ModAVD's own KernelSU module is installed on each instance's data disk. It mounts the patches that are needed before any app process starts, and also does the boot-time setup that needs root. See [Startup and shutdown](./boot#modules).
  - Apps get no root by default. To give it, turn on **Let apps ask for root access** under **Root access for apps** for that instance, then choose the apps in the KernelSU app inside the instance.
- **The guest program** `modavd-preinit`: it comes with the manager, enters the guest in the ramdisk and starts before init. It does the following while KernelSU and `next_control` are on, which both are by default. Its source is in the manager's `cmd/modavd-preinit` and `internal/guestctl`.
  - It answers five requests on a virtio-serial port and cannot run other commands: sync, go to the home screen, shut down, report the state, and report how the steps after the boot went. When adb cannot connect, the manager uses it to save the data and shut Android down properly; see [Startup and shutdown](./boot#stop).
  - On instances with an unencrypted `/data`, it also has Android trust this computer's adb and starts part of the after-boot setup.
- **The ARM64 translator**: the bundled [Digitalis](https://github.com/ModAVD/ModAVDDigitalis) by default, falling back to Google's translator in the image if it cannot be used.
- **Google Play Store**: comes with the image; nothing to install.
- **The host IME**: `org.modavd.ime` is an input method with no UI. The window program connects to it through the instance's adb and hands what the Windows IME types to the focused text field. It does not intercept keys, so `adb shell input` still goes straight to the app. See [The host IME](./ime).
- **The app list launcher**: installed when an instance is created.
- **The app installer**: new instances use the bundled InstallerX-Revived by default. A KernelSU module puts it in place, and it takes effect from the first start; when it cannot be used, Android's own installer is.
- **The per-app proxy**: `modavd-proxyd` runs as root in the guest and uses iptables and policy routing to capture the traffic of the listed apps; see [Network and per-app proxy](./network).
- **After-boot setup**: the manager does the network, the refresh rate, host scheduling and so on, using adb for what happens in the guest. On instances with an unencrypted `/data`, the guest program itself normally starts the download disk, the launch prefetch, the resource file watch and the connectivity check; otherwise the manager does it over adb. See [Startup and shutdown](./boot#after-boot).

## What is in the package and where it comes from {#package}

Each Windows release has two packages; unpacked, either one is the ModAVD root directory:

- **The standard package** `ModAVD-<version>-win-x64.zip`: everything in the table below except the community UIs. It is on GitHub and MirrorChyan, and updates use it.
- **The `-full` package** `ModAVD-<version>-win-x64-full.zip`: the standard package unchanged, plus the community UIs. It is only on GitHub.

0.59.0 and earlier have a single package, with the community UIs in it.

| Path | What it is | Comes from |
|---|---|---|
| `ModAVD.exe`, `tools\modavd.exe` | The manager, the CLI | ModAVDManager |
| `sdk\emulator\engine-next\` | The engine | `patches/engine/` in ModAVD |
| `sdk\emulator\engine-next\kernelsu\` | KernelSU's ksuinit, ksud and kernel module | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) |
| `sdk\emulator\engine-next\bridge-next\` | The libraries of the [execution bridge](../archive/bridge) | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) (archived) |
| `sdk\emulator\engine-next\digitalis\` | The ARM64 translator Digitalis | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis) |
| `sdk\emulator\window\` | The window program `fishtank.exe` | `patches/window/` in ModAVD (source repository ModAVDQemu) |
| `sdk\emulator\resources\modavd\modavd-prefetch` | Launch prefetch | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) (archived) |
| `tools\modavd-bridge.ps1` | Installs, removes and verifies the execution bridge on Android 14 instances | `package/` in ModAVD |
| `components\modavd-ime.apk` | The host IME | ModAVDHostIME |
| `components\installerx-revived.apk` | The app installer InstallerX-Revived: the default on new Android 17 instances, and a choice in the settings of existing ones; also for Android 14 instances with the execution bridge | The upstream mirror at [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) |
| `components\com.modavd.applist_<version code>.apk` (the app list launcher) | An independently versioned, release-signed APK (MIT) | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| `extras\modavd_extras.dll`, `mumu-shim\…` | The capture library, the MuMu-compatible shell | ModAVDExtras |
| `ModAVD-NuxtUI(beta).exe`, `ModAVD-FlutterUI(beta).exe`, `ui\flutter\` | The community manager UIs, only in the `-full` package | [ModAVD-NuxtUI](https://github.com/ModAVD/ModAVD-NuxtUI), [ModAVD-FlutterUI](https://github.com/ModAVD/ModAVD-FlutterUI) |
| `LICENSES\`, `modavd-manifest.json` | Licenses; the size and hash of every file in the standard package, checked on update. The manifest is the same in both packages and does not list the community UIs | Generated at packaging |

- Not in the package, downloaded on the user's machine when needed: adb and the Android 17 system image ("download components", into `sdk\platform-tools` and `sdk\system-images`).
- The sources are released separately as `ModAVD-<version>-sources.zip`.
- **Versions**: the capture library, the IME, the KernelSU module, the launcher and Digitalis each have their own version numbers and their own releases; the independent manager also has its own version. The home page reads the current root's bundle version offline (or hides it if unknown); `modavd version --json` reports the running manager's version. A standalone manager release does not trigger a bundle update. A package release is assembled from the components' published releases, and `components` in `modavd-manifest.json` records which repository and version each one came from, with the file hashes. The release process is in [RELEASING.en.md](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.en.md) of the ModAVD repository.
