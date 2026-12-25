# 开机和关机

这一页讲管理器、命令行和 MCP 开关一台实例时依次做了什么。代码在 [ModAVDManager](https://github.com/ModAVD/ModAVDManager) 的 `internal/emu`（`start.go`、`launch.go`、`afterboot.go`、`stop.go`），客体里跑的脚本在 `internal/guest/scripts/`。

## 谁来开机 {#who}

- 管理器卡片上的「开机」带窗口；实例设置和多选栏里的「后台开机」、从手机开机都是无头。命令行 `start <i>` 和 MCP 的 `start_instance` 默认无头，`--window` 才带窗口。开机不改变已经在跑的实例的方式；无头运行的 Android 17 实例可以在管理器里「打开窗口」补开窗口（只有 Windows）。
- 模拟器经一个中间进程拉起，不挂在管理器或命令行的进程树下：命令行被 Ctrl+C、MCP 客户端断开、管理器退出，都不会带走实例。
- 每台实例有几把锁（`<根>\avd\.mas_<i>.<种类>.lock`）：开机、关机、新建、执行桥各一把，同一台实例同时只做一件事。

## 开机 {#start}

```mermaid
sequenceDiagram
  autonumber
  participant C as 管理器 / 命令行 / MCP
  participant E as emu.Manager
  participant Q as 模拟器（qemu）
  participant G as 客体安卓
  C->>E: Start（带不带窗口）
  E->>E: 拿锁；已在跑的实例直接接管
  E->>E: 开机前检查：端口、组件、虚拟化、磁盘剩余
  E->>E: 起私有 adb server，写 config.ini（显示、帧率、声音）
  E->>Q: 经中间进程拉起 emulator.exe
  opt 带窗口（Windows）
    E->>E: 起开机遮罩，显示进度
  end
  loop 每秒一次，最多 300 秒
    E->>G: 查 sys.boot_completed
  end
  E->>G: 开机后的设置（状态是「开机中」）
  E->>G: 等 /sdcard 能写（最多 60 秒）
  E->>C: 状态变成「运行中」，撤掉遮罩
  opt 指定了要打开的应用
    E->>G: 打开应用，等它到前台（最多 30 秒）
  end
```

### 开机前检查 {#precheck}

依次查：

- 端口配置；
- 执行桥用到的底层镜像；
- 组件齐不齐；
- 另一个根目录有没有占着同样的端口。

然后是会挡住开机的几项：

- 路径里不能有非 ASCII 字符；
- 模拟器版本；
- 硬件虚拟化（`emulator -accel-check`，结果缓存 120 秒）；
- 磁盘剩余不少于 8 GB。

Vulkan 有问题只警告，不挡开机。不查宿主内存：页面文件会补上物理内存的不足；真的分不到内存时，从模拟器日志认出来，报 `insufficient_memory`。

### 写进 config.ini 的和开机参数 {#launch}

- 每次开机前把显示（宽、高、DPI）、帧率（`hw.lcd.vsync`，15 / 30 / 60）、声音写进实例的 `config.ini`，值不同才写。内存不靠 `hw.ramSize`，每次用 `-memory` 参数传。
- 主要参数：
  - `-avd mas_<i> -no-snapshot -gpu host -ports <控制台>,<adb> -grpc <gRPC 端口>`；
  - 无头时加 `-no-window -no-boot-anim`；
  - `-feature` 关掉 netsim 的 Wi-Fi、蓝牙、UWB（原因见[网络](./network#path)）；
  - `-qemu` 之后让虚拟盘直写，开内存气球的空闲页回报，Windows 上给客体内核加 `tsc=nowatchdog`。
- 私有 adb server 的端口用环境变量 `ANDROID_ADB_SERVER_PORT` 告诉模拟器，不用 `-P`。实例 `i` 的控制台端口是 `20000 + 10 × i`（`portBase` 可以改），adb 加 1，gRPC 加 2。5 号实例的端口和私有 adb server（20050）撞，所以编号 0–9 里没有 5。

### 等安卓开完 {#wait}

- 每秒查一次 `sys.boot_completed`，最多等 300 秒。
- Windows 新引擎的 KernelSU 模块在 zygote 启动前按需挂载 Vulkan 补丁。使用 Google 转译时保留原版转译库。
- 已经初始化过的经典引擎（Android 14）x86_64 实例，在开机动画期间就能挂载尚未写入实例覆盖层的库补丁。
- 模拟器日志里出现 `WHPX: Failed to create partition, hr=80070005`，说明有带反作弊的游戏占着虚拟化，报 `hypervisor_access_denied`。
- 开机途中用户关了模拟器窗口，模拟器会置一个事件（`Local\ModAVD.BootClosing.<pid>.<创建时间>`），管理器看到就按「已取消」返回。

### 开机后的设置 {#after-boot}

安卓开完以后，实例先标「开机中」，管理器在客体里依次做这些事。脚本嵌在程序里，推到客体的 `/data/local/tmp` 运行；某一步失败一般只记警告：

1. 关通知提示音（每台实例只关一次）；
2. 经典引擎的 Android 14 x86_64 实例通过 `libfix.sh` 检查 Vulkan 驱动和 ARM 转译库，按需挂载补丁副本。覆盖层已有对应补丁时跳过挂载。
3. 时区（只设一次）和语言；
4. 按应用走代理（排在前面，让名单里的应用第一次连网就遇到规则，见[网络和按应用代理](./network#app-proxy)）；
5. 关掉系统的流量警告和上限；
6. 宿主调度：qemu 设成「高于正常」优先级，X3D 一类处理器上绑核；
7. 截图共享内存：经控制台打开，再让 SurfaceFlinger 重绘一次（见[画面和截图](./graphics)）；
8. 数据盘在线扩容（resize2fs），记下剩余空间；
9. 客体脏页回写改成 2 秒 / 1 秒（见[磁盘和数据](./storage#hard-kill)）；
10. 内存气球的空闲页回报；
11. ARM 转译看到的 CPU 信息（`cpuinfo-bind.sh`），不然 Unity 游戏会把核数报成 1；
12. 隐藏错误对话框、放开「安装未知应用」等系统设置；
13. 宿主输入法和 InstallerX；
14. 网络：Wi-Fi 常开，打开快路径；
15. 日志缓冲区和宿主上的 logcat 采集；
16. 新实例的首次初始化（装应用列表桌面等；老实例在管理器新拉起模拟器时迁移），之后每次确认原装桌面已删；
17. 应用保活、方向、自动 trim、下载盘、个别游戏的专门处理（明日方舟资源文件监视、星铁 Vulkan 模式）。

这些做完、`/sdcard` 能新建文件以后，实例才算「运行中」。从开始做设置算起满 60 秒还没做完，状态先报「运行中」，设置接着做完；带窗口时开机遮罩改成鼠标能穿透的显示层，留 3 秒说明哪一步还没做完。不是 ModAVD 拉起的实例（比如别的程序开的），安卓一开完就算「运行中」。

### 开机以后一直在的 {#after}

- **开机守护**：一个脱离进程树的小进程，和 qemu 同生共死。每 5 秒比一次客体的 boot_id，客体自己重启了，就重跑一次开机后的设置；顺带把内存情况记进 `logs\modavd-bootwatch.log`。
- **执行桥**：要装或者要更新时，装完冷启动一次（不在客体里 reboot，WHPX 下 reboot 有问题），最多三轮；带窗口开机时，前面几次无头做，最后一次才带窗口。见 [arm64 执行桥](../archive/bridge)。
- **开机遮罩**（只有 Windows）：从模拟器窗口出现盖到「运行中」，挡住鼠标和键盘。窗口一定会恢复：遮罩自己、开机流程、开机守护和之后任何一次 `modavd` 命令都会检查并恢复。

### 新建时的那次开机 {#create}

新建实例时无头开一次机，把开机后的设置、首次初始化、执行桥都做完，再正常关机。整个过程最多 20 分钟，每次开机最多 10 分钟，最后的关机最多 3 分钟。

## 关机 {#stop}

```mermaid
flowchart TD
  S["关机"] --> A{"私有 adb 能用？"}
  A -->|"能"| H["前台有应用就按 HOME，等 2 秒让它保存"]
  H --> Y["sync（2 秒）"]
  Y --> P["svc power shutdown：<br/>让安卓走正常关机，等 qemu 自己退出"]
  P -->|"24 秒内退了"| OK["关好了"]
  P -->|"没退"| K["再 sync 一次 → 控制台 kill → 结束进程"]
  A -->|"不能"| K2["控制台 kill → 等退出 → 结束进程"]
  K --> OK2["关掉了（sync 之后写的可能丢）"]
  K2 --> OK2
```

- 正常关机最坏 28 秒。`--force` 是 sync 3 秒后直接结束进程。
- 控制台 kill 和结束进程都跳过安卓关机：sync 之后写的、还在客体页缓存里的数据会丢。所以测试和脚本尽量走正常关机。
- **开机途中关**：
  - qemu 刚起来、安卓还没开完，直接控制台 kill（不 sync，这时还没有用户数据要保存）；
  - 用户在开机途中关模拟器窗口，由模拟器自己处理：先 `sync` 并看 `sys.boot_completed`，安卓还没开完就让 init 直接关机（`setprop sys.powerctl shutdown`），不等框架，几秒内退出；开完了照旧走框架关机（[ModAVD#474](https://github.com/ModAVD/ModAVD/pull/474)）。
- 新建中的实例默认拒绝关机，要显式 `--cancel-create`；执行桥正在重启实例时，别处的关机返回「忙」。

## 管理器窗口关掉以后 {#manager-exit}

- 实例不受影响，模拟器本来就不在管理器的进程树里。
- Windows 上管理器留在托盘；托盘菜单「退出」会等正在跑的任务做完、把藏起来的实例窗口显示出来、注销老板键，**不关实例**。
- 只有「设置 → 更新」会正常关掉运行中的实例，再交给命令行去换包。
