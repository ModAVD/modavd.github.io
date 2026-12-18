# Overall architecture

ModAVD consists of four parts:

- **The patched AOSP emulator**: qemu, gfxstream, crashpad;
- **The manager and the CLI**: start and stop instances, change settings, download components;
- **The components installed into the guest Android**: the execution bridge, the host IME, the per-app proxy daemon, and more;
- **The capture library and the MuMu-compatible shell**: tools like MAA take screenshots and tap through the capture library; tools that only know MuMu's screenshot interface take screenshots through the shell.

This page explains how they connect; the details of each part are on the other pages of this group.

```mermaid
flowchart TD
  subgraph users["People and tools"]
    U["User"] --> EDGE["Edge app window"]
    AM["AUTO-MAS / scripts"]
    AI["AI assistant"]
    MAA["MAA / MaaFramework"]
  end
  subgraph mgr["The ModAVD manager (ModAVDManager)"]
    UI["ModAVD.exe<br/>page server, listens on 127.0.0.1 only"]
    CLI["tools\modavd.exe<br/>the CLI"]
    MCP["modavd mcp<br/>stdio"]
    CORE["emu.Manager<br/>the shared core"]
    UI --> CORE
    CLI --> CORE
    MCP --> CORE
  end
  EDGE --> UI
  AM --> CLI
  AI --> MCP
  CORE -->|"started through an intermediate process,<br/>not in the manager's process tree"| EMU["emulator.exe<br/>the launcher"]
  EMU --> QEMU["qemu-system-x86_64<br/>(the -headless build when headless)"]
  QEMU <--> WHPX["Windows Hypervisor Platform"]
  QEMU --> GPU["the host GPU"]
  QEMU --> CRASH["crashpad_handler<br/>crash dumps stay on this machine"]
  CORE -->|"private adb server"| GUEST["Guest Android 14<br/>and the components inside"]
  QEMU <--> GUEST
  QEMU --> SHM[("the screenshot shared memory")]
  SHM --> EXT["capture library / MuMu-compatible shell<br/>(ModAVDExtras)"]
  EXT --> MAA
  MAA -.->|"taps go through the capture library (emulator console) or MaaTouch"| GUEST
```

## Processes on the host {#processes}

- **The manager** `ModAVD.exe`:
  - It starts a service that listens only on a random port on `127.0.0.1`, then opens a window in Edge's app mode; when Edge is not found, it uses the default browser.
  - The pages are embedded in the program. The service only accepts this machine's Host, a login cookie generated at random for each start, and this site's Origin, so only its own pages can use it.
  - One manager per root folder; double-clicking again just reopens the window. On Windows the manager stays in the tray after the window is closed.
- **The CLI** `tools\modavd.exe`: for scripts and AUTO-MAS; `modavd mcp` is the MCP service for AI assistants, over stdio.
- **The shared core**: the manager, the CLI and the MCP are all thin layers over `emu.Manager` in `internal/emu`; the same operation behaves the same in all three.
- **The emulator**:
  - `emulator.exe` is only a launcher: it assembles the arguments, starts `qemu-system-x86_64.exe` (the `-headless` build when headless), and then keeps waiting for it to exit.
  - The manager starts it through an intermediate process, so Ctrl+C on the CLI, an MCP client disconnecting, or the manager exiting does not affect the instance.
- **Helper processes**: each running instance also has a boot guard (which redoes the post-boot settings when the guest restarts itself); a start with a window has a boot screen; there is a logcat collection process. See [Startup and shutdown](./boot).
- **The adb server**: ModAVD uses its own adb server (20050) and a separate one for scripts (20049); neither touches the default 5037.
- **Ports**: instance `i`'s console port is `20000 + 10 × i`, adb is 1 more, gRPC 2 more (`portBase` in `mas-avd.json` can change this). The screenshot shared memory and the host IME's console commands all go through the console port.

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
  emu --> avd["avd<br/>instance files, config.ini"]
  emu --> root["root<br/>root folder, mas-avd.json, ports"]
  emu --> adb["adb<br/>private adb server"]
  emu --> host["host / win<br/>processes, locks, windows"]
  emu --> guest["guest<br/>guest scripts"]
  emu --> appproxy["appproxy<br/>per-app proxy"]
  emu --> kernelsu
  emu --> playstore
