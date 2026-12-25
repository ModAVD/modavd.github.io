# 整体架构

ModAVD 由四部分组成：

- **模拟器引擎**：Windows 上现在用的是自己编的新引擎（goldfish 启动器、QEMU 11、gfxstream），窗口是单独的程序；已有的 Android 14 实例继续用打过补丁的经典引擎；
- **管理器和命令行**：开关实例、改设置、下载组件；
- **装进客体安卓的组件**：KernelSU 模块、宿主输入法、应用列表桌面、按应用代理的守护程序、可选的执行桥等；
- **截图库和 MuMu 兼容外壳**：MAA 这类工具经截图库截图、点击；只认 MuMu 截图接口的工具经外壳截图。

这一页讲 Windows 上它们怎么连在一起；每一块的细节见本组其他几页。引擎和客体怎么分层、Linux 和 macOS 各用什么，见[各平台的引擎和客体](./platforms)。

<OverallArch lang="zh" />

图里画的是 Android 17 实例。自动化工具的点击走截图库（模拟器控制台）或 MaaTouch。

## 宿主上的进程 {#processes}

- **管理器** `ModAVD.exe`：
  - 起一个只听 `127.0.0.1` 随机端口的服务，再开一个窗口显示页面：先开 Wails 的原生窗口；开不了，或者设了 `MODAVD_UI_WINDOW=edge`，就用 Edge 的应用模式；找不到 Edge 时用默认浏览器。
  - 页面嵌在程序里。服务只认本机的 Host、每次启动随机生成的登录 cookie 和本站 Origin，所以它只给自己的页面用。
  - 一个根目录只开一个管理器，再双击只是把窗口重新打开。Windows 上关窗口后留在托盘。
- **命令行** `tools\modavd.exe`：给脚本、AUTO-MAS 用；`modavd mcp` 是给 AI 助手用的 MCP 服务，走 stdio。
- **共用的核心**：管理器、命令行、MCP 都是 `internal/emu` 里 `emu.Manager` 上的薄薄一层，同一个操作三边行为一样。
- **新引擎**（Android 17 实例）：
  - `sdk\emulator\engine-next\emulator.exe` 是启动器：它拼好参数拉起 `bin\qemu-system-x86_64.exe`。引擎一律不带窗口运行。
  - 要窗口时，管理器另外拉起 `fishtank.exe`，它连到这台实例的控制台端口，显示画面、送输入，按键映射也在它里面。
  - 引擎自己的临时目录和发现目录按根目录隔开，放在 `<根>\runtime\next\` 下，两个根目录的实例互不干扰。
- **经典引擎**（已有的 Android 14 实例）：`sdk\emulator\emulator.exe` 拉起 `qemu-system-x86_64.exe`（无头时是 `-headless` 版），窗口和虚拟机在同一个进程里。
- 管理器经一个中间进程拉起引擎，所以命令行被 Ctrl+C、MCP 客户端断开、管理器退出，都不影响实例。
- **辅助进程**：每台开着的实例还挂着开机守护（客体自己重启时补做开机后的设置）；带窗口开机时有开机遮罩；有一个 logcat 采集进程。见[开机和关机](./boot)。
- **adb server**：ModAVD 用自己的 adb server（20050），给脚本另开一个（20049），都不碰默认的 5037。
- **端口**：实例 `i` 的控制台端口是 `20000 + 10 × i`，adb 加 1，gRPC 加 2（`mas-avd.json` 的 `portBase` 可以改）。编号 5 不用，它的端口和自己的 adb server 撞了。

## 管理器内部 {#manager}

```mermaid
flowchart LR
  GUI["cmd/modavd-gui"] --> ui
  MAIN["main.go"] --> cli
  cli --> mcp
  ui --> emu
  cli --> emu
  mcp --> emu
  ui --> components
  cli --> components
  ui --> update
  cli --> update
  emu --> engine["engine<br/>各引擎的差别"]
  emu --> avd["avd<br/>实例文件、config.ini"]
  emu --> root["root<br/>根目录、mas-avd.json、端口"]
  emu --> adb["adb<br/>私有 adb server"]
  emu --> host["host / win / linux / macos<br/>进程、锁、窗口"]
  emu --> guest["guest<br/>客体脚本"]
  emu --> appproxy["appproxy<br/>按应用代理"]
  emu --> kernelsu
