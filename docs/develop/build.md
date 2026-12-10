# 从源码构建

下面以 `0.47.0` 为例。其他版本要使用对应版本的仓库清单和补丁，不能把不同版本的源码和二进制混用。

对应源码总包在 [0.47.0 Release](https://github.com/ModAVD/ModAVD/releases/tag/v0.47.0)，其中 `SOURCES.txt` 说明每个源码文件的来源和用途。从 0.42.0 起构建号就写成版本号 `0.N.0`（`source.properties` 里是 `Pkg.BuildId=0.47.0`）；重新打包的 0.47.1 构建号仍是 `0.47.0`。

硬件要求见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 环境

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

## 获取确切版本

先克隆 ModAVD 仓库并检出该版本的 Release 标签。mas30 的 Release 标签早于 `manifests/`，构建 mas30 时可以检出 mas32 的标签，里面同样有 mas30 的清单和补丁。记下仓库目录的绝对位置：

```powershell
git clone https://github.com/ModAVD/ModAVD.git
Set-Location ModAVD
git checkout v0.47.0
$modavd = (Get-Location).Path
```

清单在 `manifests/`，源码总包中也有相同文件：

- `manifest-0.47.0.xml` 记录编译时的完整目标提交（每个版本一份 `manifest-<版本>.xml`）。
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

## 回放补丁

基准、目录、补丁数和各补丁许可证见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)。按文件名排序，使用 `git am --keep-cr`，保留补丁中本来就有的 CR 字节：

```powershell
$series = @(
    @{ Repo = 'external/qemu'; Patches = 'qemu/0.47.0' },
    @{ Repo = 'hardware/google/gfxstream'; Patches = 'gfxstream/0.44.0' },
    @{ Repo = 'external/crashpad'; Patches = 'crashpad/module-version22' }
)
foreach ($s in $series) {
    $repo = Join-Path $src $s.Repo
    git -C $repo switch -c modavd-0.47.0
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
| external/qemu | `qemu/0.47.0` | `93743c92c2be6fe200281c85579d1bab8413aeb8` |
| hardware/google/gfxstream | `gfxstream/0.44.0` | `62d4c29e697c5caf7efa0a58463848363badef78` |
| external/crashpad | `crashpad/module-version22` | `0a3c056231f5257034514ae8d83192de388351f0` |

也可以不回放，直接取打好补丁的仓库 [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu)、[ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream)、[ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad) 的 tag `v0.47.0`，源码树就是上表这几个：

```powershell
$tags = @(
    @{ Repo = 'external/qemu'; Url = 'https://github.com/ModAVD/ModAVDQemu.git' },
    @{ Repo = 'hardware/google/gfxstream'; Url = 'https://github.com/ModAVD/ModAVDGfxstream.git' },
    @{ Repo = 'external/crashpad'; Url = 'https://github.com/ModAVD/ModAVDCrashpad.git' }
)
foreach ($t in $tags) {
    $repo = Join-Path $src $t.Repo
    git -C $repo fetch $t.Url v0.47.0
    if ($LASTEXITCODE) { throw "fetch failed: $($t.Repo)" }
    git -C $repo switch -c modavd-0.47.0 FETCH_HEAD
    if ($LASTEXITCODE) { throw "branch failed: $($t.Repo)" }
}
```

其余项目仍应处于目标清单记录的 revision。

## 构建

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

安装成自己的 SDK 时，完整复制 `emulator/`，并将其中 `source.properties` 的 `Pkg.BuildId` 设为相应构建号，例如 `0.47.0`。这里构建的是模拟器程序；adb、系统镜像、实例和游戏数据分别管理。

这套流程使用 manifest 固定的 AOSP 预编译依赖。需要修改、重编或重新链接 Qt、GLib 等第三方库时，源码总包中有对应源码、补丁和构建文件，按 `SOURCES.txt` 以及主包 `LICENSES/NOTICE.txt` 的项目说明处理。