```

- `avd` and `root` manage what is on disk: the root folder layout, `mas-avd.json` (the same format as AUTO-MAS, so instances created by either side can be opened by both) and each instance's `config.ini`. See [Disks and data](./storage).
- `guest` holds the shell scripts that drive the guest; `appproxy` holds the proxy daemon that runs in the guest (written in Go, built for linux/amd64 and embedded in the exe).
- `components` is "fetch components": it downloads platform-tools and the system image from Google's download points (trying the domestic mirrors and `dl.google.com` in turn), checks size and hash, and puts them into `sdk\`.
- `update` is the whole-package update: it replaces `sdk\emulator` and the program files, and does not touch instances.
- For how development gets started, see [The manager and CLI](./manager).

## The emulator {#emulator}

Based on AOSP Android Emulator 37.2.10. Our patches are in `patches/` of the ModAVD repository, grouped by the three projects qemu, gfxstream and crashpad. Roughly by topic:

| Topic | qemu (about 160) | Examples |
|---|---:|---|
| Interface: slimmed title bar, safe shutdown, rotation, icon | 49 | On Windows sign-out, Android shuts down first |
| Disk: the data disk, the block layer, the Windows file layer | 17 | Virtual disk write-through, discard and reclaiming by hole punching |
| Memory and resources | 16 | Free page reporting for the memory balloon, coroutine stacks committed on demand |
| WHPX and timing | 15 | The partition clock paused when stopped, TSC unchanged, a vCPU limit |
| Graphics switches, media decoding, ASG | 13 | ASTC emulation turned on |
| Screenshot shared memory | 11 | seqlock, synchronous copy |
| Sends nothing out, crash handling | 10 | No crash or statistics uploads, no update checks, hangs only recorded |
| Network: slirp, the Windows main loop | 7 | TCP buffers 128 KiB |
| Logging, the IME and keys, the build, other | 16 | The `modavd_ime` channel; execution bridge instances boot with a writable system |

gfxstream has about 100 patches, mostly Vulkan / GLES compatibility and hardening, ASTC to BC3 conversion, memory use and picture readback; see [Graphics and screenshots](./graphics). crashpad has only 1: a fix to the function that reads module versions on Windows, so that crashpad does not die first when the emulator crashes and leave no dump.

- **Threads inside the qemu process**:
  - One thread per virtual CPU, running on WHPX;
  - The QEMU main loop (slirp for the network lives here);
  - The block I/O thread pool;
  - gfxstream's render threads (one per guest render context), readback threads and post threads;
  - With a window, the Qt interface as well.
- **Crashes**:
  - crashpad_handler is a separate process; with no upload address given, the dumps stay in a temporary directory on this machine, keeping the latest 5 by default (`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` changes this).
  - Hang detection by default only records and saves a dump, and does not end the process (`ANDROID_EMU_HANG_CRASH=1` restores the upstream behavior).
- Packaging also removes a batch of unneeded files (drivers, the ARM build of qemu, and so on); the list is `tools/pubrel/config/sdk-inventory.csv` in the ModAVD repository.
- For changing patches and building, see [The emulator itself](./emulator) and [Building from source](./build); for the differences from the official build, see [How ModAVD differs from the official emulator](../guide/changes).

## Components in the guest {#guest}

```mermaid
flowchart TD
  subgraph sys["System disk overlays (writable only on instances with the execution bridge)"]
    NB["libmodavd_bridge.so / libmodavd_gate.so<br/>the arm64 execution bridge"]
    IX["InstallerX-Revived<br/>the system installer"]
    PS["Google Play Store (optional)"]
  end
  subgraph data["/data"]
    IME["org.modavd.ime<br/>the host IME"]
    PX["modavd-proxyd<br/>per-app proxy"]
    SH["post-boot setup scripts<br/>(/data/local/tmp)"]
    KSU["KernelSU's ksud and manager app (optional)"]
  end
  ART["ART / libnativebridge"] --> NB
  NB --> TR["the stock translation layer libndk_translation"]
  IME <-->|"the modavd_ime channel"| QEMU["qemu"]
  RD["the instance's own ramdisk<br/>(when KernelSU is enabled)"] --> KSU
