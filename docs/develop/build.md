# 从源码构建

<a id="classic"></a>要编的东西有两块。经典引擎（Android 14）固定用 0.53.0 编好的那份，要复现见[归档](../archive/classic-engine#build)。

| 要编的 | 用什么 | 要多少硬盘 |
|---|---|---|
| [新引擎](#next)（QEMU 11、Android 17） | ModAVD 仓库的 `tools/build/next/`（`build-next.ps1`，Bazel） | 源码约 11.6 GiB，编译缓存约 15 GiB；每多开一个构建目录再加约 6.5 GiB |
| [窗口程序](#window) `fishtank.exe` | 开发用精简源码单目标构建；发版另走 `-WindowOnly` | 实测 Git pack 8.38 GiB，稀疏后源码 7.17 GiB，冷编 `objs` 3.93 GiB；发版另复制约 1.1 GiB 的底子 SDK |

以上是不同构建的空间参考，不是总峰值；窗口一栏的 Git pack 字节和稀疏前空间见下。新引擎的构建脚本要求输出盘留着一份余量（`-MinFreeGB`，默认 60 GiB）：开编前和编译、测试过程中都查，低于就停（出包那一步不再查）。所以开编时还要给这次新增的缓存、临时文件和成品留出空间：源码和输出在同一个盘、从零开始时，参考值是约 90 GiB 空闲；两样都编，按 120 GB 空闲准备。这些是参考值，不是占用上限。空间确实紧的可以把 `-MinFreeGB` 调低。硬件表见[分区一览和通用要求](./overview#各分区要的硬件)。

整包版本号：重编新引擎加中间那位；只换窗口程序、管理器、组件加最后一位（[ModAVD#667](https://github.com/ModAVD/ModAVD/pull/667)）。不同版本的源码和二进制不要混用。

这里讲模拟器本体和窗口的构建，不编独立发布的组件。管理器、输入法、桌面、截图库、KernelSU 模块、执行桥和启动预读的本地构建，分别见[组件仓库的 README](./overview#component-releases)；整包组装使用它们已发布的附件。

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

在已经允许普通进程创建 NTFS 符号链接的 Windows 开发人员模式环境下，从包含 `ModAVD` 克隆的上一级短路径目录执行。Git 在 `core.symlinks=false` 时会把 `clang-cl.exe` 等别名写成文本，配置会失败；以下设置只作用于子 PowerShell 和它启动的 Git 进程。首次使用 `$mode = 'new'`，这会新建 `window-src`。如果同一 `window-src` 已初始化但同步没跑完，把 `$mode` 改成 `'resume'` 后从同一上级目录重跑。脚本跳过初始化，`repo sync` 更新所跟随的清单并继续同步；不删源码。这里需要 ModAVD `main` 中修正后的 `window.xml`，其中官方 `main` 只是提示，`repohooks` 仍锁定到[原提交](https://android.googlesource.com/platform/tools/repohooks/+/ee593394dd36395f0f9433b738abf1859e92193d)。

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

同步完成后核对 53 个工作区的 HEAD（逐项比清单 SHA，三个组织项目比本次同步取到的 `release/0.53` 引用），包含 Windows 专用的五项。全部匹配才会稀疏检出；别的项目同步失败不要跳过。

按 `window.xml` 新拉的精简检出只给开发者配置、编译并安装 Fishtank 组件，不运行发版脚本。工具安装、配置和 `fishtank.py build` 的步骤见 [tools/build/README.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/README.md)。发版另在保留 `mas/*` 历史的维护者源码树上走 `-WindowOnly`。
