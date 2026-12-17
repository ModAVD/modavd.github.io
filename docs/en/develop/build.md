# Building from source

From 0.54 there are three things to build:

| What | With | Disk |
|---|---|---|
| The [new engine](#next) (QEMU 11, Android 17) | `tools/build/next/` in the ModAVD repository (`build-next.ps1`, Bazel) | about 11.6 GiB of source and about 15 GiB of build cache; each extra build directory adds about 6.5 GiB |
| The [window program](#window) `fishtank.exe` | A slim single-target development build; releases use the separate `-WindowOnly` path | measured: 8.38 GiB of Git packs, 7.17 GiB of source after sparse checkout, and 3.93 GiB of cold `objs`; releases also copy the roughly 1.1 GiB base SDK |
| The [classic engine](#classic) (Android 14) | Fixed at the 0.53.0 build, no longer rebuilt; to reproduce it, replay the patches below | the full source unpacks to about 64 GB, and one build with debug info adds about 45 GB |

These figures describe different builds, not their peak disk use. The window section below distinguishes Git pack data from the pre-sparse working tree. The new engine's build script keeps headroom on the output disk (`-MinFreeGB`, default 60 GiB): it checks before starting and while building and testing, and stops below it (the packaging step does not check again). So when you start, also leave room for this run's new cache, temporary files and package: with source and output on the same disk and starting from nothing, about 90 GiB free is a reference figure; to build both, plan for 120 GB free. These are reference figures, not caps on use. Lower `-MinFreeGB` if space is really tight. For the hardware table see [Areas and common requirements](./overview#hardware-by-area).

The new engine is much smaller than the classic one: it has no interface to build (the classic engine builds the Qt interface for three platforms), its dependencies come as one prebuilt package, and Bazel does not pile debug symbols up locally.

Version numbers: rebuilding the new engine moves the middle digit; changing only the window program, the manager or components moves the last one ([ModAVD#667](https://github.com/ModAVD/ModAVD/pull/667)). Do not mix source and binaries from different versions.

## The new engine {#next}

Use a separate `emu-main-next` source tree. One command checks the tree, replays the patches in `patches/next/`, builds with Bazel, runs the upstream unit tests and packages the result:

```powershell
$modavd = '<location of the ModAVD repository>'
$next = "$modavd/tools/build/next"
New-Item -ItemType Directory -Path $nextsrc; Set-Location $nextsrc   # $nextsrc: a brand-new short folder of your choice
# check out in a brand-new empty folder and add the local manifest (the four links and two versions upstream lacks)
repo init -u https://android.googlesource.com/platform/manifest -b emu-main-next --platform=windows
New-Item -ItemType Directory -Path .repo/local_manifests -Force | Out-Null
Copy-Item "$next/emu-main-next.xml" .repo/local_manifests/
repo sync -c -j4
& "$next/check-layout.ps1" -SourceRoot $PWD.Path
& "$next/build-next.ps1" -SourceRoot $PWD.Path -Bazel <bazel.exe> -OutputRoot <a short path, such as D:\out> -Jobs 12
```

The result is `<OutputRoot>\dist\sdk-repo-windows-emulator-developer.zip`; the `build-next-manifest.json` next to it records the base commits, the patch trees and the hash of every file.

What to install (Visual Studio 2022 Build Tools with MSVC 14.44, ATL and the DIA SDK, Windows SDK 10.0.26100, the Bazel that `.bazelversion` names, PowerShell 7.2 or later, and Git that can create symbolic links), every parameter, why `-OutputRoot` must be short and how the script stops when the disk runs low are all in [tools/build/next/README.en.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/next/README.en.md); they are not copied here.

## The window program {#window}

The new engine's window program `fishtank.exe` is still built from the classic source tree, but only a small part of it:

- the slim manifest [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml), plus the sparse-checkout script `tools/build/window-sparse.ps1` (Qt, common and clang keep only what Windows needs);
- `tools/build/build-sdk.ps1 -WindowOnly -Version <version>`: builds only the `fishtank` target, copies the base SDK `sdk-0.53.0` to `sdk-0.53.0-w<version>` and puts the new `fishtank.exe` in. Every non-system DLL the new exe imports must be the same code as the base's, or the build stops.

**One clean build on 2026-12-18**: Windows x64 Release, 53 projects from the public manifest, no old SDK or `objs` and no system-wide Qt. The checkout used four workers and the build used four jobs. The host had Visual Studio 2022 Build Tools 17.14.37710 and Python 3.12; CMake 4.1.2 and Ninja came from the source tree.

| Stage | Window-only measurement |
| --- | ---: |
| Git packs retained from the fresh checkout | 8.38 GiB |
| Source working tree (excluding `.repo` and `objs`) | 32.88 GiB before sparse checkout; 7.17 GiB after |
| CMake configure, measured separately | 44.30 seconds |
| Cold Fishtank build and component install | 22 min 13.48 seconds |
| Warm build after changing one comment in one C++ translation unit, then relink and install | 11.16 seconds |
| Cold `objs` (includes the install directory below) | 3.93 GiB |
| Fishtank install directory | 170 files, 335.51 MiB total |

The 8.38 GiB is retained Git pack data, not network interface traffic; protocol/TLS overhead and loose objects that were not counted are excluded. The measured 8.51 GiB in `.repo` already includes the packs. A fresh checkout takes up the pre-sparse space before it is trimmed. These figures are not a peak disk requirement or a timing guarantee.

All 20 of the EXE’s direct non-system DLL imports were present in the install directory. This shows the public slim tree builds the window component and passes that static import check; the window and emulator were not run, and dynamic loading, Windows compatibility and equivalence to the old SDK were not verified. The other 169 files matched between cold and warm builds; the EXEs differed even after normalizing timestamp and checksum fields. This is not a bit-for-bit reproducibility result. It does not validate a separate build system or a release artifact produced by `-WindowOnly`.

Before downloading, check for [Git ≥ 2.31](https://git-scm.com/docs/git-config/2.31.0#Documentation/git-config.txt-GITCONFIGCOUNT) and [PowerShell ≥ 7.2](https://learn.microsoft.com/en-us/powershell/scripting/whats-new/what-s-new-in-powershell-72) with `git --version` and `$PSVersionTable.PSVersion`. The script also checks both versions before any download. Git supplies `GIT_CONFIG_COUNT`; PowerShell supplies the .NET runtime with `ResolveLinkTarget()`.

Use a Windows Developer Mode environment where the current user can already create native NTFS symlinks. Run from a short parent directory containing the `ModAVD` clone. With `core.symlinks=false`, Git writes aliases such as `clang-cl.exe` as text and configuration fails. The override below applies only to the child PowerShell and its Git processes. On the first run, leave `$mode = 'new'` to create `window-src`. If sync failed in that same `window-src` checkout because of the stale `emu-main-dev` hint for `repohooks`, change `$mode` to `'resume'` and rerun from the same parent. Do not initialize again or delete the source.

```powershell
$mode = 'new'
$modavd = (Resolve-Path -LiteralPath '.\ModAVD' -ErrorAction Stop).Path
$src = Join-Path $PWD.Path 'window-src'

pwsh -NoProfile -Command {
    param([string]$src, [string]$modavd, [ValidateSet('new','resume')][string]$mode)
    $ErrorActionPreference = 'Stop'
    if ($PSVersionTable.PSVersion -lt [version]'7.2') {
        throw 'PowerShell 7.2 or newer is required'
    }
    $gitOutput = git --version
    $gitVersion = [regex]::Match([string]$gitOutput, '^git version (\d+\.\d+(?:\.\d+)?)')
    if ($LASTEXITCODE -ne 0 -or -not $gitVersion.Success -or
        [version]$gitVersion.Groups[1].Value -lt [version]'2.31') {
        throw 'Git 2.31 or newer is required'
    }

    $n = [int]$env:GIT_CONFIG_COUNT
    Set-Item "Env:GIT_CONFIG_KEY_$n" 'core.symlinks'
    Set-Item "Env:GIT_CONFIG_VALUE_$n" 'true'
    $env:GIT_CONFIG_COUNT = ($n + 1).ToString()

    if ($mode -eq 'new') { New-Item -ItemType Directory -Path $src | Out-Null }
    Set-Location -LiteralPath $src
    if ($mode -eq 'new') {
        repo init -u https://github.com/ModAVD/ModAVD -b main -m manifests/window.xml --depth=1
        if ($LASTEXITCODE -ne 0) { throw 'repo init failed' }
    }
    if (-not (Test-Path -LiteralPath '.repo/manifest.xml' -PathType Leaf)) {
        throw 'Resume requires the same initialized window checkout'
    }

    [xml]$manifest = Get-Content -LiteralPath '.repo/manifests/manifests/window.xml' -Raw
    $projects = @($manifest.SelectNodes('/manifest/project'))
    $pin = 'ee593394dd36395f0f9433b738abf1859e92193d'
    $hooks = @($projects | Where-Object { $_.GetAttribute('name') -eq 'platform/tools/repohooks' })
    if ($projects.Count -ne 53 -or $hooks.Count -ne 1 -or $hooks[0].GetAttribute('revision') -ne $pin) {
        throw 'The window manifest no longer matches this recovery procedure'
    }
    $store = Join-Path $src '.repo/project-objects/platform/tools/repohooks.git'
    if (-not (Test-Path -LiteralPath $store)) {
        git init --bare $store
        if ($LASTEXITCODE -ne 0) { throw 'repohooks object-store initialization failed' }
    }
    $have = git --git-dir $store rev-parse --verify --quiet "$pin^{commit}"
    if ($LASTEXITCODE -ne 0 -or $have -ne $pin) {
        git --git-dir $store fetch --depth=1 --no-tags https://android.googlesource.com/platform/tools/repohooks $pin
        if ($LASTEXITCODE -ne 0) { throw 'Pinned repohooks fetch failed' }
        $fetched = git --git-dir $store rev-parse --verify 'FETCH_HEAD^{commit}'
        if ($LASTEXITCODE -ne 0 -or $fetched -ne $pin) { throw 'Unexpected repohooks commit' }
    }

    repo sync -c -j4 --no-tags --no-clone-bundle
    if ($LASTEXITCODE -ne 0) { throw 'repo sync failed; keep the directory and inspect the failing project' }
    foreach ($p in $projects) {
        $path = $p.GetAttribute('path')
        if (-not $path) { $path = $p.GetAttribute('name') }
        if (-not (Test-Path -LiteralPath (Join-Path $path '.git'))) { throw "Missing checkout: $path" }
        $rev = $p.GetAttribute('revision')
        if ($rev -match '^[0-9a-f]{40}$') {
            $expected = $rev
        } elseif ($p.GetAttribute('remote') -eq 'modavd' -and $rev -eq 'release/0.53') {
            $expected = git -C $path rev-parse --verify "refs/remotes/modavd/$rev^{commit}"
            if ($LASTEXITCODE -ne 0) { throw "Missing fetched release ref: $path" }
        } else {
            throw "Unexpected manifest revision: $path"
        }
        $head = git -C $path rev-parse --verify HEAD
        if ($LASTEXITCODE -ne 0 -or $head -ne $expected) { throw "HEAD mismatch: $path" }
    }
    Write-Host "Verified $($projects.Count) project HEADs"
    & "$modavd/tools/build/window-sparse.ps1" -Root $src

    $clang = (Get-Content 'external/qemu/android/build/toolchains.json' -Raw | ConvertFrom-Json).clang
    $bin = (Resolve-Path -LiteralPath "prebuilts/clang/host/windows-x86/$clang/bin").Path
    foreach ($exe in 'clang-cl.exe', 'lld-link.exe', 'llvm-lib.exe') {
        $link = Get-Item -LiteralPath (Join-Path $bin $exe) -Force
        if ($link.LinkType -ne 'SymbolicLink' -or -not $link.ResolveLinkTarget($true).Exists) {
            throw "$exe is not a native symlink to an existing tool"
        }
    }
} -args @($src, $modavd, $mode)
if ($LASTEXITCODE -ne 0) { throw 'Window checkout failed; stop before configuring' }
```

This fetches only the [manifest-pinned repohooks commit](https://android.googlesource.com/platform/tools/repohooks/+/ee593394dd36395f0f9433b738abf1859e92193d) from the official project, not the tip of a branch. It then syncs again and checks all 53 checkout HEADs, including the five Windows-only projects: pinned SHAs against the manifest and the three organization projects against the `release/0.53` refs fetched for this sync. Sparse checkout only runs after all match. Stop if another project fails to sync.

A fresh `window.xml` checkout is for configuring, building and installing the Fishtank component without running the release script. See [tools/build/README.en.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/README.en.md) for what to install, how to configure and run `fishtank.py build`, and what to check if sync cannot find a pinned commit. Releases run `-WindowOnly` separately in the maintainer's tree that retains the `mas/*` history.

## Reproducing the classic engine of 0.53.0 and earlier {#classic}

From 0.54 the classic engine (Android 14) is fixed at the 0.53.0 build and every release reuses it; it is not rebuilt. Below is how to reproduce it from source. It also works for versions before 0.53.0: use that version's tag, manifest and patch folders (see [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)).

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
