# 从源码构建

<a id="classic"></a>这里讲引擎和窗口程序怎么编。管理器、输入法、桌面这些组件各自独立构建，见[组件仓库的 README](./overview#component-releases)；安卓 14 用的经典引擎见[归档](../archive/classic-engine#build)。

| 要编的 | 用什么 | 开编前要多少空闲 |
|---|---|---|
| [引擎](#next)（启动器、QEMU 11、gfxstream、libslirp） | ModAVD 仓库的 `tools/build/next/`，Bazel | 90 GB |
| [窗口程序](#window) `fishtank.exe` | ModAVD 仓库的 `tools/build/`，CMake | 50 GB |

- 两样都编，准备 120 GB。CPU 和内存见[分区一览和通用要求](./overview#各分区要的硬件)。
- 引擎的构建脚本默认在输出盘上留 60 GB，低于这个数就停；空间不够时用 `-MinFreeGB` 调低。
- 源码和补丁要用同一个版本的。整包版本号怎么加，见 [RELEASING.md](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.md)。

## 引擎 {#next}

用单独的 `emu-main-next` 源码树，一条命令检查源码树、回放 `patches/engine/` 的补丁、用 Bazel 编、跑上游单测、出包：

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

要装的东西（Visual Studio 2022 Build Tools 的 MSVC 14.44、ATL 和 DIA SDK，Windows SDK 10.0.26100，Windows ADK 的部署工具，`.bazelversion` 指定的 Bazel，PowerShell 7.2 以上，能创建符号链接的 Git）、每个参数、`-OutputRoot` 为什么要短、磁盘不够时脚本怎么停，都在 [tools/build/next/README.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/next/README.md)。ADK 没装在默认位置时，上面的命令要加 `-Dism`。

## 窗口程序 {#window}

- 源码用精简清单 [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml) 检出，只有编窗口要的项目。清单里写着窗口源码的准确提交。
- 同步下来源码约 33 GB，另有约 9 GB 的 Git 数据；再跑 `tools/build/window-sparse.ps1` 去掉别的平台的文件，源码剩约 7 GB。
- 只编 `fishtank` 这一个目标，装出来的目录里有 `fishtank.exe` 和它要的 DLL。

检出、配置、编译和换进测试 SDK 的完整命令，以及要装的工具，见 [tools/build/README.md](https://github.com/ModAVD/ModAVD/blob/main/tools/build/README.md)。
