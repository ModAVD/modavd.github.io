# 整体架构

ModAVD 由四部分组成：

- **模拟器引擎**：Windows 上用的是自己编的引擎（goldfish 启动器、QEMU 11、gfxstream），窗口是单独的程序；
- **管理器和命令行**：开关实例、改设置、下载组件；
- **装进客体安卓的组件**：KernelSU 模块、ARM64 转译层、宿主输入法、应用列表桌面、按应用代理的守护程序等；
- **截图库和 MuMu 兼容外壳**：MAA 这类工具经截图库截图、点击；只认 MuMu 截图接口的工具经外壳截图。

这一页讲 Windows 上它们怎么连在一起；每一块的细节见本组其他几页。引擎和客体怎么分层、Linux 和 macOS 各用什么，见[各平台的引擎和客体](./platforms)。安卓 14 实例用的是[经典引擎](../archive/classic-engine)，和这里讲的不同。

<OverallArch lang="zh" />

图里画的是 Android 17 实例。自动化工具的点击走截图库（模拟器控制台）或 MaaTouch。

## 宿主上的进程 {#processes}

- **管理器** `ModAVD.exe`：
  - 起一个只听 `127.0.0.1` 随机端口的服务，再开一个窗口显示页面：先开 Wails 的原生窗口；开不了，或者设了 `MODAVD_UI_WINDOW=edge`，就用 Edge 的应用模式；找不到 Edge 时用默认浏览器。
  - 页面嵌在程序里。服务只认本机的 Host、每次启动随机生成的登录 cookie 和本站 Origin，别的网页用不了它。第三方界面用的是同一套接口，见[本机 HTTP 接口](../reference/http)。
  - 一个根目录只开一个管理器，再双击只是把窗口重新打开。Windows 上关窗口后留在托盘。
