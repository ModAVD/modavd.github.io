# Building from source

<a id="classic"></a>There are two things to build. The classic engine (Android 14) stays at the 0.53.0 build; to reproduce it, see [the archive](../archive/classic-engine#build).

| What | With | Disk |
|---|---|---|
| The [new engine](#next) (QEMU 11, Android 17) | `tools/build/next/` in the ModAVD repository (`build-next.ps1`, Bazel) | about 11.6 GiB of source and about 15 GiB of build cache; each extra build directory adds about 6.5 GiB |
| The [window program](#window) `fishtank.exe` | A slim single-target development build; releases use the separate `-WindowOnly` path | measured: 8.38 GiB of Git packs, 7.17 GiB of source after sparse checkout, and 3.93 GiB of cold `objs`; releases also copy the roughly 1.1 GiB base SDK |

These figures describe different builds, not their peak disk use. The window section below distinguishes Git pack data from the pre-sparse working tree. The new engine's build script keeps headroom on the output disk (`-MinFreeGB`, default 60 GiB): it checks before starting and while building and testing, and stops below it (the packaging step does not check again). So when you start, also leave room for this run's new cache, temporary files and package: with source and output on the same disk and starting from nothing, about 90 GiB free is a reference figure; to build both, plan for 120 GB free. These are reference figures, not caps on use. Lower `-MinFreeGB` if space is really tight. For the hardware table see [Areas and common requirements](./overview#hardware-by-area).

Full-package version numbers: rebuilding the new engine moves the middle digit; changing only the window program, the manager or components moves the last one ([ModAVD#667](https://github.com/ModAVD/ModAVD/pull/667)). Do not mix source and binaries from different versions.

These instructions build the emulator and window, not the independently released components. For local builds of the manager, IME, launcher, capture library, KernelSU modules, or bridge and boot prefetch, use the [component repository READMEs](./overview#component-releases). Full-package assembly consumes their published artifacts.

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

Use a Windows Developer Mode environment where the current user can already create native NTFS symlinks. Run from a short parent directory containing the `ModAVD` clone. With `core.symlinks=false`, Git writes aliases such as `clang-cl.exe` as text and configuration fails. The override below applies only to the child PowerShell and its Git processes. On the first run, leave `$mode = 'new'` to create `window-src`. If the same `window-src` was initialized but did not finish syncing, set `$mode` to `'resume'` and rerun from the same parent. The script skips initialization and `repo sync` refreshes the selected manifest and continues without deleting the source. Use the corrected `window.xml` from ModAVD `main`: the official `main` is only a branch hint, and `repohooks` stays pinned to [the same commit](https://android.googlesource.com/platform/tools/repohooks/+/ee593394dd36395f0f9433b738abf1859e92193d).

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

    repo sync -c -j4 --no-tags --no-clone-bundle
    if ($LASTEXITCODE -ne 0) { throw 'repo sync failed; keep the directory and inspect the failing project' }

    [xml]$manifest = Get-Content -LiteralPath '.repo/manifests/manifests/window.xml' -Raw
    $projects = @($manifest.SelectNodes('/manifest/project'))
    if ($projects.Count -ne 53) { throw 'Unexpected project count in the window manifest' }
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

After sync, the script checks all 53 checkout HEADs, including the five Windows-only projects: pinned SHAs against the manifest and the three organization projects against the `release/0.53` refs fetched for this sync. Sparse checkout only runs after all match. Stop if another project fails to sync.

A fresh `window.xml` checkout is for configuring, building and installing the Fishtank component without running the release script. See [tools/build/README.en.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/README.en.md) for what to install and how to configure and run `fishtank.py build`. Releases run `-WindowOnly` separately in the maintainer's tree that retains the `mas/*` history.
