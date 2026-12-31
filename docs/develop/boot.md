# 开机和关机

这一页讲管理器、命令行和 MCP 开关一台 Android 17 实例时依次做了什么。代码在 [ModAVDManager](https://github.com/ModAVD/ModAVDManager) 的 `internal/emu`：

| 内容 | 代码 |
|---|---|
| 开机主流程 | `start.go`、`launch.go` |
| 启动器的参数和环境变量 | `hostlaunch/` |
| KernelSU 模块、转译层和应用安装器 | `ksu/`、`installerx/` |
| 开机后的设置 | `afterboot.go`、`afterboot_next.go`、`guestwork.go`、`guesttune/` |
| 窗口程序 | `window/proc.go` |
| 关机 | `stop.go`、`stop_backend.go`、`shutdown/` |

安卓 14 实例走另一套流程，见[归档](../archive/classic-engine#boot)。

## 谁来开机 {#who}

- 管理器卡片上的「开机」带窗口；实例设置和多选栏里的「后台开机」、从手机开机都是无头。命令行 `start <i>` 和 MCP 的 `start_instance` 默认无头，`--window` 才带窗口。
- 引擎一律不带窗口运行，窗口是另外一个程序，所以无头运行的实例可以在管理器里「打开窗口」补开。
- 引擎经一个中间进程拉起，不挂在管理器或命令行的进程树下：命令行被 Ctrl+C、MCP 客户端断开、管理器退出，都不会带走实例。
- 每台实例有几把锁（`<根>\avd\.mas_<i>.<种类>.lock`）：开机、关机、新建、整理磁盘等各一把，同一台实例同时只做一件事。

## 开机 {#start}

```mermaid
sequenceDiagram
  autonumber
  participant C as 管理器 / 命令行 / MCP
  participant E as emu.Manager
  participant Q as 引擎（emulator.exe、qemu）
  participant W as 窗口（fishtank.exe）
  participant G as 客体安卓
  C->>E: Start（带不带窗口）
  E->>E: 拿锁，已在跑的实例直接接管
  E->>E: 开机前检查，要扩数据盘的先扩
  E->>E: 备好 ramdisk、私有 adb server、config.ini
  E->>Q: 经中间进程拉起 emulator.exe
  opt 带窗口
    E->>W: 拉起 fishtank.exe，盖上开机遮罩
  end
  loop 最多 300 秒
    E->>G: 查 sys.boot_completed
  end
  E->>G: 核对 KernelSU 模块和转译层
  opt 模块刚装上或内容变了
    E->>Q: 关机再冷启动一次，从第 5 步重来
  end
  E->>G: 开机后的设置（状态是「正在开机」）
  E->>C: 状态变成「运行中」，撤掉遮罩
  opt 指定了要打开的应用
    E->>G: 打开应用，等它到前台（最多 30 秒）
  end
```

### 开机前检查 {#precheck}

依次查，有一项不过就不开机：

1. 端口配置（`mas-avd.json` 的 `portBase` 和两个 adb server 端口）；
2. 组件齐不齐：引擎、adb、Android 17 系统镜像；
3. 另一个根目录的同编号实例有没有占着同一组端口；
4. 根目录的路径里没有非 ASCII 字符；
5. 引擎的版本；
6. 硬件虚拟化：运行引擎目录里的 `emulator-check.exe accel`，结果缓存 120 秒；
7. 实例所在的盘剩余不少于 8 GB；
8. 密钥盘的后备镜像在不在、对不对（见[磁盘和数据](./storage#layout)）。

上次整理磁盘留下了待核对的标记时也不开机，见[回收磁盘空间](./storage#reclaim)。

Vulkan 有问题只警告，不挡开机。不查宿主内存：页面文件会补上物理内存的不足；真的分不到内存时，从模拟器日志认出来，报 `insufficient_memory`。

### 命令行和环境变量 {#launch}

开机前把显示（宽、高、DPI）和声音写进实例的 `config.ini`，值不同才写；帧率在改设置时就写好了，读到不能用的值才改成 60。

然后拉起 `sdk\emulator\engine-next\emulator.exe`，参数大致是：

```text
-avd mas_<i> -no-snapshot -gpu host
-ports <控制台>,<adb> -grpc <gRPC> -grpc-use-token
-append "<客体内核参数>" -ramdisk <带 KernelSU 的 ramdisk>
-no-audio -memory <MB>
-no-boot-anim -no-metrics -no-netsim -no-window -show-kernel -share-vid
-feature <…> -renderer-features <…>
-qemu "<内存气球、第二块网卡和控制端口>"
```

| 参数 | 为什么 |
|---|---|
| `-gpu` | 先看 `modavd.toml` 的 `next_render_mode`：`"hardware"` 是 `host`，`"software"` 是 `software`。没写或写 `"auto"` 时取 `config.ini` 的 `hw.gpu.mode`，只认 `host` 和 `software` |
| `-append` | 客体脏页回写的周期、`tsc=nowatchdog`（时钟源一直用 TSC），以及告诉 KernelSU 模块和[客体程序](#modules)这次要做什么的 `modavd.*` 参数 |
| `-no-audio` | 这次开机不带声音时才加 |
| `-memory` | 实例设置里的内存，不看 `hw.ramSize`；低于 4096 MB 时再加 `-lowram` |
| `-no-netsim` | 不用 netsimd，原因见[网络](./network#path) |
| `-show-kernel` | 客体内核的输出进模拟器日志。安卓还没起来就死掉时，只有这里有线索 |
| `-share-vid` | 打开[截图共享内存](./graphics#shm) |
| `-system` | `/data` 不加密的实例用（新建实例默认不加密）：指向 `guest-patches\` 里的一份系统镜像副本，只去掉了 `/data` 的加密标志 |

环境变量里和引擎有关的：

- 私有 adb server 的端口用 `ANDROID_ADB_SERVER_PORT` 告诉引擎；
- `LOCALAPPDATA` 和 `ANDROID_TMP` 指到 `<根>\runtime\next\` 下，两个根目录的引擎互不干扰；
- 引擎不接受别的 Windows 账号建的、或路径里有链接的临时目录。遇到时 `ANDROID_TMP` 改用当前用户自己的 `%LOCALAPPDATA%\ModAVD\tmp\<根目录的哈希>`。崩溃转储留在 `ANDROID_TMP` 下，不上传；
- 显卡驱动的着色器缓存放在 `<根>\shader-cache`；
- `ANDROID_EMU_VK_HIDE_REBAR=1`，见[画面和截图](./graphics#render)；
- `modavd.toml` 里 `next_gpu_check`、`next_cpu_xsave`、`next_cpu_invariant_tsc`、`next_texture_compression`、`next_gpu_low_latency`、`next_window_gpu` 写成 `"off"` 时，换成引擎或窗口认的变量传过去，前四个写成 `"on"` 时也传；写 `"auto"` 时不传。对照表在管理器的 `internal/instsettings/next_env.go`。

只在排查时用、管理器不设的：`ANDROID_EMU_HANG_CRASH=1` 让模拟器在电脑整体卡住时照官方的做法退出。

端口：实例 `i` 的控制台是 `20000 + 10 × i`（`portBase` 可以改），adb 加 1，gRPC 加 2。5 号实例的端口和私有 adb server（20050）撞，所以编号 0–9 里没有 5。

### KernelSU 模块和转译层 {#modules}

Google Play 镜像里没有 `su`，文件也不改。要 root 的事都交给随包的 KernelSU：

- **ramdisk**：管理器往镜像的 `ramdisk.img` 里加上 KernelSU 的 `ksuinit`、内核模块和自己的客体程序 `modavd-preinit`，存成 `guest-patches\ksu-<哈希>.img`，内容相同的实例共用一份。
- **客体程序** `modavd-preinit` 在 init 之前启动，之后常驻客体，不依赖 adb 和 KernelSU 模块。源码在 `cmd/modavd-preinit` 和 `internal/guestctl`。Windows 上用 Google Play 镜像、没关 KernelSU、`next_control` 开着（默认开）的实例，由它做这些事：
  - 应答[不经 adb 的通道](#stop)；
  - 上次用 Digitalis 没开完机的，清掉留下的标记，这次照常用 Digitalis；
  - `/data` 不加密的，写入这台电脑的 [adb 公钥](#wait)，安卓开完后启动[几项设置](#after-boot)。
- **ModAVD 的模块** `modavd` 装在每台实例自己的数据盘里。它在应用进程启动之前做这些事，每一项各自核对原文件的哈希，对不上就跳过：
  - 挂上带旧符号名的 `linker64`，和修过数据竞争的 Vulkan 驱动 `vulkan.ranchu.so`；
  - 按实际核数改好 ARM 转译看到的 CPU 信息；
  - 装内存气球驱动，打开空闲页回报；
  - 把第二块网卡做成 `wlan0`，见[网络](./network#path)；
  - 让 `adb shell` 能写主屏的触控设备（minitouch 要用）；
  - 设置里选了机型或 CPU、GPU 名称的，改对应的系统属性。
- 安卓开完以后，这个模块再启动后台应用清理（默认没有，关掉「保持应用运行」才有）和[按应用代理](./network#app-proxy)（设置里开了才有）。
- **Digitalis 转译层**是另一个模块 `modavd_digitalis`。管理器用内核参数写明要哪一份组件，模块核对文件以后只为这次开机换上它，没有这个参数就什么都不做。用不上时，这次开机改用镜像自带的 Google 转译。Windows 上原因记在实例目录的 `modavd-translator.json` 里，以后怎么办看原因（规则在 `ksu/translator.go`）：
  - 开机途中被关掉或断电：下次开机照常用 Digitalis。`next_control` 关着时先用一次 Google；
  - 等到超时还没开完机：下一次用 Google，再下一次恢复；
  - 没挂上：下次冷启动再试；
  - 挂上了，开机后核对不过：马上重启一次改用 Google，下次冷启动再试；
  - 实例里的组件文件坏了：自动重新安装，下次冷启动恢复；
  - 以上合起来连续三次，就不再自动重试，换了新组件或重新选一次转译层才再试；
  - 整包里的组件不对、系统镜像不支持：一直用 Google。
- **固定用 Digitalis**（`next_translator` 写成 `"digitalis"`）时不退回 Google，用不了就报错；只有没加载 KernelSU 时仍用 Google，并给出警告。Windows 上，上次没开完机的照常再试，连续三次才报错；组件文件坏了会重新安装，并自动多重启一次。
- **应用安装器**是第三个模块 `modavd_installer`，只在 Windows 上有。它把随包的 InstallerX-Revived 挂成系统的应用安装器，也要内核参数写明才动。新建的实例默认用它，已有的实例可以[自己换](../guide/apps#installerx)。
- **多重启一次**：已有实例第一次装上模块、第一次换成 InstallerX，或者按应用代理、后台清理、机型这些设置变了，要冷启动一次才生效，管理器自动做。Windows 上新建实例时一般不用重启，见[新建时的那次开机](#create)。Digitalis 出了新版只先装好，下次冷启动再换过去。

实例的 `modavd.toml` 里 `[guest]` 一节可以逐项关掉，见管理器的[高级设置](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/advanced.md)。

### 等安卓开完 {#wait}

- 私有 adb 认到设备以前每 5 秒查一次 `sys.boot_completed`，认到以后每秒查一次，最多等 300 秒。
- 有[不经 adb 的通道](#stop)、`/data` 不加密的实例，引擎日志已经报告开机完成、adb 却没应答时，管理器每 10 秒向私有 adb server 重新登记一次。约 30 秒后还连不上，就返回 `timeout`，`error.details.reason` 是 `adb_unavailable`，实例继续运行。
- 这类实例每次开机都自动信任这台电脑的 adb：管理器把当前 Windows 用户的公钥（`%USERPROFILE%\.android\adbkey.pub`）放进 ramdisk，客体程序在安卓框架启动前把它追加到 `adb_keys`，开机后再核对一次。换了电脑或密钥，重新开机就能连上。授权已经过期的那一次开机，仍走下一条。
- adb 回 `unauthorized` 时，如果模拟器是这次启动拉起来的，管理器先通过模拟器控制台在「允许 USB 调试吗？」里按「允许」，最多两次。连续 10 秒还是 `unauthorized`，就重启一次私有 adb server；同一个 server 下有别的实例在线就不重启。还是不行就报错，实例保持运行，提示用户在窗口里点「允许」。
- 模拟器日志里出现 `WHPX: Failed to setup partition, hr=80070005`（或 `create partition`），说明有带反作弊的游戏占着虚拟化，报 `hypervisor_access_denied`。
- 开机途中用户关了窗口，窗口程序让安卓关机再退出，管理器按「已取消」返回。窗口程序起不来或者崩了，只记警告，实例继续无头开机。

### 开机后的设置 {#after-boot}

安卓开完以后，实例先标「正在开机」（命令行里显示「开机中」），管理器依次做这些事：

1. 核对 KernelSU 模块、应用 root 设置、转译层和应用安装器（见[上文](#modules)），需要时冷启动一次；
2. 网络：存好 `wlan0` 的开放网络，安卓以后自己连；关掉移动数据的流量警告和上限；
3. 宿主调度：qemu 设成「高于正常」优先级，X3D 一类处理器上绑核，不让 Windows 给它降速；
4. 首次初始化（只做一次）：关蓝牙，停用一批预装应用，装应用列表桌面，记下渲染器，设方向、时区和语言；
5. 隐藏错误对话框，adb 授权改成不过期，放开「安装未知应用」；
6. 宿主输入法；
7. 刷新率高于 60 Hz 时，让安卓按这个刷新率渲染（见[画面和截图](./graphics#fps)）；
8. 安卓默认的联网检测不通时换一个检测地址；
9. 数据盘在线扩容，记下剩余空间；
10. 应用启动预读、自动 trim、下载盘、明日方舟的资源文件监视；
11. 宿主上的 logcat 采集和帧率记录；
12. 开了按应用代理、后台清理的，确认它们已经起来。

已经初始化过的实例，第 4 步只检查桌面、渲染器和方向，补上次没做完的。

有[不经 adb 的通道](#stop)、`/data` 不加密的实例，第 8 步的联网检测和第 10 步的启动预读、下载盘、资源文件监视由客体程序自己启动，adb 连不上也照样有，管理器只读一次结果。要做哪几项写在内核参数 `modavd.work=` 里，代码在 `guestwork.go` 和 `internal/guestctl/work_linux.go`。下面几种情况仍由管理器经 adb 做：

- 还没做过首次初始化的那次开机，这几项全部；
- 数据盘可能要扩容时，下载盘和资源文件监视，排在扩容之后；
- 客体里没有对应版本的预读程序时，启动预读。

某一步失败一般只记警告。KernelSU 模块装不上、开着的按应用代理没起来，这次开机会报错。

从开始做设置算起满 60 秒还没做完，状态先报「运行中」，设置接着做完；带窗口时开机遮罩改成鼠标能穿透的显示层，留 3 秒说明哪一步还没做完。不是 ModAVD 拉起的实例，安卓一开完就算「运行中」。

### 开机以后一直在的 {#after}

- **开机守护**：一个脱离进程树的小进程，和 qemu 同生共死。它负责恢复被遮罩盖住的窗口，按设置定时整理内存，把模拟器和整机的内存、CPU 占用记进 `logs\modavd-bootwatch.log`：开机后头 30 分钟每分钟一行，以后每 10 分钟或变化明显时一行。
- **logcat 采集**：把客体日志存到 `logs\`，顺带每分钟记一行帧率到 `logs\mas_<i>-fps.log`。
- **开机遮罩**：从窗口出现盖到「运行中」，挡住鼠标和键盘。遮罩自己、开机流程、开机守护和之后任何一次 `modavd` 命令都会检查并恢复窗口。

客体自己重启以后，KernelSU 模块照常生效，[由客体程序启动的几项设置](#after-boot)也会再启动一遍；其余由管理器做的设置，要再运行一次 `modavd start <i>` 才补上。

**运行中 adb 断开**：有[不经 adb 的通道](#stop)、`/data` 不加密的实例，管理器改看引擎日志有没有报告开机完成，再经这条通道问客体在不在关机。安卓还在运行时，状态仍是「运行中」（`online`），另带 `adb_unavailable: true`；画面和触摸照常，`shell`、`install`、`launch` 这些走 adb 的命令会失败。问到的结果保留 5 秒，偶尔没应答时最多沿用 15 秒。其他实例只看 adb。

### 新建时的那次开机 {#create}

Windows 上新建实例时无头开机一次：装好 KernelSU 模块、Digitalis 和 InstallerX，在同一次开机里接着做首次初始化，然后正常关机。这些模块从用户第一次开机起生效。

下面几种情况，中间会多冷启动一次：

- Linux 上第一次装模块；
- `next_translator` 写成 `"digitalis"`，或者开了按应用代理；
- `next_control` 关着，或者 `/data` 加密；
- 有组件没装上、`su` 不能用，或者要撤回应用 root。

整个过程最多 20 分钟，每次开机最多 10 分钟，最后的关机最多 3 分钟。

## 关机 {#stop}

```mermaid
flowchart TD
  S["关机"] --> A{"客体能应答？<br/>不经 adb 的通道，或私有 adb"}
  A -->|"能"| H["前台有应用就按 HOME，等 2 秒让它保存"]
  H --> Y["卸下载盘（要 adb），sync"]
  Y --> P["让安卓走正常关机，等 qemu 自己退出：<br/>先走不经 adb 的通道，<br/>不通再经 adb 发 svc power shutdown"]
  P -->|"24 秒内退了"| OK["关好了"]
  P -->|"没退"| K["再 sync 一次 → 控制台 kill → 结束进程"]
  A -->|"都连不上"| K2["控制台 kill → 等退出 → 结束进程"]
  A -->|"adb 回 unauthorized，<br/>通道也没应答"| R["报错，实例保持运行"]
  K --> OK2["关掉了（sync 之后写的可能丢）"]
  K2 --> OK2
```

- **不经 adb 的通道**：哪些实例有，见[上文](#modules)的客体程序。
  - 客体程序在一个 virtio-serial 端口上应答，宿主这头是只有当前用户能连的 Unix 套接字，放在 `<根>\runtime\next\ctl`。路径太长或磁盘不支持时，放在 `%LOCALAPPDATA%\ModAVD\ctl`。
  - 只收五种请求：保存、退回桌面、关机、查状态、查开机后各步骤的结果。
  - sync 和关机先走它，按 HOME 先走 adb，一条不通换另一条。窗口程序和引擎的启动器让客体 sync、关机时，也先走它。
- adb 回 `unauthorized`、通道也没应答时，普通关机报错，实例保持运行，要关掉用 `--force`。
- 正常关机最坏 28 秒。`--force` 是 sync（最多 3 秒）后直接结束进程。
- 控制台 kill 和结束进程都跳过安卓关机：sync 之后写的、还在客体页缓存里的数据会丢。所以测试和脚本尽量走正常关机。
- 引擎退出以后窗口程序自己退出，等 10 秒还在，就按记下的 PID 结束它。
- **关窗口等于安全关机**：窗口马上收起，窗口程序先让客体 sync，再走安卓的正常关机。安卓还没开完时，让 init 直接关机，不等框架。
- **Windows 注销、重启、关机时**：有窗口的由窗口程序处理，没有窗口的由引擎的启动器处理，都是先 sync 再让安卓关机。
- **开机途中关**：qemu 刚起来、安卓还没开完，直接控制台 kill，这时还没有用户数据要保存。
- 新建中的实例默认拒绝关机，要显式 `--cancel-create`。

## 管理器窗口关掉以后 {#manager-exit}

- 实例不受影响，引擎本来就不在管理器的进程树里。
- Windows 上管理器留在托盘；托盘菜单「退出」会等正在跑的任务做完、把藏起来的实例窗口显示出来、注销老板键，**不关实例**。
- 只有「设置 → 更新」会正常关掉运行中的实例，再交给命令行去换包。
