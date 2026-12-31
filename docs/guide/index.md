# 这是什么

ModAVD 是基于 Google 开源 Android Emulator 的安卓模拟器，在 Windows 上运行 [Android 17 实例](./next-engine)。系统镜像自带 Google Play 商店，实例可以开窗口用，也可以不开窗口（无头）运行。

- **管理实例**：[管理器](./manager) `ModAVD.exe` 用来建实例、开关机、改设置、看画面；脚本用[命令行](../reference/cli) `tools\modavd.exe`，AI 工具用 [MCP](../reference/mcp)。
- **每台实例单独设置**：内存、核数、帧率、分辨率、横竖屏和机型都可以各选各的。
- **模拟器窗口**：有全屏、按键映射和宏，可以拖入 APK 安装，打字直接用 Windows 的输入法，见[模拟器窗口](./window)。
- **复制和备份**：复制实例时保留游戏、登录状态和设置，也可以[导出成备份文件](./manager#settings)。
- **接自动化工具**：AUTO-MAS、MAA、MFW 系（M9A 等）、ALAS 系（AzurPilot、SRC 等）和其他经 ADB 连接的工具都能接，见[接入自动化工具](./automation)。
- **更新**：在管理器里点「更新」，实例、游戏和登录状态都保留，见[升级](./upgrade)。

模拟器用「Windows 虚拟机监控程序平台」（WHPX）做硬件加速。程序来自 Google 开源的 Android Emulator，我们改了启动器（goldfish）、QEMU、gfxstream（图形转发）和 libslirp（网络），改动以补丁形式公开，见[和官方模拟器有什么不同](./changes)。

adb 和安卓系统镜像属于 Google，受《Android 软件开发套件许可协议》约束，我们不能分发，所以不在 Release 里。管理器里的「下载组件」（或 `tools\modavd.exe components fetch`）在你的电脑上从官方渠道下载它们。

已有的安卓 14 实例见[归档](../archive/)。Linux x64 也有整包，还是实验性的，adb、模拟器引擎和系统镜像要自己准备，见[Linux x64](../develop/platforms#linux)。macOS 还没有整包，进展见 [#27](https://github.com/ModAVD/ModAVD/issues/27)。

## 快速上手 {#quick-start}

1. 按[安装](./install)解压 Windows 整包并开启虚拟化。
2. 打开 `ModAVD.exe`，点顶栏的「组件」，再点「下载组件」，下载 adb 和 Android 17 系统镜像。
3. 点画面中间的加号（「新建第一台实例」），填名称、选内存和处理器，点「新建」。完成后点卡片上的「开机」。
4. 在实例里用 Play 商店或可信来源安装应用，登录在游戏或应用里自己完成。MuMu、雷电里已经装好的游戏可以[导入过来](./apps#from-other-emulators)。

## 包里有什么

一个整包里带着模拟器、管理器、命令行、截图库、输入法和桌面，逐项说明和各自的仓库见[包里有什么、各来自哪](../develop/architecture#package)。各组件有自己的版本号，随整包一起更新，平时只用整包就行；Mirror 酱也只更新整包。整包有标准包和多带社区界面的 full 包两种，怎么选见[安装](./install)。

## 适用环境

| 项目 | 要求 |
|---|---|
| 系统 | Windows 10 / 11，64 位 |
| CPU | x86_64（Intel / AMD），BIOS 里开着虚拟化（Intel VT-x / AMD SVM） |
| Windows 功能 | 「Windows 虚拟机监控程序平台」（WHPX） |
| 显卡 | 支持 Vulkan 的独立显卡或较新的集成显卡 |
| 内存 | 每台实例默认 6 GB，可选 1–8 GB（0.61.2 及以前最多 6 GB）；开机时模拟器自己还要约 1.5 GB |
| 硬盘 | 放在 NTFS 盘。下载组件时要约 5.5 GB 可用；每次开机时，实例所在的盘至少要有 8 GB 可用。之后随游戏数据增长，一个游戏通常几十 GB |
| 路径 | 只含英文、数字的路径，例如 `D:\ModAVD` |
| AUTO-MAS（可选） | 5.9.0-beta.1 或更新的版本 |

## 免责声明

- Android 是 Google LLC 的商标。
- 软件按「现状」提供，不提供任何担保，详见各许可证。
- 用模拟器和脚本运行游戏是否符合游戏的用户协议，请自行判断。
