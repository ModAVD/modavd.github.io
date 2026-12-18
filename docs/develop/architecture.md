# 整体架构

ModAVD 由四部分组成：

- **打过补丁的 AOSP 模拟器**：qemu、gfxstream、crashpad；
- **管理器和命令行**：开关实例、改设置、下载组件；
- **装进客体安卓的组件**：执行桥、宿主输入法、按应用代理的守护程序等；
- **截图库和 MuMu 兼容外壳**：MAA 这类工具经截图库截图、点击；只认 MuMu 截图接口的工具经外壳截图。

这一页讲它们怎么连在一起；每一块的细节见本组其他几页。

```mermaid
flowchart TD
  subgraph users["用的人和工具"]
    U["用户"] --> EDGE["Edge 应用窗口"]
    AM["AUTO-MAS / 脚本"]
    AI["AI 助手"]
    MAA["MAA / MaaFramework"]
  end
  subgraph mgr["ModAVD 管理器（ModAVDManager）"]
    UI["ModAVD.exe<br/>页面服务，只听 127.0.0.1"]
    CLI["tools\modavd.exe<br/>命令行"]
    MCP["modavd mcp<br/>stdio"]
    CORE["emu.Manager<br/>共用的核心"]
    UI --> CORE
    CLI --> CORE
    MCP --> CORE
  end
  EDGE --> UI
  AM --> CLI
  AI --> MCP
  CORE -->|"经中间进程拉起，<br/>不在管理器的进程树里"| EMU["emulator.exe<br/>启动器"]
  EMU --> QEMU["qemu-system-x86_64<br/>（无头时用 -headless 版）"]
  QEMU <--> WHPX["Windows 虚拟机监控程序平台"]
  QEMU --> GPU["宿主显卡"]
  QEMU --> CRASH["crashpad_handler<br/>崩溃转储只留在本机"]
  CORE -->|"私有 adb server"| GUEST["客体安卓 14<br/>和里面的组件"]
  QEMU <--> GUEST
  QEMU --> SHM[("截图共享内存")]
  SHM --> EXT["截图库 / MuMu 兼容外壳<br/>（ModAVDExtras）"]
  EXT --> MAA
  MAA -.->|"点击走截图库（模拟器控制台）或 MaaTouch"| GUEST
```

## 宿主上的进程 {#processes}

- **管理器** `ModAVD.exe`：
  - 起一个只听 `127.0.0.1` 随机端口的服务，再用 Edge 的应用模式开窗口；找不到 Edge 时用默认浏览器。
  - 页面嵌在程序里。服务只认本机的 Host、每次启动随机生成的登录 cookie 和本站 Origin，所以它只给自己的页面用。
  - 一个根目录只开一个管理器，再双击只是把窗口重新打开。Windows 上关窗口后留在托盘。
- **命令行** `tools\modavd.exe`：给脚本、AUTO-MAS 用；`modavd mcp` 是给 AI 助手用的 MCP 服务，走 stdio。
- **共用的核心**：管理器、命令行、MCP 都是 `internal/emu` 里 `emu.Manager` 上的薄薄一层，同一个操作三边行为一样。
- **模拟器**：
  - `emulator.exe` 只是启动器：它拼好参数拉起 `qemu-system-x86_64.exe`（无头时是 `-headless` 版），然后一直等它退出。
  - 管理器经一个中间进程拉起它，所以命令行被 Ctrl+C、MCP 客户端断开、管理器退出，都不影响实例。
- **辅助进程**：每台开着的实例还挂着开机守护（客体自己重启时补做开机后的设置）；带窗口开机时有开机遮罩；有一个 logcat 采集进程。见[开机和关机](./boot)。
- **adb server**：ModAVD 用自己的 adb server（20050），给脚本另开一个（20049），都不碰默认的 5037。
- **端口**：实例 `i` 的控制台端口是 `20000 + 10 × i`，adb 加 1，gRPC 加 2（`mas-avd.json` 的 `portBase` 可以改）。截图共享内存、宿主输入法的控制台命令都经控制台端口。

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
  emu --> avd["avd<br/>实例文件、config.ini"]
  emu --> root["root<br/>根目录、mas-avd.json、端口"]
  emu --> adb["adb<br/>私有 adb server"]
  emu --> host["host / win<br/>进程、锁、窗口"]
  emu --> guest["guest<br/>客体脚本"]
  emu --> appproxy["appproxy<br/>按应用代理"]
  emu --> kernelsu
  emu --> playstore
