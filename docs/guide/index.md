# 这是什么

ModAVD 是基于 Google 开源 Android Emulator 的安卓模拟器。本指南以 Windows 上的 [Android 17 新引擎](./next-engine)为主。镜像自带 Google Play 商店，实例能带窗口或无头运行。经典实例和平台进展见[老实例（安卓 14）](./next-engine#migrate)和 [#27](https://github.com/ModAVD/ModAVD/issues/27)。

包里带管理器 `ModAVD.exe` 和命令行 `tools\modavd.exe`，用来建实例、开机关机；也可以接入 [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) 这类自动化工具，由它们负责实例编排和任务流程。

- 一个安卓模拟器，现在跑在 Windows 上，用 Windows 虚拟机监控程序平台（WHPX）做硬件加速；以后计划支持更多平台。
- 可以开窗口当普通模拟器用，也可以不开窗口（无头）运行。管理器里「开机」带窗口，「后台开机」不带；命令行、MCP 和脚本也能无头开机。用完可以在管理器或命令行里关掉。
- 模拟器本体来自 Google 开源的 [Android Emulator](https://android.googlesource.com/platform/external/qemu/)。我们改了其中的 QEMU、gfxstream（图形转发）和 Crashpad（崩溃处理），改动以补丁形式公开。
- adb 和安卓系统镜像属于 Google，受《Android 软件开发套件许可协议》约束，不能由我们分发，所以不在 Release 里，由管理器里的「下载组件」（或 `tools\modavd.exe components fetch`）在你的电脑上从官方渠道下载。

和官方模拟器的逐项区别见[和官方模拟器有什么不同](./changes)。

## 快速上手 {#quick-start}

1. 按[安装](./install)解压 Windows 整包并开启虚拟化。
2. 打开 `ModAVD.exe`，点顶栏的「组件」，再点「下载组件」，下载 adb 和 Android 17 Google Play 镜像。0.54.0 起，Windows 的下载组件和新建默认就是 Android 17；用 0.53.0 时，在「新建实例」里先选「新引擎（预览）」，按表单提示下载 Android 17。
3. 新建完成后点「开机」。在实例里用 Play 商店或可信来源安装应用；登录在游戏或应用中自行完成。
4. 要搬已有安卓 14 实例里的游戏，先保留旧实例，再在新实例里用[导入游戏](./apps#from-old-instance)。搬的是安装包和可读的游戏资源，不是登录状态。

## 包里有什么

一个 Release 包里有这些内容：

| 部分 | 在包里的位置 | 仓库 |
|---|---|---|
| 模拟器本体（打过补丁的 AOSP Emulator） | `sdk\emulator\` | [ModAVD](https://github.com/ModAVD/ModAVD) 的 `patches/` |
| 经典 arm64 执行桥 | `sdk\emulator\resources\modavd\` | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge)；新引擎的可选桥见[说明](./bridge#next-bridge) |
| 装执行桥的脚本 | `tools\modavd-bridge.ps1` | ModAVD 的 `package/` |
| 管理器和命令行（含下载组件、导出日志、复制配置信息） | `ModAVD.exe`、`tools\modavd.exe` | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) |
| 宿主输入法 | `components\modavd-ime.apk` | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) |
| 截图库，MAA 这类工具从 ModAVD 根目录的 `extras\` 载入它来截图和点击 | `extras\modavd_extras.dll` | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) |
| MuMu 兼容外壳，给只认 MuMu 截图接口的工具用（比如 v6.23.0 以前的 MAA）：把 MuMu 路径填成 `<ModAVD 根目录>\mumu-shim` | `mumu-shim\shell\sdk\external_renderer_ipc.dll` | ModAVDExtras |
| 系统安装器，给实例里安装 APK 用（第三方 InstallerX-Revived） | `components\installerx-revived.apk` | [ModAVDInstallerX 镜像](https://github.com/ModAVD/ModAVDInstallerX/releases)，来自上游 [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived) |
| [应用列表桌面](./install#home-screen) | `components\com.modavd.applist_<版本码>.apk` | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| 许可证和第三方组件声明 | `LICENSES\` | — |
| 包清单：版本、构建号、上游版本，和包里每个文件的大小、SHA-256 | `modavd-manifest.json` | 发版时生成 |

- 截图库、输入法、KernelSU 模块、桌面、执行桥（含启动预读）各有自己的版本号，由各仓库的 CI 发布。管理器也由自己的 CI 发布，独立编号（从 1.0.0 起），随整包带给用户。见[组件仓库与发版](../develop/overview#component-releases)。
- 平时只用整包就行。Mirror 酱也只更新 ModAVD 整包。

## 适用环境

| 项目 | 要求 |
|---|---|
| 系统 | Windows 10 / 11，64 位 |
| CPU | x86_64（Intel / AMD），BIOS 里开着虚拟化（Intel VT-x / AMD SVM） |
| Windows 功能 | 「Windows 虚拟机监控程序平台」（WHPX） |
| 显卡 | 支持 Vulkan 的独立显卡或较新的集成显卡 |
| 内存 | 每台实例默认 6 GB（可选 3–6 GB），开机时电脑要再空出约 1.5 GB |
| 硬盘 | 放在 NTFS 盘。下载组件时要约 6.5 GB 可用；每台实例第一次开机要 10 GB 以上可用，之后随游戏数据增长，一个游戏通常几十 GB |
| 路径 | 只含英文、数字的路径，例如 `D:\ModAVD` |
| AUTO-MAS（可选） | 需要用 AUTO-MAS 管理实例时，查看所用 ModAVD 版本的发布说明，确认兼容的 AUTO-MAS 版本 |

## 免责声明

- Android 是 Google LLC 的商标。
- 软件按「现状」提供，不提供任何担保，详见各许可证。
- 用模拟器和脚本运行游戏是否符合游戏的用户协议，请自行判断。