- **命令行** `tools\modavd.exe`：给脚本、AUTO-MAS 用；`modavd mcp` 是给 AI 助手用的 MCP 服务，走 stdio。`ModAVD.exe` 后面带命令时也只运行命令、不开界面，见[管理器和命令行](./manager)。
- **共用的核心**：管理器、命令行、MCP 都是 `internal/emu` 里 `emu.Manager` 上的薄薄一层，同一个操作三边行为一样。
- **引擎**：
  - `sdk\emulator\engine-next\emulator.exe` 是启动器：它拼好参数拉起 `bin\qemu-system-x86_64.exe`。引擎一律不带窗口运行。
  - 要窗口时，管理器另外拉起 `fishtank.exe`，它连到这台实例的控制台端口，显示画面、送输入。按键映射（包括循环宏）、操作录制和回放也在它里面，管理器只编辑存下来的录制。
  - 引擎自己的临时目录和发现目录按根目录隔开，放在 `<根>\runtime\next\` 下，两个根目录的实例互不干扰。ModAVD 文件夹是别的 Windows 账号建的，或者路径里有链接时，临时目录改放 `%LOCALAPPDATA%\ModAVD\tmp\` 下。
- 管理器经一个中间进程拉起引擎，所以命令行被 Ctrl+C、MCP 客户端断开、管理器退出，都不影响实例。
- **辅助进程**：每台开着的实例还挂着开机守护（恢复被遮罩盖住的窗口、记录占用）和一个 logcat 采集进程；带窗口开机时有开机遮罩。见[开机和关机](./boot#after)。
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

- `engine` 是一张表：每个平台、每种引擎的启动器、QEMU 的位置、系统镜像、数据盘文件名、支持哪些功能。共用的代码按实例的引擎类型查这张表，不在别处写死。
- `avd`、`root` 管磁盘上的东西：根目录布局、`mas-avd.json`（写法和 AUTO-MAS 一致，两边建的实例可以互相开）、每台实例的 `config.ini`。见[磁盘和数据](./storage)。
- `guest` 里是推进客体跑的 shell 脚本；`appproxy` 里有客体里跑的代理守护程序（Go 写的，编成 linux/amd64 嵌进 exe）；KernelSU 模块的脚本在 `emu/ksu`。
- `components` 是「下载组件」：从 Google 的下载点（依次试国内镜像和 `dl.google.com`）下 platform-tools 和系统镜像，核对大小和哈希后放进 `sdk\`。
- `update` 是整包更新：换 `sdk\emulator` 和程序文件，不动实例。
- 开发怎么上手见[管理器和命令行](./manager)。

## 模拟器 {#emulator}

引擎基于 AOSP 的新一代模拟器：启动器和安卓专用的那一层在 goldfish，虚拟机是上游 QEMU 11。补丁在 ModAVD 仓库的 `patches/engine/`，每组的条数和基准见 [`patches/series.json`](https://github.com/ModAVD/ModAVD/blob/main/patches/series.json)：

| 项目 | 做什么 |
|---|---|
| goldfish | 不下载特性开关、不查更新、不传统计和崩溃；数据盘直写，把客体的 discard 传到 qcow2，写入失败时停止建盘；把主屏画面放进截图共享内存；把控制台发来的多点触控送到主屏；Windows 结束会话时先让安卓关机；把图形、WHPX 和网络的开关传给 QEMU |
| qemu | 宿主的 WHPX 缺少补充接口时照常运行；修客体重启和时钟；内存气球把客体报告的空闲页还给 Windows；磁盘读失败时报错，不拿 0 充数 |
| gfxstream | Vulkan 暂存区按需增长；让 ASG 传输少睡眠；压缩纹理格式的处理；修画面切换花屏、对话框背后过暗；减少内存占用 |
| libslirp | 连接失败时马上告诉客体；发现已经断开的宿主连接；客体缓冲满时不再读 |

窗口程序 `fishtank.exe` 单独编，补丁在 `patches/window/`。怎么编见[从源码构建](./build)。

- 怎么改补丁见[模拟器本体](./emulator)；和官方版的差别见[和官方模拟器有什么不同](../guide/changes)。

## 客体里的组件 {#guest}

Android 17 实例用的是 Google Play 版的系统镜像，镜像文件不改，下面这些都是另外加的：

- **KernelSU 模块**：
  - 文件随包带（ksuinit、ksud、内核模块 `kernelsu.ko`）。管理器把它们加进镜像的 ramdisk，另存一份，开机时用 `-ramdisk` 指过去；内容相同的实例共用一份。
  - ModAVD 自己的 KernelSU 模块装在每台实例的数据盘里，在应用进程启动之前挂上需要的补丁；要 root 才能做的开机设置也由它做。见[开机和关机](./boot#modules)。
  - 默认不给应用 root。要给，先在这台实例的「应用 root 权限」里打开「允许应用申请 root 权限」，再到实例里的 KernelSU 应用中选给哪些应用。
- **客体程序** `modavd-preinit`：管理器自带，随 ramdisk 进客体，在 init 之前启动。KernelSU 和 `next_control` 都开着时，它做下面这些事，两个默认都开。源码在管理器的 `cmd/modavd-preinit` 和 `internal/guestctl`。
  - 它在一个 virtio-serial 端口上应答保存、退回桌面、关机、查状态、查开机后各步骤的结果这五种请求，不能执行别的命令。adb 连不上时，管理器经它保存数据、正常关机，见[开机和关机](./boot#stop)。
  - `/data` 不加密的实例上，它还让安卓信任这台电脑的 adb，并启动一部分开机后的设置。
- **ARM64 转译层**：默认用随包的 [Digitalis](https://github.com/ModAVD/ModAVDDigitalis)，用不了时退回镜像自带的 Google 转译。
- **Google Play 商店**：镜像自带，不用另装。
- **宿主输入法**：`org.modavd.ime` 是一个没有界面的输入法。窗口程序经这台实例的 adb 连到它，把 Windows 输入法打的字交给当前编辑框。它不拦按键，`adb shell input` 照旧直达应用。详见[宿主输入法](./ime)。
- **应用列表桌面**：新建实例时装上。
- **应用安装器**：新建实例默认用随包的 InstallerX-Revived，由 KernelSU 模块挂上，从第一次开机起生效；用不了时是安卓自带的。
- **按应用代理**：`modavd-proxyd` 在客体里以 root 运行，用 iptables 和策略路由截下名单里应用的流量，见[网络和按应用代理](./network)。
- **开机后的设置**：网络、刷新率、宿主调度等由管理器做，客体里的部分经 adb。下载盘、启动预读、资源文件监视和联网检测，在 `/data` 不加密的实例上一般由客体程序自己启动，其他情况由管理器经 adb 做。见[开机和关机](./boot#after-boot)。

## 包里有什么、各来自哪 {#package}

Windows 每版发两个包，解压出来都是 ModAVD 根目录：

- **标准包** `ModAVD-<版本>-win-x64.zip`：下表里除社区界面以外的内容。GitHub 和 Mirror 酱都有，更新用的也是它。
- **full 包** `ModAVD-<版本>-win-x64-full.zip`：标准包原样加上社区界面，只在 GitHub。

0.59.0 及以前只有一个包，社区界面也在里面。

| 路径 | 是什么 | 来自 |
|---|---|---|
| `ModAVD.exe`、`tools\modavd.exe` | 管理器、命令行 | ModAVDManager |
| `sdk\emulator\engine-next\` | 引擎 | ModAVD 的 `patches/engine/` |
| `sdk\emulator\engine-next\kernelsu\` | KernelSU 的 ksuinit、ksud 和内核模块 | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) |
| `sdk\emulator\engine-next\bridge-next\` | [执行桥](../archive/bridge)的库 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge)（已归档） |
| `sdk\emulator\engine-next\digitalis\` | ARM64 转译层 Digitalis | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis) |
| `sdk\emulator\window\` | 窗口程序 `fishtank.exe` | ModAVD 的 `patches/window/`（源码仓库 ModAVDQemu） |
| `sdk\emulator\resources\modavd\modavd-prefetch` | 启动预读 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge)（已归档） |
| `tools\modavd-bridge.ps1` | 装、卸、核对安卓 14 实例的执行桥 | ModAVD 的 `package/` |
| `components\modavd-ime.apk` | 宿主输入法 | ModAVDHostIME |
| `components\installerx-revived.apk` | 应用安装器 InstallerX-Revived：安卓 17 新建的实例默认用它，已有实例可以在设置里换；装了执行桥的安卓 14 实例也用 | [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) 的上游镜像 |
| `components\com.modavd.applist_<版本码>.apk`（应用列表桌面） | 独立编号、正式签名的 APK（MIT） | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| `extras\modavd_extras.dll`、`mumu-shim\…` | 截图库、MuMu 兼容外壳 | ModAVDExtras |
| `ModAVD-NuxtUI(beta).exe`、`ModAVD-FlutterUI(beta).exe`、`ui\flutter\` | 社区版的管理器界面，只在 full 包里 | [ModAVD-NuxtUI](https://github.com/ModAVD/ModAVD-NuxtUI)、[ModAVD-FlutterUI](https://github.com/ModAVD/ModAVD-FlutterUI) |
| `LICENSES\`、`modavd-manifest.json` | 许可证；标准包里每个文件的大小和哈希，更新时核对。两个包的清单相同，不列社区界面 | 打包时生成 |

- 不在包里、在用户机器上按需下载的：adb 和 Android 17 的系统镜像（「下载组件」，放进 `sdk\platform-tools`、`sdk\system-images`）。
- 源码另发一个 `ModAVD-<版本>-sources.zip`。
- **版本**：截图库、输入法、KernelSU 模块、桌面、Digitalis 各自编号、各自发 Release；独立管理器也有自己的版本。主页离线读取当前根目录的整包号（确认不了就不显示），CLI 的 `modavd version --json` 报运行中的管理器版本。管理器单独出新版不会触发整包更新。整包发版时取各组件已经发布的包来组装，`modavd-manifest.json` 的 `components` 记下每个组件来自哪个仓库、哪个版本，以及文件的哈希。发版流程见 ModAVD 仓库的 [RELEASING.md](https://github.com/ModAVD/ModAVD/blob/main/RELEASING.md)。