```

- **The arm64 execution bridge**:
  - Some games (currently the channel builds of *Onmyoji* and the Chinese server of *Ruyuan*) crash as soon as they enter the game under the stock translation layer. The bridge is two libraries in the `bridge/` folder of ModAVDBridge: one replaces the native bridge entry, the other is the bridge itself.
  - When Android initializes the translation layer for each newly started app process, the entry splits by package name: apps not on the list fall back to the stock translation layer immediately; for apps on the list, the bridge takes over the path "native x86 code calls arm64 code through the GOT".
  - The files are installed in the instance's own system disk overlays and do not touch Google's original images. When the emulator patch sees the boot marker in the instance directory, it boots with a writable system.
  - For the principle and for development, see [The arm64 execution bridge](./bridge).
- **InstallerX-Revived**: the stock installer only shows the class name and the default icon in the "update complete" dialog, so it is replaced. It is installed in `priv-app` in the system disk overlays, so it is installed together with the bridge.
- **Google Play Store**: from Google's image with the store, 5 files are taken out on the user's machine, their hashes are checked, and they are copied into the system disk overlays. It needs a writable system, so it depends on the bridge; an instance with the store cannot uninstall the bridge. See [Google Play Store](../guide/playstore).
- **The host IME**: `org.modavd.ime` is an input method with no interface; it opens the `modavd_ime` channel to talk to the emulator and hands the text typed with the Windows IME to the current edit box. It does not intercept keys; `adb shell input` still reaches apps directly. It is installed on demand in the post-boot setup; see [The host IME](./ime).
- **KernelSU** (experimental):
  - It does not change the shared images. It generates a separate ramdisk for this instance: `/init` is replaced with ksuinit, `kernelsu.ko` is put in, and at boot `-ramdisk` points to it.
  - `ksud` and the manager app are installed in `/data`.
  - ModAVDKernelSU publishes the kernel modules and mirrors original upstream KernelSU files under `upstream-v` tags. The manager still verifies the hashes of the files it downloads.
- **Per-app proxy**: `modavd-proxyd` runs as root in the guest and uses iptables and policy routing to intercept the traffic of the apps on the list; see [Network and per-app proxy](./network).
- **Post-boot setup**: the Vulkan and translation layer library patches (a patched copy is mounted over the original file; the image is untouched), scheduling, the screenshot repaint, the network fast path and more are scripts the manager pushes into the guest; see [Startup and shutdown](./boot#after-boot).

## What is in the package and where it comes from {#package}

Each release ships a single zip (`ModAVD-<version>-win-x64.zip`); extracting it gives the ModAVD root folder:

| Path | What it is | Comes from |
|---|---|---|
| `ModAVD.exe`, `tools\modavd.exe` | The manager, the CLI | ModAVDManager |
| `sdk\emulator\` | The patched emulator | `patches/` in ModAVD (the source repositories ModAVDQemu, ModAVDGfxstream, ModAVDCrashpad) |
| `sdk\emulator\resources\modavd\` | The bridge libraries and init scripts | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) |
| `tools\modavd-bridge.ps1` | Installs, uninstalls and checks the bridge | `package/` in ModAVD |
| `components\modavd-ime.apk` | The host IME | ModAVDHostIME |
| `components\installerx-revived.apk` | Third-party installer | Upstream mirror in [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) |
| `components\com.modavd.applist_<version code>.apk` (app-list launcher) | Independently versioned, officially signed APK (MIT) | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| `extras\modavd_extras.dll`, `mumu-shim\…` | The capture library, the MuMu-compatible shell | ModAVDExtras |
| `LICENSES\`, `modavd-manifest.json` | Licenses; the size and hash of every file, checked when updating | Generated at packaging time |

- Not in the package, downloaded on demand on the user's machine:
  - adb and the system image ("fetch components", into `sdk\platform-tools` and `sdk\system-images`);
  - The Google Play Store files (`sdk\playstore`);
  - KernelSU (`sdk\kernelsu`).
- The source ships separately as `ModAVD-<version>-sources.zip`.
- **Versions**: the manager, the capture library, the IME and the KernelSU modules all follow the whole-package release. A component with new commits in this version is released again, numbered with the package's version number; a component without new commits keeps the previous version. At packaging time, each component file is checked against the hash recorded for that version in its repository. The release process is in `RELEASING.md` of the ModAVD repository.