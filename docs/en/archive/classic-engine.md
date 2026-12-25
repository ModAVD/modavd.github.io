# The classic engine (Android 14)

The classic engine is based on AOSP Android Emulator 37.2.10 and runs Android 14 instances. It is frozen at 0.53.0, is no longer rebuilt and takes no patches. For the new engine that Android 17 uses, see [Overall architecture](../develop/architecture).

`sdk\emulator\emulator.exe` starts `qemu-system-x86_64.exe` (the `-headless` build when headless), and the window and the virtual machine are in the same process.

## Patches {#patches}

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

The table is an earlier breakdown by topic; at 0.53.0 qemu has 194. gfxstream has 117, mostly Vulkan / GLES compatibility and hardening, ASTC to BC3, memory use and frame readback; see [below](#graphics). crashpad has just 1: it fixes the function that reads module versions on Windows, so that crashpad does not die first and leave no dump when the emulator crashes.

Packaging also removes a batch of unused files (drivers, the ARM builds of qemu, and so on); the list is `tools/pubrel/config/sdk-inventory.csv` in the ModAVD repository.

## Threads in the qemu process {#threads}

- one thread per virtual CPU, running on WHPX;
- the QEMU main loop (slirp networking runs here);
- the block I/O thread pool;
- gfxstream's render threads (one per guest rendering context), the readback thread and the post thread;
- the Qt UI when there is a window.

## Crash handling {#crash}

- crashpad_handler is a separate process with no upload address; dumps stay on this machine in `%TEMP%\AndroidEmulator\emu-crash-37.2.10-mas.db\`, and the newest 5 are kept by default (`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` changes that). They contain the Windows user name.
- Hang detection only records and saves a dump by default, without ending the process (`ANDROID_EMU_HANG_CRASH=1` restores the upstream behavior).

## Components in the guest {#guest}

- The execution bridge, InstallerX-Revived and the optional Google Play Store are installed in the instance's own system overlay, leaving Google's original image untouched; an emulator patch sees the boot marker in the instance directory and boots with a writable system.
- The host IME talks through the `modavd_ime` channel that an emulator patch adds.
- KernelSU is experimental: it also gets a per-instance ramdisk, and the kernel module is downloaded when it is turned on.
- Only x86_64 instances on the classic engine patch Google's translator library. The manager can store the Vulkan driver and translator patches in the instance's overlay. It mounts copies as needed when the overlay lacks the patches. The original image stays intact.

## Startup and shutdown {#boot}

The locks, the waiting, the boot screen and the shutdown flow are the same as for Android 17 instances; see [Startup and shutdown](../develop/boot). Below is what only the classic engine does.

### Pre-start checks and arguments

- The backing images the execution bridge uses are checked as well; hardware virtualization is checked with `emulator -accel-check`.
- The frame rate (`hw.lcd.vsync`) has only the three steps 15, 30 and 60; other values fall to the nearest lower step at start.
- Main arguments:
  - `-avd mas_<i> -no-snapshot -gpu host -ports <console>,<adb> -grpc <gRPC port>`;
  - Headless adds `-no-window -no-boot-anim`;
  - `-feature` turns off the netsim Wi-Fi, Bluetooth and UWB;
  - After `-qemu`, the virtual disk is write-through, free page reporting for the memory balloon is turned on, the guest kernel gets `tsc=nowatchdog`, and two more arguments make small disk writes faster (`virtio-blk-pci.ioeventfd=off` and an idle state table; `sync_io` in `modavd.toml` turns them off).
- If the user closes the emulator window during a start, the emulator sets an event (`Local\ModAVD.BootClosing.<pid>.<creation time>`); when the manager sees it, it returns "cancelled".
- An initialized x86_64 instance can mount library patches during the boot animation if they are missing from its overlay.

### Post-boot setup

After Android has finished booting, the instance is first marked "booting", and the manager does these things in the guest in order. The scripts are embedded in the program, pushed to `/data/local/tmp` in the guest and run there; a failed step usually only logs a warning:

1. Turn off the notification sound (once per instance);
2. `libfix.sh` checks the Vulkan driver and the ARM translator library and mounts patched copies as needed, skipping patches already present in the instance's overlay;
3. The time zone (set once) and the language;
4. The per-app proxy (first in the list, so the apps on the list meet the rules at their first network connection); the daemon is pushed to `/data/local/tmp/modavd-proxy/`, and a setting changed while the instance is running takes effect at once;
5. Turn off the system's data warning and data limit;
6. Host scheduling: qemu is set to "above normal" priority, and cores are pinned on X3D-class processors;
7. The screenshot shared memory: opened through the console, then SurfaceFlinger is made to repaint once;
8. The data disk is grown online (resize2fs), and the free space is recorded;
9. The guest's dirty page writeback is changed to 2 seconds / 1 second;
10. Free page reporting for the memory balloon;
11. The CPU information the ARM translation sees (`cpuinfo-bind.sh`), otherwise Unity games would report the core count as 1;
12. Hide error dialogs, open system settings such as "install unknown apps";
13. The host IME and InstallerX;
14. Network: Wi-Fi always on, the fast path turned on;
15. The log buffer and the logcat collection on the host;
16. The first initialization of a new instance (installing the app-list launcher, etc.; an existing instance is migrated when the manager newly starts the emulator), and after that, checking every time that the stock desktop has been removed;
17. App keep-alive, orientation, automatic trim, the download disk, and special handling for individual games (Arknights resource file watching, Star Rail Vulkan mode).

The instance counts as "running" once all of this is done and `/sdcard` can create new files (waiting up to 60 seconds).

### After boot

- Every 5 seconds the boot guard compares the guest's boot_id; when the guest has restarted itself, the post-boot setup runs again.
- When the execution bridge needs to be installed or updated, the instance cold-starts once after installing it (no reboot inside the guest; reboot has problems under WHPX), up to three rounds; when starting with a window, the earlier rounds are done headless and only the last one has a window. While the bridge is restarting an instance, a shutdown request from elsewhere returns "busy". See [The arm64 execution bridge](./bridge).

## Graphics and screenshots {#graphics}

### The rendering path

Graphics go through gfxstream: the encoder in the guest writes GLES and Vulkan calls into a shared ring buffer (ASG); on the host, one thread per render context reads them out and hands them to the host GPU.

```mermaid
flowchart TD
  subgraph guest["Guest Android"]
    G1["The game's GLES calls"] --> ENC["the guest encoder"]
    G2["The game's Vulkan calls"] --> ENC
    SF["SurfaceFlinger<br/>(composition handed to the host)"]
  end
  ENC --> ASG["ASG ring buffer"]
  SF --> ASG
  subgraph host["Host: gfxstream inside the qemu process"]
    ASG --> RT["RenderThread<br/>one per render context"]
    RT --> GLES["GLES decode → converted to desktop OpenGL (WGL)"]
    RT --> VK["Vulkan decode → host Vulkan"]
    GLES --> CB["ColorBuffer<br/>(shared by GL and Vulkan)"]
    VK --> CB
    CB --> POST["FrameBuffer::post"]
  end
  GLES --> GPU["the host GPU driver"]
  VK --> GPU
  POST --> WIN["the emulator window (with a window)"]
  POST --> SHM["the screenshot shared memory"]
```

- The manager always passes `-gpu host` at start: GLES is converted to desktop OpenGL (WGL) on the host, and Vulkan calls the host's Vulkan driver directly. GuestAngle is not turned on.
- **ASTC textures**: on the Vulkan path, ASTC is converted into BC3, which the GPU can use directly. By default only color textures are converted; at boot the GPU's capability is checked first, and if it is not enough, it falls back to decoding into RGBA8. `ANDROID_EMU_VK_ASTC_BC3=0` decodes everything into RGBA8, `=1` converts everything.
- **ASG**: when the render thread has no work, it spins for 200 µs before sleeping, saving one wake-up delay (`ANDROID_EMU_ASG_AWAKE_SPIN_US`, `0` restores upstream); destroying a context no longer gets stuck on a full channel.
- **Memory types**: non-cached host-visible memory is allocated with caching (`ANDROID_EMU_VK_WC_AS_CACHED=0` turns this off); the manager hides ReBAR at start (`ANDROID_EMU_VK_HIDE_REBAR=1`).
- **Stability**: a failed WGL context switch no longer reports success; holding the lock while draining the render thread; an unrecognized Vulkan extension structure no longer makes the host exit (*Arknights: Endfield*); cleaning up the resources of a guest process that has died, and so on.
- **Memory use**: staging buffers start at 16 MB and grow on demand; thread stacks are kept but not committed.

### Screenshot shared memory

The format and the way the capture library reads it are the same as [today](../develop/graphics#shm); the writing side differs:

- After boot, the manager opens it by sending `screenrecord webrtc start` through the console, then makes SurfaceFlinger repaint once (otherwise a still picture is black in the shared memory). When the capture library cannot open the shared memory, it also sends this command itself.
- The picture is read back asynchronously from `FrameBuffer::post` into three PBOs in rotation, and goes through GpuFrameBridge (which repeats the last frame every 41 ms when there is no new one) and VideoFrameSharer into shared memory, one frame behind. The fps in the header is always written as 60.
- By default it is copied synchronously on the render thread. In the 0.47.0 regression, headless instances had 0 torn frames in 3601 captures; instances with a window still had a few (capture library 6/3601, shell 8/3601), about half of what the 0.46.0 copy thread had (library 11/5401, shell 37/3601). `ANDROID_EMU_SHM_SYNC_COPY=0` falls back to the copy thread.
- Older emulators do not have the seqlock marker; the capture library falls back to the "frame number the same before and after the copy" check.

### The host IME's channel

An emulator patch registers a goldfish pipe service, `modavd_ime`. On Windows, when a window enters "text mode", the Windows IME's composing and committed text go through this channel. The console command `ime commit <text>` also goes through it, so scripts can type text in any language this way. The frame format is the same as on the new engine.

## Network {#network}

```mermaid
flowchart LR
  subgraph guest["Guest Android"]
    APP["App"] --> RT{"Routing"}
    RT -->|"Default: the fast path"| ETH["eth0<br/>virtio-net"]
    RT -->|"When eth0 is absent"| WLAN["wlan0<br/>virtual Wi-Fi"]
  end
  ETH --> SLIRP["slirp<br/>(the user-space network inside the emulator)"]
  WLAN --> SLIRP
  SLIRP --> HOST["the host's network<br/>connected as an ordinary program"]
```

- With netsim turned off, Wi-Fi is provided by the emulator's own hostapd plus slirp, and there is no Bluetooth.
- **The fast path**: virtual Wi-Fi alone only reaches about 6 MB/s. The manager runs `mas-wifi-fastpath.sh` in the post-boot setup of every start:
  - Wi-Fi stays connected, so the network type the apps see is still Wi-Fi;
  - A policy route (priority 15000) is added so that traffic sent by this machine goes through eth0 ("mobile data", ordinary virtio-net);
  - The TCP buffers are tuned to eth0's size, and "mobile data always on" is turned on;
  - In the background the rules are refreshed every 10 seconds; when eth0 is absent the rules lapse, and traffic falls back to Wi-Fi automatically;
  - `gsm meter` is not run: it installs a 2 GB data plan and cuts the network when the plan is used up.
- **The slirp patches** (among the qemu patches):
  - Each TCP connection's buffer raised from 8 KiB to 128 KiB; before, a single connection was capped at about 30 MB/s;
  - On Windows, POLLHUP / POLLERR are no longer treated as out-of-band data; this fixes the bytes lost at the end of downloads;
  - `SO_ERROR` is used to detect non-blocking connection failures, and on failure an RST is sent back to the guest;
  - On Windows all slirp sockets are polled, not only the first 128;
  - When ICMP falls back to UDP, those sockets expire after 10 seconds and at most 64 are kept;
  - Host-side TCP keepalive (3 seconds / 1 second / 5 times), changeable with `ANDROID_EMU_SLIRP_TCP_KEEPALIVE`.

## Disks and data {#storage}

- **The data disk**: `userdata-qemu.img.qcow2` is a qcow2 overlay on the read-only `userdata-qemu.img` in the same directory.
- **The system disk**: `system.img.qcow2` and `vendor.img.qcow2` are overlays; their backings are the system images shared by all instances in the root folder, and the original images are not touched. [The execution bridge](./bridge), InstallerX and the Google Play Store are all installed in these two layers; `modavd-bridge-backings.json` records the backing images' paths, sizes and SHA-256, so a changed backing can be recognized.
- The cache partition is 66 MB. The store and KernelSU files are in `sdk\playstore\` and `sdk\kernelsu\` of the root folder.
- **Growing**: the emulator enlarges the image directly at start, and after Android has booted the manager grows the file system online with `resize2fs`. Disks created before 0.36 at 16 GB or less can only grow to about 30.4 GB.
- **Trim**: supported when `/sys/block/vdc/queue/discard_max_bytes` is greater than 0 in the guest. DISCARD in virtio-blk is turned on only for the data disk (granularity 64 KiB, at most 64 MiB at a time; set `ANDROID_EMU_USERDATA_NO_DISCARD=1` to turn it off). The Windows file layer makes the image a sparse file and punches holes when it receives a discard, so the space taken on the host shrinks along with it; on FAT32 and exFAT no holes are punched.
- **Hard kill**: the virtual disk is write-through, and with the guest's dirty page writeback at 2 seconds / 1 second, the window of data lost shrinks from at most about 34 seconds to about 5 seconds.

What each game's instance looks like in practice on the maintainer's machine:

| Game | RAM of the test instance | Disk used by the instance |
|---|---|---|
| *Onmyoji* | 6 GB | 26 GB |
| *Arknights* | 4 GB | 38 GB |
| *Arknights: Endfield* | 8 GB | 56 GB |
| *Reverse: 1999* | 6 GB | 67 GB |
| *Honkai: Star Rail* | 6 GB | 77 GB |

## Reproducing it from source {#build}

The steps below also work for versions before 0.53.0: use that version's tag, manifest and patch folders (see [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/v0.59.0/patches/BASE.md)).

The examples below use `0.53.0`. The matching source bundle is in the [0.53.0 Release](https://github.com/ModAVD/ModAVD/releases/tag/v0.53.0). Its `SOURCES.txt` explains where each source file comes from and what it is for. From 0.42.0 the build number is written as the version itself, `0.N.0` (`Pkg.BuildId=0.53.0` in `source.properties`).

The full source unpacks to about 64 GB, and one build with debug info adds about 45 GB.

### Environment

- Windows x86_64; Visual Studio 2022 Build Tools **17.14**, with the C++ desktop build tools, ATL, MFC, and the Windows 10 SDK 19041 / Windows 11 SDK 22621 installed.
- Turn on Windows Developer Mode, so that Git and repo can create symbolic links.
- Python 3.12, Git for Windows, and the [repo tool](https://gerrit.googlesource.com/git-repo/). Put Python, Git and repo on the terminal PATH.
- Use a short source root folder, and leave enough space for all the AOSP projects, the prebuilt libraries, the intermediate build files and the outputs. Below, `$src` stands for the source folder you choose, and `$modavd` for the location of the ModAVD repository.

The commands below run in PowerShell 7. On Windows, repo can be used through `repo.cmd`, which calls its Python launch script; for upstream's notes, see `external/qemu/android/docs/WINDOWS-DEV.md` in the source.

Set up your own Git commit identity. Turn off line-ending conversion and turn on symbolic links and long paths; the settings below affect only the current terminal and its child processes:

```powershell
$env:GIT_CONFIG_COUNT = '3'
$env:GIT_CONFIG_KEY_0 = 'core.autocrlf'
$env:GIT_CONFIG_VALUE_0 = 'false'
$env:GIT_CONFIG_KEY_1 = 'core.symlinks'
$env:GIT_CONFIG_VALUE_1 = 'true'
$env:GIT_CONFIG_KEY_2 = 'core.longpaths'
$env:GIT_CONFIG_VALUE_2 = 'true'
```

### Getting the exact version

First clone the ModAVD repository and check out the release tag of that version. Note the absolute location of the repository folder:

```powershell
git clone https://github.com/ModAVD/ModAVD.git
Set-Location ModAVD
git checkout v0.53.0
$modavd = (Get-Location).Path
```

The manifests are in `manifests/`, and the source bundle contains the same files:

- `manifest-0.53.0.xml` records the full target commits used at build time (there is one `manifest-<version>.xml` per version).
- `manifest-aosp-base.xml` replaces the three patch repositories with the public AOSP base; all other projects stay the same.

::: warning Do not run repo sync directly on the target manifest
The three local commits in qemu, gfxstream and Crashpad are not on the AOSP servers. Use the target manifest as the reference for the version, run `repo init` / `repo sync` with the matching public base manifest, and then replay the patches to get the target source tree.
:::

Run this in the short-path source folder you chose (first set `$src` to the absolute path of this folder):

```powershell
New-Item -ItemType Directory -Path $src
Set-Location $src
repo init -u https://android.googlesource.com/platform/manifest -b emu-main-dev --depth=1
if ($LASTEXITCODE) { throw 'repo init failed' }
Copy-Item "$modavd/manifests/manifest-aosp-base.xml" .repo/manifests/manifest-aosp-base.xml
repo init -u https://android.googlesource.com/platform/manifest -b emu-main-dev -m manifest-aosp-base.xml --depth=1
if ($LASTEXITCODE) { throw 'pinned repo init failed' }
repo sync -c --no-clone-bundle -j4
if ($LASTEXITCODE) { throw 'repo sync failed' }
```

The prebuilt tools and libraries in the manifest are also build inputs and should be synced along with the rest. Do not substitute the heads of moving branches for the pinned revisions.

### Replaying the patches

For the base, the folders, the number of patches and the license of each patch, see [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md). Apply them in file-name order with `git am --keep-cr`, which keeps the CR bytes the patches already contain:

```powershell
$series = @(
    @{ Repo = 'external/qemu'; Patches = 'qemu/0.53.0' },
    @{ Repo = 'hardware/google/gfxstream'; Patches = 'gfxstream/0.53.0' },
    @{ Repo = 'external/crashpad'; Patches = 'crashpad/module-version22' }
)
foreach ($s in $series) {
    $repo = Join-Path $src $s.Repo
    git -C $repo switch -c modavd-0.53.0
    if ($LASTEXITCODE) { throw "branch failed: $($s.Repo)" }
    $patches = @(Get-ChildItem (Join-Path "$modavd/patches" $s.Patches) -Filter '*.patch' |
        Sort-Object Name | ForEach-Object FullName)
    git -C $repo am --keep-cr @patches
    if ($LASTEXITCODE) { throw "patch replay failed: $($s.Repo)" }
}
```

The authorship of the patches has been unified. Replaying produces different commit IDs, so compare source trees rather than expecting your local commit IDs to equal the maintainer's private commits. `git -C <repo> rev-parse 'HEAD^{tree}'` should match the table below (the `tree` of each series in `patches/series.json` in the ModAVD repository records the same trees):

| Repository | Patch folder | Target tree |
| --- | --- | --- |
| external/qemu | `qemu/0.53.0` | `84626d9af25f9937b5d7cb6c623648e15f28e5e7` |
| hardware/google/gfxstream | `gfxstream/0.53.0` | `074ec6c70a22e779f5af8e76e6b7d497e2c13fc3` |
| external/crashpad | `crashpad/module-version22` | `0a3c056231f5257034514ae8d83192de388351f0` |

You can also skip the replay and fetch tag `v0.53.0` from the already-patched repositories [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu), [ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream) and [ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad); their source trees are the ones in the table above:

```powershell
$tags = @(
    @{ Repo = 'external/qemu'; Url = 'https://github.com/ModAVD/ModAVDQemu.git' },
    @{ Repo = 'hardware/google/gfxstream'; Url = 'https://github.com/ModAVD/ModAVDGfxstream.git' },
    @{ Repo = 'external/crashpad'; Url = 'https://github.com/ModAVD/ModAVDCrashpad.git' }
)
foreach ($t in $tags) {
    $repo = Join-Path $src $t.Repo
    git -C $repo fetch $t.Url v0.53.0
    if ($LASTEXITCODE) { throw "fetch failed: $($t.Repo)" }
    git -C $repo switch -c modavd-0.53.0 FETCH_HEAD
    if ($LASTEXITCODE) { throw "branch failed: $($t.Repo)" }
}
```

All other projects should stay at the revisions recorded in the target manifest.

### Build

Start from the synced source root, and use this version's prebuilt libraries and tools. The command below skips cleaning, rebuilding the prebuilt libraries and the test tasks, does a release build, and keeps the incremental build folder.

```powershell
$env:PYTHONUTF8 = '1'
$env:CMAKE_BUILD_PARALLEL_LEVEL = '12' # no more than 16; lower it according to the available memory
$env:PATH = "${env:ProgramFiles(x86)}/Microsoft Visual Studio/Installer;$env:PATH"
$out = Join-Path $src 'objs'
$dist = Join-Path $src 'dist'
Set-Location (Join-Path $src 'external/qemu')
python android/build/python/cmake.py --out $out --dist $dist `
  --task-disable clean --task-disable removeleftover --task-disable prebuilts `
  --task-disable ctest --task-disable emugentest --task-disable genentriestest `
  --task-disable coveragereport --task-disable packagesamples `
  --task-disable zipintegrationtests --task-disable integrationtest
if ($LASTEXITCODE) { throw 'build failed' }
```

The ready-to-use emulator folder is at `$out/distribution/emulator/`, and the distribution archive is at `$dist/`.

To install it as your own SDK, copy `emulator/` in full, and set `Pkg.BuildId` in its `source.properties` to the matching build number, for example `0.53.0`. What is built here is the emulator program; adb, the system images, the instances and the game data are managed separately.

This flow uses the AOSP prebuilt dependencies pinned by the manifest. If you need to modify, rebuild or relink third-party libraries such as Qt and GLib, the source bundle has the matching source, patches and build files; handle them according to `SOURCES.txt` and the project notes in `LICENSES/NOTICE.txt` of the main package.