```

- `engine` 是一张表：每种引擎的启动器、QEMU 的位置、系统镜像、数据盘文件名、支持哪些功能。共用的代码按实例的引擎类型查这张表，不在别处写死。
- `avd`、`root` 管磁盘上的东西：根目录布局、`mas-avd.json`（写法和 AUTO-MAS 一致，两边建的实例可以互相开）、每台实例的 `config.ini`。见[磁盘和数据](./storage)。
- `guest` 里是推进客体跑的 shell 脚本；`appproxy` 里有客体里跑的代理守护程序（Go 写的，编成 linux/amd64 嵌进 exe）。
- `components` 是「下载组件」：从 Google 的下载点（依次试国内镜像和 `dl.google.com`）下 platform-tools 和系统镜像，核对大小和哈希后放进 `sdk\`。
- `update` 是整包更新：换 `sdk\emulator` 和程序文件，不动实例。
- 开发怎么上手见[管理器和命令行](./manager)。

## 模拟器 {#emulator}

两套引擎的补丁都在 ModAVD 仓库的 `patches/`。

**新引擎**（Android 17 实例）基于 AOSP 的新一代模拟器：启动器和安卓专用的那一层在 goldfish，虚拟机是上游 QEMU 11。补丁在 `patches/next/`，现在一共 18 条：

| 项目 | 条数 | 做什么 |
|---|---:|---|
| goldfish | 12 | 不联网、不上报（不下载特性开关、不查更新、不传统计和崩溃）；数据盘直写、把客体的 discard 传到 qcow2、不做多余的宿主刷盘；把主屏画面放进截图共享内存；把控制台发来的多点触控送到主屏；修 ext4 扩容；暂停时不丢 Esc 的松开；把 Vulkan 叠加层的排除项传给 QEMU |
| qemu | 3 | 宿主的 WHPX 缺少补充接口时照常运行；内存气球在 Windows 上把客体报告的空闲页还给系统 |
| gfxstream | 3 | Vulkan 暂存区按需增长、失败时清掉输出；记下宿主显卡和合成缓冲的诊断信息 |

窗口程序 `fishtank.exe` 从经典引擎的源码树单独编。怎么编见[从源码构建](./build)，迁移经过见[迁到新一代官方模拟器](./nextgen)。

**经典引擎**（已有的 Android 14 实例）基于 AOSP Android Emulator 37.2.10，补丁按 qemu、gfxstream、crashpad 三个项目放。它固定在 0.53.0，不再重编。下表是早先按主题粗分的统计，之后又加了一些，现在 qemu 是 194 条：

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

gfxstream 现在 117 条，主要是 Vulkan / GLES 兼容和加固、ASTC 转 BC3、内存占用、画面读回，见[画面和截图](./graphics)。crashpad 只有 1 条：修好 Windows 上读模块版本的函数，免得模拟器崩溃时 crashpad 自己先死、不留转储。

- **经典引擎 qemu 进程里的线程**：
  - 每个虚拟 CPU 一个线程，跑在 WHPX 上；
  - QEMU 主循环（网络的 slirp 在这里）；
  - 块 I/O 线程池；
  - gfxstream 的渲染线程（每个客体渲染上下文一个）、读回线程、post 线程；
  - 带窗口时还有 Qt 界面。
- **经典引擎的崩溃处理**：
  - crashpad_handler 是单独的进程，不给上传地址，转储只留在本机临时目录下，默认保留最新 5 份（`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` 可改）。
  - 卡死检测默认只记录、存一份转储，不结束进程（`ANDROID_EMU_HANG_CRASH=1` 恢复上游行为）。
- 打包时还拿掉了一批用不到的文件（驱动、ARM 版 qemu 等），清单在 ModAVD 仓库的 `tools/pubrel/config/sdk-inventory.csv`。
- 怎么改补丁见[模拟器本体](./emulator)；和官方版的差别见[和官方模拟器有什么不同](../guide/changes)。

## 客体里的组件 {#guest}

Android 17 实例用的是 Google Play 版的系统镜像，镜像文件不改，下面这些都是按实例加的：

- **KernelSU 模块**：
  - 文件随包带（ksuinit、ksud、内核模块 `kernelsu.ko`）。管理器给每台实例生成自己的 ramdisk，开机时用 `-ramdisk` 指过去，内核模块就装进了这台实例。
  - ModAVD 自己的 KernelSU 模块在应用进程启动之前挂上需要的补丁；要 root 才能做的开机设置也由它做。
  - 默认不给应用 root，要给得在管理器里按应用开。
- **arm64 执行桥**（可选）：有的游戏在镜像自带的转译层下一进游戏就崩，执行桥按包名接管它们的那条调用路径。它的两个库经 KernelSU 模块装进实例。已停止开发，原理见[执行桥](./bridge)。
- **Google Play 商店**：镜像自带，不用另装。
- **宿主输入法**：`org.modavd.ime` 是一个没有界面的输入法。窗口程序经这台实例的 adb 连到它，把 Windows 输入法打的字交给当前编辑框。它不拦按键，`adb shell input` 照旧直达应用。详见[宿主输入法](./ime)。
- **应用列表桌面**和 **InstallerX-Revived**：新建实例时装上。原版安装器在「更新完成」弹窗里只显示类名和默认图标，所以换掉它。
- **按应用代理**：`modavd-proxyd` 在客体里以 root 运行，用 iptables 和策略路由截下名单里应用的流量，见[网络和按应用代理](./network)。
- **开机后的设置**：调度、截图重绘、网络快路径等，都是管理器推进客体的脚本，见[开机和关机](./boot#after-boot)。

已有的 Android 14 实例是另一套做法：

- 执行桥、InstallerX-Revived 和可选的 Google Play 商店装在实例自己的系统盘覆盖层里，不动 Google 的原始镜像；模拟器补丁看到实例目录里的开机标记，就以可写系统开机。
- 宿主输入法经模拟器补丁加的 `modavd_ime` 通道通信。
- KernelSU 是实验功能：同样给实例单独生成 ramdisk，内核模块在启用时下载。
- 只有经典引擎的 x86_64 实例会给 Google 转译库打补丁。Vulkan 驱动和转译库的补丁可以写入实例自己的覆盖层，未写入时按需挂载副本。原始镜像不变。

## 包里有什么、各来自哪 {#package}

发版时只发一个 zip（`ModAVD-<版本>-win-x64.zip`），解压出来就是 ModAVD 根目录：

| 路径 | 是什么 | 来自 |
|---|---|---|
| `ModAVD.exe`、`tools\modavd.exe` | 管理器、命令行 | ModAVDManager |
| `sdk\emulator\engine-next\` | 新引擎 | ModAVD 的 `patches/next/` |
| `sdk\emulator\engine-next\kernelsu\` | KernelSU 的 ksuinit、ksud 和内核模块 | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) |
| `sdk\emulator\engine-next\bridge-next\` | 新引擎用的执行桥库 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge)（已归档） |
| `sdk\emulator\` 里其余的 | 经典引擎，和窗口程序 `fishtank.exe` | ModAVD 的 `patches/`（源码仓库 ModAVDQemu、ModAVDGfxstream、ModAVDCrashpad） |
| `sdk\emulator\resources\modavd\` | 经典引擎用的执行桥库、init 脚本和启动预读 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge)（已归档） |
| `tools\modavd-bridge.ps1` | 装、卸、核对经典引擎的执行桥 | ModAVD 的 `package/` |
| `components\modavd-ime.apk` | 宿主输入法 | ModAVDHostIME |
| `components\installerx-revived.apk` | 第三方安装器 | [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) 的上游镜像 |
| `components\com.modavd.applist_<版本码>.apk`（应用列表桌面） | 独立编号、正式签名的 APK（MIT） | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| `extras\modavd_extras.dll`、`mumu-shim\…` | 截图库、MuMu 兼容外壳 | ModAVDExtras |
| `ModAVD-NuxtUI(beta).exe`、`ModAVD-FlutterUI(beta).exe`、`ui\flutter\` | 社区版的管理器界面 | [ModAVD-NuxtUI](https://github.com/ModAVD/ModAVD-NuxtUI)、[ModAVD-FlutterUI](https://github.com/ModAVD/ModAVD-FlutterUI) |
| `LICENSES\`、`modavd-manifest.json` | 许可证；每个文件的大小和哈希，更新时核对 | 打包时生成 |

- 不在包里、在用户机器上按需下载的：adb 和 Android 17 的系统镜像（「下载组件」，放进 `sdk\platform-tools`、`sdk\system-images`）。Android 14 的镜像和商店文件不再提供下载，已经下好的照常能用。
- 源码另发一个 `ModAVD-<版本>-sources.zip`。
- **版本**：截图库、输入法、KernelSU 模块、桌面、执行桥各自编号、各自发 Release；独立管理器也有自己的版本。主页离线读取当前根目录的整包号（确认不了就不显示），CLI 的 `modavd version --json` 报运行中的管理器版本。管理器单独出新版不会触发整包更新。整包发版时取各组件已经发布的包来组装，`modavd-manifest.json` 的 `components` 记下每个组件来自哪个仓库、哪个版本，以及文件的哈希。发版流程见 ModAVD 仓库的 `RELEASING.md`。