```

- `avd`、`root` 管磁盘上的东西：根目录布局、`mas-avd.json`（写法和 AUTO-MAS 一致，两边建的实例可以互相开）、每台实例的 `config.ini`。见[磁盘和数据](./storage)。
- `guest` 里是推进客体跑的 shell 脚本；`appproxy` 里有客体里跑的代理守护程序（Go 写的，编成 linux/amd64 嵌进 exe）。
- `components` 是「补全组件」：从 Google 的下载点（依次试国内镜像和 `dl.google.com`）下 platform-tools 和系统镜像，核对大小和哈希后放进 `sdk\`。
- `update` 是整包更新：换 `sdk\emulator` 和程序文件，不动实例。
- 开发怎么上手见[管理器和命令行](./manager)。

## 模拟器 {#emulator}

基于 AOSP Android Emulator 37.2.10，我们的补丁按 qemu、gfxstream、crashpad 三个项目放在 ModAVD 仓库的 `patches/`。按主题粗分：

| 主题 | qemu（约 160 条） | 例子 |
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

gfxstream 约 100 条，主要是 Vulkan / GLES 兼容和加固、ASTC 转 BC3、内存占用、画面读回，见[画面和截图](./graphics)。crashpad 只有 1 条：修好 Windows 上读模块版本的函数，免得模拟器崩溃时 crashpad 自己先死、不留转储。

- **qemu 进程里的线程**：
  - 每个虚拟 CPU 一个线程，跑在 WHPX 上；
  - QEMU 主循环（网络的 slirp 在这里）；
  - 块 I/O 线程池；
  - gfxstream 的渲染线程（每个客体渲染上下文一个）、读回线程、post 线程；
  - 带窗口时还有 Qt 界面。
- **崩溃**：
  - crashpad_handler 是单独的进程，不给上传地址，转储只留在本机临时目录下，默认保留最新 5 份（`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` 可改）。
  - 卡死检测默认只记录、存一份转储，不结束进程（`ANDROID_EMU_HANG_CRASH=1` 恢复上游行为）。
- 打包时还拿掉了一批用不到的文件（驱动、ARM 版 qemu 等），清单在 ModAVD 仓库的 `tools/pubrel/config/sdk-inventory.csv`。
- 怎么改补丁、怎么编见[模拟器本体](./emulator)和[从源码构建](./build)；和官方版的差别见[和官方模拟器有什么不同](../guide/changes)。

## 客体里的组件 {#guest}

```mermaid
flowchart TD
  subgraph sys["系统盘覆盖层（装了执行桥的实例才可写）"]
    NB["libmodavd_bridge.so / libmodavd_gate.so<br/>arm64 执行桥"]
    IX["InstallerX-Revived<br/>系统安装器"]
    PS["Google Play 商店（可选）"]
  end
  subgraph data["/data"]
    IME["org.modavd.ime<br/>宿主输入法"]
    PX["modavd-proxyd<br/>按应用代理"]
    SH["开机后的设置脚本<br/>（/data/local/tmp）"]
    KSU["KernelSU 的 ksud 和管理器应用（可选）"]
  end
  ART["ART / libnativebridge"] --> NB
  NB --> TR["原版转译层 libndk_translation"]
  IME <-->|"modavd_ime 通道"| QEMU["qemu"]
  RD["实例自己的 ramdisk<br/>（启用 KernelSU 时）"] --> KSU
