# 开机和关机

这一页讲管理器、命令行和 MCP 开关一台 Android 17 实例时依次做了什么。代码在 [ModAVDManager](https://github.com/ModAVD/ModAVDManager) 的 `internal/emu`：

| 内容 | 代码 |
|---|---|
| 开机主流程 | `start.go`、`launch.go` |
| 启动器的参数和环境变量 | `hostlaunch/` |
| KernelSU 模块和转译层 | `ksu/` |
| 开机后的设置 | `afterboot.go`、`afterboot_next.go`、`guesttune/` |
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
-qemu "<内存气球和第二块网卡>"
```

| 参数 | 为什么 |
|---|---|
| `-gpu` | 取 `config.ini` 的 `hw.gpu.mode`，只认 `host` 和 `software` |
| `-append` | 客体脏页回写的周期、`tsc=nowatchdog`（时钟源一直用 TSC），以及告诉 KernelSU 模块这次要做什么的 `modavd.*` 参数 |
| `-no-audio` | 这次开机不带声音时才加 |
| `-memory` | 实例设置里的内存，不看 `hw.ramSize`；低于 4096 MB 时再加 `-lowram` |
| `-no-netsim` | 不用 netsimd，原因见[网络](./network#path) |
| `-show-kernel` | 客体内核的输出进模拟器日志。安卓还没起来就死掉时，只有这里有线索 |
| `-share-vid` | 打开[截图共享内存](./graphics#shm) |
| `-system` | `/data` 不加密的实例用（新建实例默认不加密）：指向 `guest-patches\` 里的一份系统镜像副本，只去掉了 `/data` 的加密标志 |

环境变量里和引擎有关的：

- 私有 adb server 的端口用 `ANDROID_ADB_SERVER_PORT` 告诉引擎；
- `LOCALAPPDATA` 和 `ANDROID_TMP` 指到 `<根>\runtime\next\` 下，两个根目录的引擎互不干扰；崩溃转储也留在这里，不上传；
- 显卡驱动的着色器缓存放在 `<根>\shader-cache`；
- `ANDROID_EMU_VK_HIDE_REBAR=1`，见[画面和截图](./graphics#render)；
- `modavd.toml` 里 `next_gpu_check`、`next_cpu_xsave`、`next_cpu_invariant_tsc`、`next_gpu_low_latency`、`next_window_gpu` 写成 `"off"` 时，换成引擎或窗口认的变量传过去，前三个写成 `"on"` 时也传；写 `"auto"` 时不传。对照表在管理器的 `internal/instsettings/next_env.go`。

只在排查时用、管理器不设的：`ANDROID_EMU_HANG_CRASH=1` 让模拟器在电脑整体卡住时照官方的做法退出。

端口：实例 `i` 的控制台是 `20000 + 10 × i`（`portBase` 可以改），adb 加 1，gRPC 加 2。5 号实例的端口和私有 adb server（20050）撞，所以编号 0–9 里没有 5。

### KernelSU 模块和转译层 {#modules}

Google Play 镜像里没有 `su`，文件也不改。要 root 的事都交给随包的 KernelSU：

- **ramdisk**：管理器往镜像的 `ramdisk.img` 里加上 KernelSU 的 `ksuinit` 和内核模块，存成 `guest-patches\ksu-<哈希>.img`，同一个根目录的实例共用。
- **ModAVD 的模块** `modavd` 装在每台实例自己的数据盘里。它在应用进程启动之前做这些事，每一项各自核对原文件的哈希，对不上就跳过：
  - 挂上带旧符号名的 `linker64`，和修过数据竞争的 Vulkan 驱动 `vulkan.ranchu.so`；
  - 按实际核数改好 ARM 转译看到的 CPU 信息；
  - 装内存气球驱动，打开空闲页回报；
  - 把第二块网卡做成 `wlan0`，见[网络](./network#path)；
  - 让 `adb shell` 能写主屏的触控设备（minitouch 要用）；
  - 设置里选了机型或 CPU、GPU 名称的，改对应的系统属性。
- 安卓开完以后，这个模块再启动后台应用清理（默认没有，关掉「保持应用运行」才有）和[按应用代理](./network#app-proxy)（设置里开了才有）。
- **Digitalis 转译层**是另一个模块 `modavd_digitalis`。管理器用内核参数写明要哪一份组件，模块核对文件以后只为这次开机换上它，没有这个参数就什么都不做。组件缺文件、挂不上、上次用它没开完机时，退回镜像自带的 Google 转译，原因记在实例目录的 `modavd-translator.json` 里。
- **多重启一次**：模块第一次装上，或者按应用代理、后台清理、机型这些设置变了，要冷启动一次才生效，管理器自动做。Digitalis 出了新版只先装好，下次冷启动再换过去。

实例的 `modavd.toml` 里 `[guest]` 一节可以逐项关掉，见管理器的[高级设置](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/advanced.md)。

### 等安卓开完 {#wait}

- 私有 adb 认到设备以前每 5 秒查一次 `sys.boot_completed`，认到以后每秒查一次，最多等 300 秒。
- adb 回 `unauthorized` 时，如果模拟器是这次启动拉起来的，管理器先通过模拟器控制台在「允许 USB 调试吗？」里按「允许」，最多两次。连续 10 秒还是 `unauthorized`，就重启一次私有 adb server；同一个 server 下有别的实例在线就不重启。还是不行就报错，实例保持运行，提示用户在窗口里点「允许」。
- 模拟器日志里出现 `WHPX: Failed to setup partition, hr=80070005`（或 `create partition`），说明有带反作弊的游戏占着虚拟化，报 `hypervisor_access_denied`。
- 开机途中用户关了窗口，窗口程序让安卓关机再退出，管理器按「已取消」返回。窗口程序起不来或者崩了，只记警告，实例继续无头开机。

### 开机后的设置 {#after-boot}

安卓开完以后，实例先标「正在开机」（命令行里显示「开机中」），管理器依次做这些事：

1. 核对 KernelSU 模块、应用 root 设置和转译层（见[上文](#modules)），需要时冷启动一次；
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

某一步失败一般只记警告。KernelSU 模块装不上、开着的按应用代理没起来，这次开机会报错。

从开始做设置算起满 60 秒还没做完，状态先报「运行中」，设置接着做完；带窗口时开机遮罩改成鼠标能穿透的显示层，留 3 秒说明哪一步还没做完。不是 ModAVD 拉起的实例，安卓一开完就算「运行中」。

### 开机以后一直在的 {#after}

- **开机守护**：一个脱离进程树的小进程，和 qemu 同生共死。它负责恢复被遮罩盖住的窗口，按设置定时整理内存，把模拟器和整机的内存、CPU 占用记进 `logs\modavd-bootwatch.log`：开机后头 30 分钟每分钟一行，以后每 10 分钟或变化明显时一行。
- **logcat 采集**：把客体日志存到 `logs\`，顺带每分钟记一行帧率到 `logs\mas_<i>-fps.log`。
- **开机遮罩**：从窗口出现盖到「运行中」，挡住鼠标和键盘。遮罩自己、开机流程、开机守护和之后任何一次 `modavd` 命令都会检查并恢复窗口。

客体自己重启以后，KernelSU 模块照常生效；管理器做的那部分设置，要再运行一次 `modavd start <i>` 才补上。

### 新建时的那次开机 {#create}

新建实例时无头开机：先装好 KernelSU 模块和转译层，冷启动一次，再做首次初始化，最后正常关机。整个过程最多 20 分钟，每次开机最多 10 分钟，最后的关机最多 3 分钟。

## 关机 {#stop}

```mermaid
flowchart TD
  S["关机"] --> A{"私有 adb 能用？"}
  A -->|"能"| H["前台有应用就按 HOME，等 2 秒让它保存"]
  H --> Y["卸下载盘，sync"]
  Y --> P["svc power shutdown：<br/>让安卓走正常关机，等 qemu 自己退出"]
  P -->|"24 秒内退了"| OK["关好了"]
  P -->|"没退"| K["再 sync 一次 → 控制台 kill → 结束进程"]
  A -->|"不能"| K2["控制台 kill → 等退出 → 结束进程"]
  K --> OK2["关掉了（sync 之后写的可能丢）"]
  K2 --> OK2
```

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
