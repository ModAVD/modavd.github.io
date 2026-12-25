# 经典引擎（安卓 14）

经典引擎基于 AOSP Android Emulator 37.2.10，安卓 14 实例用它。它固定在 0.53.0，不再重编，也不收补丁。安卓 17 用的新引擎见[整体架构](../develop/architecture)。

`sdk\emulator\emulator.exe` 拉起 `qemu-system-x86_64.exe`（无头时是 `-headless` 版），窗口和虚拟机在同一个进程里。

## 补丁 {#patches}

| 主题 | qemu（约 160 条时） | 例子 |
|---|---:|---|
| 界面：精简标题栏、安全关机、旋转、图标 | 49 | Windows 注销时先让安卓关机 |
| 磁盘：数据盘、块层、Windows 文件层 | 17 | 虚拟盘直写、discard 和打洞回收 |
| 内存和资源 | 16 | 内存气球的空闲页回报、协程栈按需提交 |
| WHPX 和计时 | 15 | 停机时暂停分区时钟、不变 TSC、vCPU 上限 |
| 图形开关、媒体解码、ASG | 13 | 打开 ASTC 模拟 |
| 截图共享内存 | 11 | seqlock、同步拷贝 |
| 不往外发、崩溃处理 | 10 | 不上传崩溃和统计、不查更新、卡死只记录 |
| 网络：slirp、Windows 主循环 | 7 | TCP 缓冲 128 KiB |
| 日志、输入法和按键、构建、其他 | 16 | `modavd_ime` 通道、执行桥实例以可写系统开机 |

上表是早先按主题粗分的统计，到 0.53.0 qemu 是 194 条。gfxstream 是 117 条，主要是 Vulkan / GLES 兼容和加固、ASTC 转 BC3、内存占用、画面读回，见[画面和截图](../develop/graphics)。crashpad 只有 1 条：修好 Windows 上读模块版本的函数，免得模拟器崩溃时 crashpad 自己先死、不留转储。

打包时还拿掉了一批用不到的文件（驱动、ARM 版 qemu 等），清单在 ModAVD 仓库的 `tools/pubrel/config/sdk-inventory.csv`。

## qemu 进程里的线程 {#threads}

- 每个虚拟 CPU 一个线程，跑在 WHPX 上；
- QEMU 主循环（网络的 slirp 在这里）；
- 块 I/O 线程池；
- gfxstream 的渲染线程（每个客体渲染上下文一个）、读回线程、post 线程；
- 带窗口时还有 Qt 界面。

## 崩溃处理 {#crash}

- crashpad_handler 是单独的进程，不给上传地址，转储只留在本机的 `%TEMP%\AndroidEmulator\emu-crash-37.2.10-mas.db\`，默认保留最新 5 份（`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` 可改），里面有 Windows 用户名。
- 卡死检测默认只记录、存一份转储，不结束进程（`ANDROID_EMU_HANG_CRASH=1` 恢复上游行为）。

## 客体里的组件 {#guest}

- 执行桥、InstallerX-Revived 和可选的 Google Play 商店装在实例自己的系统盘覆盖层里，不动 Google 的原始镜像；模拟器补丁看到实例目录里的开机标记，就以可写系统开机。
- 宿主输入法经模拟器补丁加的 `modavd_ime` 通道通信。
- KernelSU 是实验功能：同样给实例单独生成 ramdisk，内核模块在启用时下载。
- 只有经典引擎的 x86_64 实例会给 Google 转译库打补丁。Vulkan 驱动和转译库的补丁可以写入实例自己的覆盖层，未写入时按需挂载副本。原始镜像不变。

## 从源码复现 {#build}

下面的做法也适用于 0.53.0 以前的版本：换成对应的 tag、清单和补丁目录（见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)）。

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