```

- **arm64 执行桥**：
  - 有的游戏（目前是阴阳师各渠道包和如鸢国服）在原版转译层下一进游戏就崩。执行桥是 ModAVDBridge 的 `bridge/` 里的两个库：一个替换 native bridge 的入口，一个是执行桥本体。
  - 安卓为每个新启动的应用进程初始化转译层时，入口按包名分流：名单外的应用立刻退回原版转译层；名单里的由执行桥接管「原生 x86 代码经 GOT 调 arm64 代码」这条路。
  - 文件装在实例自己的系统盘覆盖层里，不动 Google 的原始镜像。模拟器补丁看到实例目录里的开机标记，就以可写系统开机。
  - 原理和开发见[执行桥](./bridge)。
- **InstallerX-Revived**：原版安装器在「更新完成」弹窗里只显示类名和默认图标，所以换掉它。它装在系统盘覆盖层的 `priv-app` 里，所以和执行桥一起装。
- **Google Play 商店**：从 Google 的带商店镜像里，在用户本机取出 5 个文件，核对哈希后拷进系统盘覆盖层。它要可写系统，所以依赖执行桥；装了商店的实例不能卸桥。见 [Google Play 商店](../guide/playstore)。
- **宿主输入法**：`org.modavd.ime` 是一个没有界面的输入法，打开 `modavd_ime` 通道和模拟器通信，把 Windows 输入法打的字交给当前编辑框。它不拦按键，`adb shell input` 照旧直达应用。开机后的设置里按需装上，详见[宿主输入法](./ime)。
- **KernelSU**（实验）：
  - 不改共用镜像。给这台实例单独生成一份 ramdisk：把 `/init` 换成 ksuinit，放入 `kernelsu.ko`，开机时用 `-ramdisk` 指过去。
  - `ksud` 和管理器应用装在 `/data`。
  - 内核模块由 ModAVDKernelSU 发布，上游 KernelSU 原样文件也在这里用 `upstream-v` 标签镜像。管理器仍按原有哈希核对下载的文件。
- **按应用代理**：`modavd-proxyd` 在客体里以 root 运行，用 iptables 和策略路由截下名单里应用的流量，见[网络和按应用代理](./network)。
- **开机后的设置**：Vulkan 和转译层的库补丁（挂一份补丁副本到原文件上，镜像不动）、调度、截图重绘、网络快路径等，都是管理器推进客体的脚本，见[开机和关机](./boot#after-boot)。

## 包里有什么、各来自哪 {#package}

发版时只发一个 zip（`ModAVD-<版本>-win-x64.zip`），解压出来就是 ModAVD 根目录：

| 路径 | 是什么 | 来自 |
|---|---|---|
| `ModAVD.exe`、`tools\modavd.exe` | 管理器、命令行 | ModAVDManager |
| `sdk\emulator\` | 打过补丁的模拟器 | ModAVD 的 `patches/`（源码仓库 ModAVDQemu、ModAVDGfxstream、ModAVDCrashpad） |
| `sdk\emulator\resources\modavd\` | 执行桥的库和 init 脚本 | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) |
| `tools\modavd-bridge.ps1` | 装、卸、核对执行桥 | ModAVD 的 `package/` |
| `components\modavd-ime.apk` | 宿主输入法 | ModAVDHostIME |
| `components\installerx-revived.apk` | 第三方安装器 | [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) 的上游镜像 |
| `components\com.modavd.applist_<版本码>.apk`（应用列表桌面） | 独立编号、正式签名的 APK（MIT） | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |
| `extras\modavd_extras.dll`、`mumu-shim\…` | 截图库、MuMu 兼容外壳 | ModAVDExtras |
| `LICENSES\`、`modavd-manifest.json` | 许可证；每个文件的大小和哈希，更新时核对 | 打包时生成 |

- 不在包里、在用户机器上按需下载的：
  - adb 和系统镜像（「补全组件」，放进 `sdk\platform-tools`、`sdk\system-images`）；
  - Google Play 商店的文件（`sdk\playstore`）；
  - KernelSU（`sdk\kernelsu`）。
- 源码另发一个 `ModAVD-<版本>-sources.zip`。
- **版本**：管理器、截图库、输入法、KernelSU 模块都跟着整包发版。这一版有新提交的组件重新出一版，版本号取整包的版本号；没有新提交的沿用上一版。打包时核对每个组件文件和它所在仓库那个版本记下的哈希一致。发版流程见 ModAVD 仓库的 `RELEASING.md`。
