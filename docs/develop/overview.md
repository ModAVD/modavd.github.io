# 分区一览和通用要求

ModAVD 是 AOSP Android Emulator 加一批补丁，WHPX 加速，gfxstream 渲染，另有几样自己写的组件。下面按开发区域分类，每个分区的页面写清要什么环境和怎么验证；各分区要的硬件收在[各分区要的硬件](#各分区要的硬件)一张表里，用 AI 工具协助时选什么模型见[用 AI 工具协助](./ai)。

参与方式（署名、许可、怎么提交）以[参与 ModAVD](./) 为准。

## 仓库和分区一览

| 分区 | 仓库 / 目录 | 主要语言 | 难度 | GitHub CI 能验证到哪 |
|---|---|---|---|---|
| [模拟器本体](./emulator)（qemu / gfxstream / crashpad 补丁） | [ModAVD](https://github.com/ModAVD/ModAVD) 的 `patches/`、`manifests/`；打好补丁的源码在 [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu)、[ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream)、[ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad)（每个版本一个 `release/0.<N>` 分支，比如 `release/0.47`） | C / C++ | 高 | 只回放补丁、比对源码树；不编译 |
| [arm64 执行桥](./bridge)和启动预读 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) | C++（NDK） | 高 | 编译、二进制检查和单测；游戏回归另测 |
| [管理器和命令行](./manager) | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | Go，页面是原生 JS / CSS | 中 | 单元测试、构建、可复现核对 |
| [宿主输入法](./ime) | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | Java（Android） | 中低 | 协议自测、APK 构建、发布核对 |
| [随包脚本](./package) | ModAVD 的 `package/` | PowerShell | 中低 | 隐私扫描 |
| 发版前回归（端到端测试） | [ModAVDE2E](https://github.com/ModAVD/ModAVDE2E) | PowerShell、Python | 中 | 语法解析、隐私扫描；回归本身不跑 |
| [文档和本站](./docs) | 本站仓库 [modavd.github.io](https://github.com/ModAVD/modavd.github.io)，各仓库的 README | Markdown | 低 | 编译站点、查死链、隐私扫描 |
| [AUTO-MAS 对接](./automas) | [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) | Python、前端 | 中 | 按 AUTO-MAS 自己的 CI |
| [游戏实测、兼容性报告](./testing) | [新开 issue](https://github.com/ModAVD/ModAVD/issues)，附配置信息 | — | 低到中 | 不能 |
| [适配新游戏](./adapt-game)（起不来、跑不好） | 查清原因后落在执行桥、本体或自动化脚本 | 看原因 | 中到高 | 不能 |

## 组件仓库与发版 {#component-releases}

| 组件 | 源码和构建说明 | 发布附件 |
|---|---|---|
| 管理器和命令行 | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) | [Releases](https://github.com/ModAVD/ModAVDManager/releases)，与整包同版 |
| 截图库及兼容外壳 | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) | [Releases](https://github.com/ModAVD/ModAVDExtras/releases) |
| 宿主输入法 | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) | [Releases](https://github.com/ModAVD/ModAVDHostIME/releases) |
| ModAVD 的 KernelSU 模块 | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) | [Releases](https://github.com/ModAVD/ModAVDKernelSU/releases) |
| 应用列表桌面 | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) | [Releases](https://github.com/ModAVD/ModAVDLauncher/releases) |
| 执行桥和启动预读 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) | [Releases](https://github.com/ModAVD/ModAVDBridge/releases) |

本地构建和测试看各组件仓库的 README。维护者在组件仓库的 `main` 启动发版流程，由 CI 编译并发布不可变的 GitHub Release。输入法和桌面的正式 APK 由发版 CI 签名。整包只组装已发布的附件，不再重编这些组件；管理器必须先发与整包同号的版本。

第三方镜像不等于 ModAVD 自编产物：[ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) 沿用上游标签，[ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) 用 `upstream-v` 标签镜像上游 KernelSU 的原样文件。

ModAVD 主仓的[整包发版流程](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.md)在每轮发版开始时选定各组件最新符合条件的 Release；要暂缓某个组件，可在组件配置中为它指定标签。发版链记录实际选用的版本，续跑和组包复用同一次选版结果，发版提交把记录写入 `release/<版本>.components.json`。组件有变动时，公告末尾的「组件更新」列出变动组件的旧版本、新版本和更新内容。

## 所有分区都适用的要求

- **系统**：Windows 11 x64（Windows 10 测得少，欢迎报告），BIOS 里开着虚拟化，打开「Windows 虚拟机监控程序平台」（WHPX）。
- **显卡**：装好带 Vulkan 的显卡驱动（独立显卡或较新的集成显卡）。没有可用显卡时只能软件渲染，游戏会占满 CPU。
- **CPU、内存、硬盘**：按分区差别很大，关键看要不要编译模拟器本体、要不要开实例、要不要装游戏，见[各分区要的硬件](#各分区要的硬件)的表。最低配置能跑通、但会慢；推荐配置是维护者觉得顺手的。
- **常用工具**：
  - PowerShell 7（开发脚本），随包脚本还要兼容 Windows PowerShell 5.1；
  - Python 3.12；
  - Git for Windows。
- **关模拟器**：先 `adb -s <设备> shell sync`，再 `adb -s <设备> emu kill`，或者用 AUTO-MAS、管理器、命令行的关机。不先 sync，客体刚写的文件可能变成 0 字节。
- **adb 端口**：不要用默认 5037 上的 adb server，它会和别的模拟器自带的 adb 抢。用 ModAVD 根目录 `mas-avd.json` 里的私有端口；给脚本用的是 `scriptAdbServerPort`（默认 20049），和 AUTO-MAS 给脚本用的一样。
- **测试数据**：用新建的实例和测试账号，不在登着主力账号的实例上做强杀之类的测试。
- **玩游戏**：不抽卡、不买东西、不吃体力道具；游戏里只用脚本操作；遇到更新提示先停下；不改游戏文件、不绕过游戏的保护。
- **先开 issue**：动手前在 issue 里说一声要改什么、为什么；issue 已经指派给谁，就是有人在做。
- **提交**：
  - 从自己的 fork 开 PR；
  - 署自己的名字或化名；
  - 外部 PR 的 CI 要维护者批准后才会跑。
- **用 AI 工具**：可以用。改动要让 AI 自己测过：编译、跑单元测试，能开实例的就开实例看结果，在 PR 里写明测了什么、结果如何。不要把账号、密钥、私人路径交给 AI 工具。给 AI 工具看的规矩在 ModAVD 仓库根目录的 [AGENTS.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.md)，Codex、Claude Code 等会自己读。见[用 AI 工具协助](./ai)。

### 开一台实例要什么

好几个分区的验证都要开实例。数字来自 ModAVD 的说明和维护者机器上的实测：

- **CPU**：x86_64，BIOS 里开着虚拟化（Intel VT-x / AMD SVM）。安卓能用的虚拟 CPU 最多是电脑逻辑处理器数的一半，所以给实例 4 核要 8 个线程，6 核要 12 个线程。
- **内存**：实例内存可选 3 / 4 / 5 / 6 / 8 GB（默认 6 GB），开机时电脑还要再空出约 1.5 GB；模拟器自身另占约 0.6–0.75 GB。
- **硬盘**：放在 NTFS 盘上。组件和模拟器本体共约 5 GB（补全组件时要 6.5 GB 可用）；每台实例第一次开机，所在的盘要有 10 GB 以上可用，不装游戏的新实例实际只占约 1.1 GB。装了游戏的实例要几十 GB，见[游戏实测](./testing)。

## 各分区要的硬件

各分区页不再各写一份，都收在这张表里。每格写「推荐 / 最低」：

| 分区 | CPU | 内存 | 硬盘可用空间 |
|---|---|---|---|
| [模拟器本体](./emulator) | 16 核 32 线程 / 8 核 16 线程 | 32 GB / 16 GB | 150 GB（SSD）/ 120 GB；重编经典引擎要 200 GB / 140 GB |
| [arm64 执行桥](./bridge) | 8 核 16 线程 / 6 核 12 线程 | 32 GB / 16 GB | 50 GB / 35 GB |
| [管理器和命令行](./manager) | 8 核 16 线程 / 4 核 8 线程 | 16 GB / 16 GB | 30 GB / 20 GB |
| [宿主输入法](./ime) | 8 核 16 线程 / 4 核 8 线程 | 16 GB / 16 GB | 30 GB / 20 GB |
| [随包脚本](./package) | 8 核 16 线程 / 4 核 8 线程 | 16 GB / 16 GB | 30 GB / 20 GB |
| [文档和本站](./docs) | 不限 | 不限 | 不限 |
| [AUTO-MAS 对接](./automas) | 8 核 16 线程 / 4 核 8 线程 | 32 GB / 16 GB | 100 GB / 50 GB |
| [游戏实测](./testing) | 8 核 16 线程 / 4 核 8 线程 | 32 GB / 16 GB | 每个游戏 30–80 GB |
| [适配新游戏](./adapt-game) | 同游戏实测 | 同游戏实测 | 同游戏实测，再加这个游戏的硬盘空间 |

几点说明：

- **模拟器本体**：0.54 起只编新引擎和窗口程序，磁盘按[从源码构建](./build)的约数：编完实际占用新引擎约 27 GiB、窗口程序约 25 GB；新引擎的构建脚本编译时要求盘上留 60 GiB 余量，所以最低按 120 GB 空闲准备（把 `-MinFreeGB` 调低可以少一些），推荐的 150 GB 再算上测试实例和一个游戏（估计值）。重编经典引擎（正常不再需要）：16 核全量编译约 1.5 小时，8 核预计 3 小时以上（按核数估算，没实测）；16 GB 内存要调低编译并行数，编译时别开实例（估计值）；140 GB 是源码加产物约 110 GB，再加一台不装游戏的实例，200 GB 含编译产物、测试实例和一个游戏。增量编译比全量快得多。
- **arm64 执行桥**：只编译的话 4 核、8 GB 内存就够（NDK r27c 约 2.2 GB）。验证要开一台装了阴阳师的实例（测试用 6 GB 内存、6 核，实例约 26 GB）；最低配的 6 核 12 线程是实例给 6 核，4 核 8 线程也能跑，实例只能给 4 核，帧率低一些。
- **管理器和命令行**：只编译、跑单测、用 `--dev` 改界面，4 核、8 GB 内存、2 GB 硬盘就够；表里的 16 GB 是开实例实机测试要的。
- **宿主输入法**：只编译的话，JDK 和两件 Android SDK 组件共约 1 GB，4 核、8 GB 内存就够。
- **随包脚本**：要在装好的 ModAVD 上真跑，要开一台实例。
- **文档和本站**：不限，能跑 Node.js 和 Python 就行。
- **AUTO-MAS 对接**：另加 AUTO-MAS 自己的开发环境；要开实例，最好再装一个游戏实跑。

各游戏的实例在维护者机器上的实际情况：

| 游戏 | 测试实例内存 | 实例占用硬盘 |
|---|---|---|
| 阴阳师 | 6 GB | 26 GB |
| 明日方舟 | 4 GB | 38 GB |
| 明日方舟：终末地 | 8 GB | 56 GB |
| 重返未来：1999 | 6 GB | 67 GB |
| 崩坏：星穹铁道 | 6 GB | 77 GB |

## 现在正在做的

动手前先看，免得撞车：

- [已经指派给人](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20assignee%3A*)的 issue，就是有人在做；
- 各仓库开着的 PR，包括草稿。

想做的事和这些有交集，先在 ModAVD 仓库开 issue 说一声（各组件的 issue 都在那里）。
