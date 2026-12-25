# Overall architecture

ModAVD consists of four parts:

- **The emulator engine**: on Windows this is now the new engine ModAVD builds itself (the goldfish launcher, QEMU 11, gfxstream), with the window as a separate program; existing Android 14 instances keep using the patched classic engine;
- **The manager and the CLI**: start and stop instances, change settings, download components;
- **The components installed into the guest Android**: the KernelSU module, the host IME, the app list launcher, the per-app proxy daemon, the optional execution bridge, and more;
- **The capture library and the MuMu-compatible shell**: tools like MAA take screenshots and tap through the capture library; tools that only know MuMu's screenshot interface take screenshots through the shell.

This page explains how they connect on Windows; the details of each part are on the other pages of this group. For how the engine and the guest split into layers, and what Linux and macOS use, see [Engine and guest on each platform](./platforms).

<OverallArch lang="en" />

The diagram shows an Android 17 instance. Automation tools tap through the capture library (the emulator console) or MaaTouch.

## Processes on the host {#processes}

- **The manager** `ModAVD.exe`:
  - It starts a service that listens only on a random port of `127.0.0.1`, then opens a window for the page: first a native Wails window; if that fails, or `MODAVD_UI_WINDOW=edge` is set, Edge in app mode; if Edge is not found, the default browser.
  - The pages are embedded in the program. The service only accepts the local Host, a login cookie generated at every start, and its own Origin, so only its own pages can use it.
  - One root directory runs one manager; starting it again just reopens the window. On Windows it stays in the tray after the window is closed.
- **The CLI** `tools\modavd.exe`: for scripts and AUTO-MAS; `modavd mcp` is the MCP server for AI assistants, over stdio.
- **The shared core**: the manager, the CLI and MCP are thin layers over `emu.Manager` in `internal/emu`, so the same operation behaves the same in all three.
- **The new engine** (Android 17 instances):
  - `sdk\emulator\engine-next\emulator.exe` is the launcher: it builds the arguments and starts `bin\qemu-system-x86_64.exe`. The engine always runs without a window.
  - When a window is wanted, the manager starts `fishtank.exe` separately. It connects to the instance's console port, shows the picture and sends input; key mapping lives in it too.
  - The engine's own temporary and discovery directories are kept per root directory, under `<root>\runtime\next\`, so instances of two root directories do not disturb each other.
- **The classic engine** (existing Android 14 instances): `sdk\emulator\emulator.exe` starts `qemu-system-x86_64.exe` (the `-headless` build when there is no window); the window and the virtual machine are one process.
- The manager starts the engine through an intermediate process, so Ctrl+C in the CLI, an MCP client disconnecting, or the manager exiting does not affect instances.
- **Helper processes**: every running instance also has a boot guard (which redoes the after-boot setup when the guest restarts on its own); a boot overlay when started with a window; and a logcat collector. See [Startup and shutdown](./boot).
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

- `engine` is one table: for each engine, its launcher, where QEMU is, the system image, the data disk file names, and which features it supports. Shared code looks things up in this table by the instance's engine kind instead of hard-coding them elsewhere.
- `avd` and `root` handle what is on disk: the root directory layout, `mas-avd.json` (written the same way as AUTO-MAS, so instances made by either can be started by the other), and each instance's `config.ini`. See [Disks and data](./storage).
- `guest` holds the shell scripts pushed into the guest; `appproxy` contains the proxy daemon that runs in the guest (written in Go, built for linux/amd64 and embedded in the exe).
- `components` is "download components": it downloads platform-tools and the system image from Google's download points (mirrors in China first, then `dl.google.com`), checks size and hash, and puts them under `sdk\`.
- `update` is the package update: it replaces `sdk\emulator` and the program files and leaves instances alone.
- To start developing, see [The manager and CLI](./manager).

## The emulator {#emulator}

The patches for both engines are in `patches/` in the ModAVD repository.

**The new engine** (Android 17 instances) is based on AOSP's next-generation emulator: the launcher and the Android-specific layer are in goldfish, and the virtual machine is upstream QEMU 11. Its patches are in `patches/next/`, 18 at the moment:

| Project | Patches | What they do |
|---|---:|---|
| goldfish | 12 | No network access and no reporting (no feature-flag downloads, no update checks, no metrics or crash uploads); write-through data disk, guest discards passed on to the qcow2, no redundant host flushes; the main display shared through the capture shared memory; multi-touch from the console delivered to the main display; an ext4 resize fix; the Esc release kept across a pause; Vulkan overlay exclusions passed to QEMU |
| qemu | 3 | Keeps running when the host's WHPX lacks the supplemental interfaces; the memory balloon returns the free pages the guest reports to Windows |
| gfxstream | 3 | The Vulkan staging area grows on demand and its outputs are cleared on failure; diagnostics for the host GPU and the composition buffers |

The window program `fishtank.exe` is built separately from the classic engine's source tree. See [Building from source](./build) for the build and [Moving to the next-generation official emulator](./nextgen) for how the migration went.

**The classic engine** (existing Android 14 instances) is based on AOSP Android Emulator 37.2.10, with patches for three projects: qemu, gfxstream and crashpad. It is frozen at 0.53.0 and no longer rebuilt. The table below is an earlier breakdown by topic; more were added afterwards, and qemu now has 194:

| Topic | qemu (at about 160) | Examples |
|---|---:|---|
| UI: slim title bar, safe shutdown, rotation, icons | 49 | Shut Android down first when Windows logs off |
| Disks: data disk, block layer, Windows file layer | 17 | Write-through virtual disk, discard and hole punching |
| Memory and resources | 16 | Free page reporting in the memory balloon, coroutine stacks committed on demand |
| WHPX and timing | 15 | Pause the partition clock while stopped, invariant TSC, vCPU limit |
| Graphics switches, media decoding, ASG | 13 | Turn on ASTC emulation |
| Capture shared memory | 11 | seqlock, synchronous copy |
| Nothing sent out, crash handling | 10 | No crash or metrics uploads, no update checks, hangs only recorded |
| Network: slirp, Windows main loop | 7 | 128 KiB TCP buffers |
| Logging, IME and keys, build, other | 16 | The `modavd_ime` channel, bridge instances boot with a writable system |

gfxstream now has 117, mostly Vulkan / GLES compatibility and hardening, ASTC to BC3, memory use and frame readback; see [Graphics and screenshots](./graphics). crashpad has just 1: it fixes the function that reads module versions on Windows, so that crashpad does not die first and leave no dump when the emulator crashes.

- **Threads in the classic engine's qemu process**:
  - one thread per virtual CPU, running on WHPX;
  - the QEMU main loop (slirp networking runs here);
  - the block I/O thread pool;
  - gfxstream's render threads (one per guest rendering context), the readback thread and the post thread;
  - the Qt UI when there is a window.
- **Crash handling in the classic engine**:
  - crashpad_handler is a separate process with no upload address; dumps stay in the local temporary directory, and the newest 5 are kept by default (`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` changes that).
  - Hang detection only records and saves a dump by default, without ending the process (`ANDROID_EMU_HANG_CRASH=1` restores the upstream behavior).
- Packaging also removes a batch of unused files (drivers, the ARM builds of qemu, and so on); the list is `tools/pubrel/config/sdk-inventory.csv` in the ModAVD repository.
- To change patches, see [The emulator itself](./emulator); for the differences from the official emulator, see [How ModAVD differs from the official emulator](../guide/changes).

## Components in the guest {#guest}

Android 17 instances use the Google Play system image. The image files are not modified; everything below is added per instance:

- **The KernelSU module**:
  - Its files ship in the package (ksuinit, ksud and the kernel module `kernelsu.ko`). The manager generates a ramdisk for each instance and points `-ramdisk` at it on boot, which loads the kernel module into that instance.
  - ModAVD's own KernelSU module mounts the patches that are needed before any app process starts, and also does the boot-time setup that needs root.
  - Apps get no root by default; it has to be turned on per app in the manager.
