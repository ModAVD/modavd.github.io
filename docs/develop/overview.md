# 分区一览和通用要求

这一页列出 ModAVD 分成哪几块、各在哪个仓库，以及开发和测试要什么环境。每个分区的页面写清怎么验证。署名、许可、怎么提 PR 见[参与 ModAVD](./)。

## 仓库和分区一览

| 分区 | 仓库 / 目录 | 主要语言 | 难度 | GitHub CI 能验证到哪 |
|---|---|---|---|---|
| [模拟器本体](./emulator)（启动器、QEMU、图形、网络和窗口的补丁） | [ModAVD](https://github.com/ModAVD/ModAVD) 的 `patches/`，新补丁放 `incoming/`；打好补丁的源码仓库和分支见[模拟器本体](./emulator) | C / C++ | 高 | 只回放补丁、比对源码树；不编译 |
| [管理器和命令行](./manager) | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | Go，页面是原生 JS / CSS | 中 | 单元测试、构建、可复现核对 |
| [宿主输入法](./ime) | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | Java（Android） | 中低 | 协议自测、APK 构建、发布核对 |
| ARM64 转译层 | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis)，给上游 Digitalis 打的补丁 | C++ | 高 | 编译和上游测试 |
| 发版和编译工具、CI 检查 | ModAVD 的 `tools/`、`scripts/` | Python、PowerShell | 中 | 离线测试、隐私扫描 |
| [文档和本站](./docs) | 本站仓库 [modavd.github.io](https://github.com/ModAVD/modavd.github.io)，各仓库的 README | Markdown | 低 | 编译站点、查死链、隐私扫描 |
| [AUTO-MAS 对接](./automas) | [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) | Python、前端 | 中 | 按 AUTO-MAS 自己的 CI |
| [游戏实测、兼容性报告](./testing) | [新开 issue](https://github.com/ModAVD/ModAVD/issues)，附配置信息 | — | 低到中 | 不能 |
| [适配新游戏](./adapt-game)（起不来、跑不好） | 查清原因后落在转译层、本体或自动化脚本 | 看原因 | 中到高 | 不能 |

发版前的端到端回归由维护者自己跑，结果见[测试结果](./test-results)。

## 组件仓库与发版 {#component-releases}

| 组件 | 源码和构建说明 | 发布附件 |
|---|---|---|
| 管理器和命令行 | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | [Releases](https://github.com/ModAVD/ModAVDManager/releases)，管理器独立编号 |
| 截图库及兼容外壳 | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) | [Releases](https://github.com/ModAVD/ModAVDExtras/releases) |
| 宿主输入法 | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | [Releases](https://github.com/ModAVD/ModAVDHostIME/releases) |
| ModAVD 的 KernelSU 模块 | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) | [Releases](https://github.com/ModAVD/ModAVDKernelSU/releases) |
| 应用列表桌面 | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) | [Releases](https://github.com/ModAVD/ModAVDLauncher/releases) |
| ARM64 转译层 Digitalis | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis) | [Releases](https://github.com/ModAVD/ModAVDDigitalis/releases) |
| 启动预读（仓库已归档，整包沿用最后一版） | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) | [Releases](https://github.com/ModAVD/ModAVDBridge/releases) |

本地构建和测试看各组件仓库的 README。维护者在组件仓库已合入 `main` 的提交上打正式版本 tag，由 CI 编译并发布不可变的 GitHub Release。输入法和桌面的正式 APK 由发版 CI 签名。整包只组装已发布的附件，不重编组件。管理器每版都发 Windows x64 包，Linux x64 和 macOS ARM64 的包看各版 Release 的附件。

有两处放的是第三方文件的原样镜像：[ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) 沿用上游标签，[ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) 里 `upstream-v` 开头的标签是上游 KernelSU 的文件。

ModAVD 主仓的[整包发版流程](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.md)在每轮发版开始时选定各组件最新符合条件的 Release；要暂缓某个组件，可在组件配置中为它指定标签。发版链记录实际选用的版本，续跑和组包复用同一次选版结果，记录随 Release 发布；走发版 PR 时也在 `release/<版本>.components.json`。组件有变动时，公告末尾的「组件更新」列出变动组件的旧版本、新版本和更新内容。

## 所有分区都适用的要求

- **系统**：Windows 11 x64（Windows 10 测得少，欢迎报告），BIOS 里开着虚拟化，打开「Windows 虚拟机监控程序平台」（WHPX）。
- **显卡**：装好带 Vulkan 的显卡驱动（独立显卡或较新的集成显卡）。没有可用显卡时只能软件渲染，游戏会占满 CPU。
- **CPU、内存、硬盘**：按分区差别很大，关键看要不要编译模拟器本体、要不要开实例、要不要装游戏，见[各分区要的硬件](#各分区要的硬件)的表。最低配置能跑通，但会慢。
- **常用工具**：
  - PowerShell 7；
  - Python 3.12；
  - Git for Windows。
- **关模拟器**：先 `adb -P <端口> -s <设备> shell sync`，再 `adb -P <端口> -s <设备> emu kill`，或者用 AUTO-MAS、管理器、命令行的关机。不先 sync，客体刚写的文件可能变成 0 字节。
- **adb 端口**：不要用默认 5037 上的 adb server，它会和别的模拟器自带的 adb 抢。用 ModAVD 根目录 `mas-avd.json` 里的私有端口；给脚本用的是 `scriptAdbServerPort`（默认 20049），和 AUTO-MAS 给脚本用的一样。
- **测试数据**：用新建的实例和测试账号，不在登着主力账号的实例上做强杀之类的测试。
- **玩游戏**：不抽卡、不买东西、不吃体力道具；游戏里只用脚本操作；遇到更新提示先停下；不改游戏文件、不绕过游戏的保护。

### 开一台实例要什么

好几个分区的验证都要开实例：

- **CPU**：x86_64，BIOS 里开着虚拟化（Intel VT-x / AMD SVM）。实例可以用 1–6 核，默认 6 核。
- **内存**：实例内存可选 1–8 GB，默认 6 GB。模拟器进程占的内存比这个数多约 1.5 GB。
- **硬盘**：放在 NTFS 盘上，装 ModAVD 和建实例要多少空间见[安装](../guide/install)。装了游戏的实例要几十 GB。

## 各分区要的硬件

每格写「推荐 / 最低」：

| 分区 | CPU | 内存 | 硬盘可用空间 |
|---|---|---|---|
| [模拟器本体](./emulator) | 16 核 32 线程 / 8 核 16 线程 | 32 GB / 16 GB | 150 GB（SSD）/ 120 GB |
| [管理器和命令行](./manager) | 8 核 16 线程 / 4 核 8 线程 | 16 GB / 16 GB | 30 GB / 20 GB |
| [宿主输入法](./ime) | 8 核 16 线程 / 4 核 8 线程 | 16 GB / 16 GB | 30 GB / 20 GB |
| [文档和本站](./docs) | 不限 | 不限 | 不限 |
| [AUTO-MAS 对接](./automas) | 8 核 16 线程 / 4 核 8 线程 | 32 GB / 16 GB | 100 GB / 50 GB |
| [游戏实测](./testing) | 8 核 16 线程 / 4 核 8 线程 | 32 GB / 16 GB | 每个游戏 30–80 GB |
| [适配新游戏](./adapt-game) | 同游戏实测 | 同游戏实测 | 同游戏实测，再加这个游戏的硬盘空间 |

几点说明：

- **模拟器本体**：硬盘是[从源码构建](./build)的占用，加上测试实例和一个游戏。16 GB 内存要调低编译并行数，编译时别开实例。增量编译比全量快得多。
- **管理器和命令行**：只编译、跑单测、用 `--dev` 改界面，4 核、8 GB 内存、2 GB 硬盘就够；表里的 16 GB 是开实例实机测试要的。
- **宿主输入法**：只编译的话，JDK 和两件 Android SDK 组件共约 1 GB，4 核、8 GB 内存就够。
- **文档和本站**：不限，能跑 Node.js 和 Python 就行。
- **AUTO-MAS 对接**：另加 AUTO-MAS 自己的开发环境；要开实例，最好再装一个游戏实跑。

## 现在正在做的

动手前先看，免得撞车：

- [已经指派给人](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20assignee%3A*)的 issue，就是有人在做；
- 各仓库开着的 PR，包括草稿。

想做的事和这些有交集，先在 ModAVD 仓库开 issue 说一声（各组件的 issue 都在那里）。
