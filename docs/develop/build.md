# 从源码构建

0.54 起要编的东西分三块：

| 要编的 | 用什么 | 要多少硬盘 |
|---|---|---|
| [新引擎](#next)（QEMU 11、Android 17） | ModAVD 仓库的 `tools/build/next/`（`build-next.ps1`，Bazel） | 源码约 11.6 GiB，编译缓存约 15 GiB；每多开一个构建目录再加约 6.5 GiB |
| [窗口程序](#window) `fishtank.exe` | 开发用精简源码单目标构建；发版另走 `-WindowOnly` | 实测 Git pack 8.38 GiB，稀疏后源码 7.17 GiB，冷编 `objs` 3.93 GiB；发版另复制约 1.1 GiB 的底子 SDK |
| [经典引擎](#classic)（Android 14） | 固定用 0.53.0 编好的那份，不再重编；要复现的话照下面回放补丁 | 全量源码展开约 64 GB，编一次带调试信息约 45 GB |

以上是不同构建的空间参考，不是总峰值；窗口一栏的 Git pack 字节和稀疏前空间见下。新引擎的构建脚本要求输出盘留着一份余量（`-MinFreeGB`，默认 60 GiB）：开编前和编译、测试过程中都查，低于就停（出包那一步不再查）。所以开编时还要给这次新增的缓存、临时文件和成品留出空间：源码和输出在同一个盘、从零开始时，参考值是约 90 GiB 空闲；两样都编，按 120 GB 空闲准备。这些是参考值，不是占用上限。空间确实紧的可以把 `-MinFreeGB` 调低。硬件表见[分区一览和通用要求](./overview#各分区要的硬件)。

新引擎比经典引擎小得多：它没有界面要编（经典引擎要编三个平台的 Qt 界面），依赖合成一个预编译包，Bazel 也不在本地堆调试符号。

版本号：重编新引擎加中间那位；只换窗口程序、管理器、组件加最后一位（[ModAVD#667](https://github.com/ModAVD/ModAVD/pull/667)）。不同版本的源码和二进制不要混用。

## 新引擎 {#next}

用单独的 `emu-main-next` 源码树，一条命令检查源码树、回放 `patches/next/` 的补丁、用 Bazel 编、跑上游单测、出包：

```powershell
$modavd = '<ModAVD 仓库的位置>'
$next = "$modavd/tools/build/next"
New-Item -ItemType Directory -Path $nextsrc; Set-Location $nextsrc   # $nextsrc：自己选的、全新的短路径目录
# 在全新的空目录里检出，并放上本地清单（上游缺的四个链接和两处版本）
repo init -u https://android.googlesource.com/platform/manifest -b emu-main-next --platform=windows
New-Item -ItemType Directory -Path .repo/local_manifests -Force | Out-Null
Copy-Item "$next/emu-main-next.xml" .repo/local_manifests/
repo sync -c -j4
& "$next/check-layout.ps1" -SourceRoot $PWD.Path
& "$next/build-next.ps1" -SourceRoot $PWD.Path -Bazel <bazel.exe> -OutputRoot <短路径，如 D:\out> -Jobs 12
```

成品是 `<OutputRoot>\dist\sdk-repo-windows-emulator-developer.zip`，旁边的 `build-next-manifest.json` 记着基准提交、补丁树和每个文件的哈希。

要装的东西（Visual Studio 2022 Build Tools 的 MSVC 14.44、ATL 和 DIA SDK，Windows SDK 10.0.26100，`.bazelversion` 指定的 Bazel，PowerShell 7.2 以上，能创建符号链接的 Git）、每个参数、`-OutputRoot` 为什么要短、磁盘不够时脚本怎么停，都在 [tools/build/next/README.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/next/README.md)，这里不再抄一遍。

## 窗口程序 {#window}

新引擎的窗口程序 `fishtank.exe` 还是从经典源码树编，但只要其中一小部分：

- 精简清单 [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml)，加稀疏检出脚本 `tools/build/window-sparse.ps1`（Qt、common、clang 只留 Windows 要的部分）；
- `tools/build/build-sdk.ps1 -WindowOnly -Version <版本>`：只编 `fishtank` 一个目标，把底子 SDK `sdk-0.53.0` 复制成 `sdk-0.53.0-w<版本>`，换上新的 `fishtank.exe`。新 exe 导入的每个非系统 DLL 都要和底子里的是同一份代码，对不上就停。

**一次从零编译的实测（2026-12-18）**：Windows x64 Release，全新检出公开清单的 53 个项目，不用旧 SDK、旧 `objs` 或全局 Qt。同步用 4 个 worker，构建用 4 个 jobs；Visual Studio 2022 Build Tools 17.14.37710、Python 3.12，CMake 4.1.2 和 Ninja 取自源码树。

| 阶段 | 只编窗口的实测 |
| --- | ---: |
| 新检出保留的 Git 对象包 | 8.38 GiB |
| 源码工作树（不含 `.repo`、`objs`） | 稀疏前 32.88 GiB，稀疏后 7.17 GiB |
| 单独 CMake 配置 | 44.30 秒 |
| 冷编 Fishtank 并安装组件 | 22 分 13.48 秒 |
| 只改一个 C++ 编译单元的单行注释后热编、重链并安装 | 11.16 秒 |
| 冷编 `objs`（含下行的安装目录） | 3.93 GiB |
| Fishtank 安装目录 | 170 个文件，共 335.51 MiB |

8.38 GiB 是保留下来的 Git pack，不是网卡流量；不含协议/TLS 开销及未计入的散对象。实测 `.repo` 为 8.51 GiB，已经包含这些 pack，不能再加一遍。稀疏是同步之后做，新检出会先占用稀疏前的空间；上表不是总磁盘峰值或耗时保证。

安装目录包含 `fishtank.exe` 直接导入的全部 20 个非系统 DLL。这只证明公开精简树能编成窗口组件，并作了静态导入检查；没有启动窗口或模拟器、核实动态加载或 Windows 兼容性，也没有与旧 SDK 比对。冷／热其余 169 个文件相同，EXE 即使规范化时间戳和校验字段也不同；不据此声称字节可重现。没有验证另一个独立构建系统或发版的 `-WindowOnly` 产物。

先确认 [Git ≥ 2.31](https://git-scm.com/docs/git-config/2.31.0#Documentation/git-config.txt-GITCONFIGCOUNT) 和 [PowerShell ≥ 7.2](https://learn.microsoft.com/en-us/powershell/scripting/whats-new/what-s-new-in-powershell-72)：`git --version` 和 `$PSVersionTable.PSVersion` 可查看。脚本也会在开始下载前检查两者。前者提供 `GIT_CONFIG_COUNT`，后者内置带 `ResolveLinkTarget()` 的 .NET 6。

在已经允许普通进程创建 NTFS 符号链接的 Windows 开发人员模式环境下，从包含 `ModAVD` 克隆的上一级短路径目录执行。Git 在 `core.symlinks=false` 时会把 `clang-cl.exe` 等别名写成文本，配置会失败；以下设置只作用于子 PowerShell 和它启动的 Git 进程。首次使用 `$mode = 'new'`，这会新建 `window-src`。若刚才在用同一清单的 `window-src` 里因 `repohooks` 的旧 `emu-main-dev` 提示同步失败，把 `$mode` 改成 `'resume'` 后在同一上级目录重跑；不重新初始化、不删源码。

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

只从官方项目取 [清单的 repohooks 锁定提交](https://android.googlesource.com/platform/tools/repohooks/+/ee593394dd36395f0f9433b738abf1859e92193d)，不是取分支最新提交。随后重新同步并核对 53 个工作区的 HEAD（逐项比清单 SHA，三个组织项目比本次同步取到的 `release/0.53` 引用），包含 Windows 专用的五项。全部匹配才会稀疏检出；别的项目同步失败不要跳过。

按 `window.xml` 新拉的精简检出只给开发者配置、编译并安装 Fishtank 组件，不运行发版脚本。工具安装、配置和 `fishtank.py build` 的步骤，以及遇到清单锁定提交的同步问题时如何检查，见 [tools/build/README.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/README.md)。发版另在保留 `mas/*` 历史的维护者源码树上走 `-WindowOnly`。

## 复现 0.53.0 及以前的经典引擎 {#classic}

经典引擎（Android 14）0.54 起固定用 0.53.0 编好的那份，以后每版沿用，不再重编。下面是从源码复现它的做法，也适用于 0.53.0 以前的版本：换成对应的 tag、清单和补丁目录（见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)）。

下面以 `0.53.0` 为例。对应源码总包在 [0.53.0 Release](https://github.com/ModAVD/ModAVD/releases/tag/v0.53.0)，其中 `SOURCES.txt` 说明每个源码文件的来源和用途。从 0.42.0 起构建号就写成版本号 `0.N.0`（`source.properties` 里是 `Pkg.BuildId=0.53.0`）。

全量源码展开约 64 GB，编一次带调试信息约 45 GB。

### 环境

- Windows x86_64；Visual Studio 2022 生成工具 **17.14**，安装 C++ 桌面生成工具、ATL、MFC、Windows 10 SDK 19041 / Windows 11 SDK 22621。
- 开启 Windows 开发人员模式，以便 Git 和 repo 创建符号链接。
- Python 3.12、Git for Windows、[repo 工具](https://gerrit.googlesource.com/git-repo/)。把 Python、Git、repo 放到终端 PATH 中。
- 使用较短的源码根目录，保留足够空间给全部 AOSP 项目、预编译库、构建中间文件和产物。下面用 `$src` 表示自行选择的源码目录，用 `$modavd` 表示 ModAVD 仓库的位置。

下面的命令在 PowerShell 7 中运行。repo 在 Windows 上可通过调用其 Python 启动脚本的 `repo.cmd` 使用；上游说明见源码的 `external/qemu/android/docs/WINDOWS-DEV.md`。

准备好自己的 Git 提交身份。关闭换行转换、开启符号链接和长路径；以下设置只影响当前终端及其子进程：

```powershell
$env:GIT_CONFIG_COUNT = '3'
$env:GIT_CONFIG_KEY_0 = 'core.autocrlf'
$env:GIT_CONFIG_VALUE_0 = 'false'
$env:GIT_CONFIG_KEY_1 = 'core.symlinks'
$env:GIT_CONFIG_VALUE_1 = 'true'
$env:GIT_CONFIG_KEY_2 = 'core.longpaths'
$env:GIT_CONFIG_VALUE_2 = 'true'
```

### 获取确切版本

先克隆 ModAVD 仓库并检出该版本的 Release 标签。记下仓库目录的绝对位置：

```powershell
git clone https://github.com/ModAVD/ModAVD.git
Set-Location ModAVD
git checkout v0.53.0
$modavd = (Get-Location).Path
```

清单在 `manifests/`，源码总包中也有相同文件：

- `manifest-0.53.0.xml` 记录编译时的完整目标提交（每个版本一份 `manifest-<版本>.xml`）。
- `manifest-aosp-base.xml` 把三个补丁仓库换成 AOSP 公开基准，其余项目保持相同。

::: warning 不能直接对目标清单做 repo sync
其中 qemu、gfxstream、Crashpad 的三个本地提交不在 AOSP 服务器上。应以目标清单为版本依据，用配套的公开基准清单完成 `repo init` / `repo sync`，再回放补丁得到目标源码树。
:::

在自己选择的短路径源码目录中运行（先将 `$src` 设为这个目录的绝对路径）：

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

清单中的预编译工具和库也是构建输入，应一并同步。不要用移动中的分支头替代固定 revision。

### 回放补丁

基准、目录、补丁数和各补丁许可证见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)。按文件名排序，使用 `git am --keep-cr`，保留补丁中本来就有的 CR 字节：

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

补丁的作者已统一。回放会产生不同的提交编号，应比较源码树，而不是要求本地提交编号等于维护者的私有提交。`git -C <仓库> rev-parse 'HEAD^{tree}'` 应与下表相同（ModAVD 仓库 `patches/series.json` 里每个系列的 `tree` 也记着这些树）：

| 仓库 | 补丁目录 | 目标树 |
| --- | --- | --- |
| external/qemu | `qemu/0.53.0` | `84626d9af25f9937b5d7cb6c623648e15f28e5e7` |
| hardware/google/gfxstream | `gfxstream/0.53.0` | `074ec6c70a22e779f5af8e76e6b7d497e2c13fc3` |
| external/crashpad | `crashpad/module-version22` | `0a3c056231f5257034514ae8d83192de388351f0` |

也可以不回放，直接取打好补丁的仓库 [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu)、[ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream)、[ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad) 的 tag `v0.53.0`，源码树就是上表这几个：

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

其余项目仍应处于目标清单记录的 revision。

### 构建

从同步好的源码根目录开始，使用本版本的预编译库和工具。下面跳过清理、重编预编译库及测试任务，进行 release 构建，并保留增量构建目录。

```powershell
$env:PYTHONUTF8 = '1'
$env:CMAKE_BUILD_PARALLEL_LEVEL = '12' # 不超过 16；按可用内存调低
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

可直接使用的模拟器目录位于 `$out/distribution/emulator/`，发行归档位于 `$dist/`。

安装成自己的 SDK 时，完整复制 `emulator/`，并将其中 `source.properties` 的 `Pkg.BuildId` 设为相应构建号，例如 `0.53.0`。这里构建的是模拟器程序；adb、系统镜像、实例和游戏数据分别管理。

这套流程使用 manifest 固定的 AOSP 预编译依赖。需要修改、重编或重新链接 Qt、GLib 等第三方库时，源码总包中有对应源码、补丁和构建文件，按 `SOURCES.txt` 以及主包 `LICENSES/NOTICE.txt` 的项目说明处理。
