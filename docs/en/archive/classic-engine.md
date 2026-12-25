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

The table is an earlier breakdown by topic; at 0.53.0 qemu has 194. gfxstream has 117, mostly Vulkan / GLES compatibility and hardening, ASTC to BC3, memory use and frame readback; see [Graphics and screenshots](../develop/graphics). crashpad has just 1: it fixes the function that reads module versions on Windows, so that crashpad does not die first and leave no dump when the emulator crashes.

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

## Reproducing it from source {#build}

The steps below also work for versions before 0.53.0: use that version's tag, manifest and patch folders (see [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)).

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
