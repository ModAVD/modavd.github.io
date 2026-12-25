# Building from source

<a id="classic"></a>This page is about building the engine and the window program. The manager, the IME, the launcher and the other components are built on their own; see the [component repository READMEs](./overview#component-releases). For the classic engine that Android 14 uses, see [the archive](../archive/classic-engine#build).

| What | With | Free space to start with |
|---|---|---|
| [The engine](#next) (the launcher, QEMU 11, gfxstream, libslirp) | `tools/build/next/` in the ModAVD repository, Bazel | 90 GB |
| [The window program](#window) `fishtank.exe` | `tools/build/` in the ModAVD repository, CMake | 50 GB |

- To build both, have 120 GB free. For the CPU and memory, see [Areas and common requirements](./overview#hardware-by-area).
- By default the engine's build script keeps 60 GB free on the output drive and stops below that; if you are short of space, lower it with `-MinFreeGB`.
- Use source and patches of the same version. For how the package version number goes up, see [RELEASING.en.md](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.en.md).

## The engine {#next}

Use a separate `emu-main-next` source tree. One command checks the tree, replays the patches in `patches/engine/`, builds with Bazel, runs the upstream unit tests and packages the result:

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

What to install (Visual Studio 2022 Build Tools with MSVC 14.44, ATL and the DIA SDK, Windows SDK 10.0.26100, the deployment tools from the Windows ADK, the Bazel that `.bazelversion` names, PowerShell 7.2 or later, and Git that can create symbolic links), every parameter, why `-OutputRoot` must be short and how the script stops when the disk runs low are all in [tools/build/next/README.en.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/next/README.en.md). If the ADK is not in its default location, add `-Dism` to the command above.

## The window program {#window}

- The source is checked out with the slim manifest [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml), which holds only the projects the window needs. The manifest names the exact commits of the window's source.
- The checkout takes about 33 GB of source plus about 9 GB of Git data; `tools/build/window-sparse.ps1` then removes the files for other platforms, which leaves about 7 GB of source.
- Only the `fishtank` target is built. The installed folder holds `fishtank.exe` and the DLLs it needs.

The full commands for checking out, configuring, building and trying it in a test SDK, and the tools to install, are in [tools/build/README.en.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/README.en.md).