- **The arm64 execution bridge** (optional): some games crash as soon as they start under the image's own translator, and the bridge takes over that call path for them by package name. Its two libraries are installed into the instance through the KernelSU module. It is no longer developed; see [The arm64 execution bridge](./bridge) for how it works.
- **Google Play Store**: comes with the image; nothing to install.
- **The host IME**: `org.modavd.ime` is an input method with no UI. The window program connects to it through the instance's adb and hands what the Windows IME types to the focused text field. It does not intercept keys, so `adb shell input` still goes straight to the app. See [The host IME](./ime).
- **The app list launcher** and **InstallerX-Revived**: installed when an instance is created. The stock installer shows only a class name and a default icon in its "update finished" dialog, which is why it is replaced.
- **The per-app proxy**: `modavd-proxyd` runs as root in the guest and uses iptables and policy routing to capture the traffic of the listed apps; see [Network and per-app proxy](./network).
- **After-boot setup**: scheduling, screenshot redraw, the network fast path and so on are scripts the manager pushes into the guest; see [Startup and shutdown](./boot#after-boot).

Existing Android 14 instances work differently:

- The execution bridge, InstallerX-Revived and the optional Google Play Store are installed in the instance's own system overlay, leaving Google's original image untouched; an emulator patch sees the boot marker in the instance directory and boots with a writable system.
- The host IME talks through the `modavd_ime` channel that an emulator patch adds.
- KernelSU is experimental: it also gets a per-instance ramdisk, and the kernel module is downloaded when it is turned on.
- Only x86_64 instances on the classic engine patch Google's translator library. The manager can store the Vulkan driver and translator patches in the instance's overlay. It mounts copies as needed when the overlay lacks the patches. The original image stays intact.

## What is in the package and where it comes from {#package}

A release is a single zip (`ModAVD-<version>-win-x64.zip`); unpacked, it is the ModAVD root directory:

| Path | What it is | Comes from |
|---|---|---|
| `ModAVD.exe`, `tools\modavd.exe` | The manager, the CLI | ModAVDManager |
| `sdk\emulator\engine-next\` | The new engine | `patches/next/` in ModAVD |
| `sdk\emulator\engine-next\kernelsu\` | KernelSU's ksuinit, ksud and kernel module | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) |
| `sdk\emulator\engine-next\bridge-next\` | The execution bridge libraries for the new engine | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) (archived) |
| The rest of `sdk\emulator\` | The classic engine, and the window program `fishtank.exe` | `patches/` in ModAVD (source repositories ModAVDQemu, ModAVDGfxstream, ModAVDCrashpad) |
| `sdk\emulator\resources\modavd\` | The execution bridge libraries, init script and boot prefetch for the classic engine | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) (archived) |
| `tools\modavd-bridge.ps1` | Installs, removes and verifies the classic engine's execution bridge | `package/` in ModAVD |
| `components\modavd-ime.apk` | The host IME | ModAVDHostIME |
| `components\installerx-revived.apk` | The third-party installer | The upstream mirror at [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) |
| `components\com.modavd.applist_<version code>.apk` (the app list launcher) | An independently versioned, release-signed APK (MIT) | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| `extras\modavd_extras.dll`, `mumu-shim\…` | The capture library, the MuMu-compatible shell | ModAVDExtras |
| `ModAVD-NuxtUI(beta).exe`, `ModAVD-FlutterUI(beta).exe`, `ui\flutter\` | The community manager UIs | [ModAVD-NuxtUI](https://github.com/ModAVD/ModAVD-NuxtUI), [ModAVD-FlutterUI](https://github.com/ModAVD/ModAVD-FlutterUI) |
| `LICENSES\`, `modavd-manifest.json` | Licenses; the size and hash of every file, checked on update | Generated at packaging |

- Not in the package, downloaded on the user's machine when needed: adb and the Android 17 system image ("download components", into `sdk\platform-tools` and `sdk\system-images`). The Android 14 image and the Play Store files are no longer offered for download; copies already downloaded keep working.
- The sources are released separately as `ModAVD-<version>-sources.zip`.
- **Versions**: the capture library, the IME, the KernelSU module, the launcher and the execution bridge each have their own version numbers and their own releases; the independent manager also has its own version. The home page reads the current root's bundle version offline (or hides it if unknown); `modavd version --json` reports the running manager's version. A standalone manager release does not trigger a bundle update. A package release is assembled from the components' published releases, and `components` in `modavd-manifest.json` records which repository and version each one came from, with the file hashes. The release process is in `RELEASING.md` in the ModAVD repository.
