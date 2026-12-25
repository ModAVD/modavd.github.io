# 经典引擎（安卓 14）

经典引擎基于 AOSP Android Emulator 37.2.10，安卓 14 实例用它。它固定在 0.53.0，不再重编，也不收补丁。安卓 17 用的新引擎见[整体架构](../develop/architecture)。

`sdk\emulator\emulator.exe` 拉起 `qemu-system-x86_64.exe`（无头时是 `-headless` 版），窗口和虚拟机在同一个进程里。

## 补丁 {#patches}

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

上表是早先按主题粗分的统计，到 0.53.0 qemu 是 194 条。gfxstream 是 117 条，主要是 Vulkan / GLES 兼容和加固、ASTC 转 BC3、内存占用、画面读回，见[下文](#graphics)。crashpad 只有 1 条：修好 Windows 上读模块版本的函数，免得模拟器崩溃时 crashpad 自己先死、不留转储。

打包时还拿掉了一批用不到的文件（驱动、ARM 版 qemu 等），清单在 ModAVD 仓库的 `tools/pubrel/config/sdk-inventory.csv`。

## qemu 进程里的线程 {#threads}

- 每个虚拟 CPU 一个线程，跑在 WHPX 上；
- QEMU 主循环（网络的 slirp 在这里）；
- 块 I/O 线程池；
- gfxstream 的渲染线程（每个客体渲染上下文一个）、读回线程、post 线程；
- 带窗口时还有 Qt 界面。

## 崩溃处理 {#crash}

- crashpad_handler 是单独的进程，不给上传地址，转储只留在本机的 `%TEMP%\AndroidEmulator\emu-crash-37.2.10-mas.db\`，默认保留最新 5 份（`ANDROID_EMU_CRASH_REPORTS_TO_KEEP` 可改），里面有 Windows 用户名。
- 卡死检测默认只记录、存一份转储，不结束进程（`ANDROID_EMU_HANG_CRASH=1` 恢复上游行为）。

## 客体里的组件 {#guest}

- 执行桥、InstallerX-Revived 和可选的 Google Play 商店装在实例自己的系统盘覆盖层里，不动 Google 的原始镜像；模拟器补丁看到实例目录里的开机标记，就以可写系统开机。
- 宿主输入法经模拟器补丁加的 `modavd_ime` 通道通信。
- KernelSU 是实验功能：同样给实例单独生成 ramdisk，内核模块在启用时下载。
- 只有经典引擎的 x86_64 实例会给 Google 转译库打补丁。Vulkan 驱动和转译库的补丁可以写入实例自己的覆盖层，未写入时按需挂载副本。原始镜像不变。

## 开机和关机 {#boot}

锁、等待、开机遮罩和关机流程和安卓 17 实例一样，见[开机和关机](../develop/boot)。下面是只有经典引擎才有的。

### 开机前检查和参数

- 多查一项执行桥用到的底层镜像；硬件虚拟化用 `emulator -accel-check` 查。
- 帧率（`hw.lcd.vsync`）只有 15、30、60 三档，其他值开机时落到往下最近的一档。
- 主要参数：
  - `-avd mas_<i> -no-snapshot -gpu host -ports <控制台>,<adb> -grpc <gRPC 端口>`；
  - 无头时加 `-no-window -no-boot-anim`；
  - `-feature` 关掉 netsim 的 Wi-Fi、蓝牙、UWB；
  - `-qemu` 之后让虚拟盘直写，开内存气球的空闲页回报，给客体内核加 `tsc=nowatchdog`，再加两个让小块写盘更快的参数（`virtio-blk-pci.ioeventfd=off` 和空闲状态表，`modavd.toml` 的 `sync_io` 可以关）。
- 开机途中用户关了模拟器窗口，模拟器会置一个事件（`Local\ModAVD.BootClosing.<pid>.<创建时间>`），管理器看到就按「已取消」返回。
- 已经初始化过的 x86_64 实例，在开机动画期间就能挂载尚未写入实例覆盖层的库补丁。

### 开机后的设置

安卓开完以后，实例先标「开机中」，管理器在客体里依次做这些事。脚本嵌在程序里，推到客体的 `/data/local/tmp` 运行；某一步失败一般只记警告：

1. 关通知提示音（每台实例只关一次）；
2. 通过 `libfix.sh` 检查 Vulkan 驱动和 ARM 转译库，按需挂载补丁副本，覆盖层已有对应补丁时跳过；
3. 时区（只设一次）和语言；
4. 按应用走代理（排在前面，让名单里的应用第一次连网就遇到规则）；守护程序推到 `/data/local/tmp/modavd-proxy/`，开着时改设置马上生效；
5. 关掉系统的流量警告和上限；
6. 宿主调度：qemu 设成「高于正常」优先级，X3D 一类处理器上绑核；
7. 截图共享内存：经控制台打开，再让 SurfaceFlinger 重绘一次；
8. 数据盘在线扩容（resize2fs），记下剩余空间；
9. 客体脏页回写改成 2 秒 / 1 秒；
10. 内存气球的空闲页回报；
11. ARM 转译看到的 CPU 信息（`cpuinfo-bind.sh`），不然 Unity 游戏会把核数报成 1；
12. 隐藏错误对话框、放开「安装未知应用」等系统设置；
13. 宿主输入法和 InstallerX；
14. 网络：Wi-Fi 常开，打开快路径；
15. 日志缓冲区和宿主上的 logcat 采集；
16. 新实例的首次初始化（装应用列表桌面等；老实例在管理器新拉起模拟器时迁移），之后每次确认原装桌面已删；
17. 应用保活、方向、自动 trim、下载盘、个别游戏的专门处理（明日方舟资源文件监视、星铁 Vulkan 模式）。

这些做完、`/sdcard` 能新建文件以后（最多等 60 秒），实例才算「运行中」。

### 开机以后

- 开机守护每 5 秒比一次客体的 boot_id，客体自己重启了，就重跑一次开机后的设置。
- 执行桥要装或者要更新时，装完冷启动一次（不在客体里 reboot，WHPX 下 reboot 有问题），最多三轮；带窗口开机时，前面几次无头做，最后一次才带窗口。执行桥正在重启实例时，别处的关机返回「忙」。见 [arm64 执行桥](./bridge)。

## 画面和截图 {#graphics}

### 渲染路径

图形走 gfxstream：客体里的编码器把 GLES、Vulkan 调用写进共享的环形缓冲（ASG），宿主上每个渲染上下文一个线程读出来，交给宿主显卡。

```mermaid
flowchart TD
  subgraph guest["客体安卓"]
    G1["游戏的 GLES 调用"] --> ENC["客体编码器"]
    G2["游戏的 Vulkan 调用"] --> ENC
    SF["SurfaceFlinger<br/>（合成交给宿主）"]
  end
  ENC --> ASG["ASG 环形缓冲"]
  SF --> ASG
  subgraph host["宿主：qemu 进程里的 gfxstream"]
    ASG --> RT["RenderThread<br/>每个渲染上下文一个"]
    RT --> GLES["GLES 解码 → 转成桌面 OpenGL（WGL）"]
    RT --> VK["Vulkan 解码 → 宿主 Vulkan"]
    GLES --> CB["ColorBuffer<br/>（GL、Vulkan 共用）"]
    VK --> CB
    CB --> POST["FrameBuffer::post"]
  end
  GLES --> GPU["宿主显卡驱动"]
  VK --> GPU
  POST --> WIN["模拟器窗口（带窗口时）"]
  POST --> SHM["截图共享内存"]
```

- 管理器开机固定传 `-gpu host`：GLES 在宿主上转成桌面 OpenGL（WGL），Vulkan 直接调宿主的 Vulkan 驱动。不开 GuestAngle。
- **ASTC 纹理**：Vulkan 路径上把 ASTC 转成显卡能直接用的 BC3。默认只转颜色纹理，开机先查显卡能力，不够就退回解成 RGBA8。`ANDROID_EMU_VK_ASTC_BC3=0` 全部解成 RGBA8，`=1` 全转。
- **ASG**：渲染线程没活时先空转 200 µs 再睡，少一次唤醒延迟（`ANDROID_EMU_ASG_AWAKE_SPIN_US`，`0` 恢复上游）；销毁上下文时不再在满的通道上卡住。
- **内存类型**：不缓存的宿主可见内存按缓存方式分配（`ANDROID_EMU_VK_WC_AS_CACHED=0` 关）；管理器开机时隐藏 ReBAR（`ANDROID_EMU_VK_HIDE_REBAR=1`）。
- **稳定性**：WGL 上下文切换失败不再报成功、排空渲染线程时持锁、遇到不认识的 Vulkan 扩展结构不再让宿主退出（终末地）、客体进程死掉以后清理它的资源等。
- **内存占用**：暂存缓冲从 16 MB 起按需增长，线程栈只保留不提交。

### 截图共享内存

格式和截图库的读法同[现在的做法](../develop/graphics#shm)，写的一边不同：

- 开机后管理器经控制台发 `screenrecord webrtc start` 打开，再让 SurfaceFlinger 重绘一次（不然静止的画面在共享内存里是黑的）。截图库打不开共享内存时也会自己发这条命令。
- 画面从 `FrameBuffer::post` 异步读回到三块轮换的 PBO，经 GpuFrameBridge（没有新帧时 41 ms 补一次）和 VideoFrameSharer 拷进共享内存，落后一帧。头里的 fps 一律写 60。
- 默认在渲染线程上同步拷。0.47.0 回归里，无头实例截 3601 次 0 次撕裂；带窗口的还有少量撕裂（截图库 6/3601、外壳 8/3601），比 0.46.0 的拷贝线程（截图库 11/5401、外壳 37/3601）少了约一半。`ANDROID_EMU_SHM_SYNC_COPY=0` 退回拷贝线程。
- 更早的模拟器没有 seqlock 标记，截图库退回「拷前拷后帧号相同」的判断。

### 宿主输入法的通道

模拟器补丁注册了一个 goldfish pipe 服务 `modavd_ime`，Windows 上窗口进入「文字模式」时，Windows 输入法的组字和上屏走这条通道。控制台命令 `ime commit <文本>` 也走它，脚本可以借此打任意语言的文字。帧格式和新引擎相同。

## 网络 {#network}

```mermaid
flowchart LR
  subgraph guest["客体安卓"]
    APP["应用"] --> RT{"路由"}
    RT -->|"默认：快路径"| ETH["eth0<br/>virtio-net"]
    RT -->|"eth0 不在时"| WLAN["wlan0<br/>虚拟 Wi-Fi"]
  end
  ETH --> SLIRP["slirp<br/>（模拟器里的用户态网络）"]
  WLAN --> SLIRP
  SLIRP --> HOST["宿主的网络<br/>以普通程序的身份连出去"]
```

- 关掉 netsim 以后，Wi-Fi 由模拟器自己的 hostapd 加 slirp 提供，没有蓝牙。
- **快路径**：虚拟 Wi-Fi 单走只有约 6 MB/s。管理器每次开机后的设置里会跑 `mas-wifi-fastpath.sh`：
  - Wi-Fi 保持连接，应用看到的网络类型仍是 Wi-Fi；
  - 加一条策略路由（优先级 15000），让本机发出的流量走 eth0（「移动数据」，普通的 virtio-net）；
  - 把 TCP 缓冲调到 eth0 的大小，打开「移动数据始终开启」；
  - 后台每 10 秒补一次规则；eth0 不在时规则失效，自动回落到 Wi-Fi；
  - 不执行 `gsm meter`：它会装一个 2 GB 的流量套餐，用完就断流。
- **对 slirp 的补丁**（在 qemu 的补丁里）：
  - 每个 TCP 连接的缓冲从 8 KiB 提到 128 KiB，原来单连接约 30 MB/s 封顶；
  - Windows 上不把 POLLHUP / POLLERR 当带外数据，修的是下载末尾丢字节；
  - 用 `SO_ERROR` 判断非阻塞连接失败，失败时给客体回 RST；
  - Windows 上轮询全部 slirp 套接字，不再只看前 128 个；
  - ICMP 回落成 UDP 时，那些套接字 10 秒过期、最多留 64 个；
  - 宿主侧 TCP 保活（3 秒 / 1 秒 / 5 次），可以用 `ANDROID_EMU_SLIRP_TCP_KEEPALIVE` 改。

## 磁盘和数据 {#storage}

- **数据盘**：`userdata-qemu.img.qcow2` 是 qcow2 覆盖层，压在同目录只读的 `userdata-qemu.img` 上。
- **系统盘**：`system.img.qcow2`、`vendor.img.qcow2` 是覆盖层，底层是根目录里各实例共用的系统镜像，原始镜像不动。[执行桥](./bridge)、InstallerX、Google Play 商店都装在这两层里；`modavd-bridge-backings.json` 记下底层镜像的路径、大小和 SHA-256，底层换了就能认出来。
- cache 分区 66 MB。商店和 KernelSU 的文件在根目录的 `sdk\playstore\`、`sdk\kernelsu\`。
- **扩容**：模拟器开机时直接扩镜像，安卓开完以后管理器用 `resize2fs` 在线扩文件系统。0.36 以前按 16 GB 及以下建的盘只能扩到约 30.4 GB。
- **trim**：客体里 `/sys/block/vdc/queue/discard_max_bytes` 大于 0 才支持。virtio-blk 的 DISCARD 只在数据盘上打开（粒度 64 KiB，一次最多 64 MiB，设 `ANDROID_EMU_USERDATA_NO_DISCARD=1` 可以关）。Windows 文件层把镜像设成稀疏文件，收到 discard 就打洞，宿主上的占用跟着变小；FAT32、exFAT 上不打洞。
- **强行结束**：虚拟盘直写，客体脏页回写改成 2 秒 / 1 秒以后，强行结束时丢的窗口从最多约 34 秒缩到约 5 秒。

各游戏的实例在维护者机器上的实际情况：

| 游戏 | 测试实例内存 | 实例占用硬盘 |
|---|---|---|
| 阴阳师 | 6 GB | 26 GB |
| 明日方舟 | 4 GB | 38 GB |
| 明日方舟：终末地 | 8 GB | 56 GB |
| 重返未来：1999 | 6 GB | 67 GB |
| 崩坏：星穹铁道 | 6 GB | 77 GB |

## 从源码复现 {#build}

下面的做法也适用于 0.53.0 以前的版本：换成对应的 tag、清单和补丁目录（见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/v0.59.0/patches/BASE.md)）。

下面以 `0.53.0` 为例。对应源码总包在 [0.53.0 Release](https://github.com/ModAVD/ModAVD/releases/tag/v0.53.0)，其中 `SOURCES.txt` 说明每个源码文件的来源和用途。从 0.42.0 起构建号就写成版本号 `0.N.0`（`source.properties` 里是 `Pkg.BuildId=0.53.0`）。

全量源码展开约 64 GB，编一次带调试信息约 45 GB。

### 环境

- Windows x86_64；Visual Studio 2022 生成工具 **17.14**，安装 C++ 桌面生成工具、ATL、MFC、Windows 10 SDK 19041 / Windows 11 SDK 22621。
- 开启 Windows 开发人员模式，以便 Git 和 repo 创建符号链接。
- Python 3.12、Git for Windows、[repo 工具](https://gerrit.googlesource.com/git-repo/)。把 Python、Git、repo 放到终端 PATH 中。
- 使用较短的源码根目录，保留足够空间给全部 AOSP 项目、预编译库、构建中间文件和产物。下面用 `$src` 表示自行选择的源码目录，用 `$modavd` 表示 ModAVD 仓库的位置。

下面的命令在 PowerShell 7 中运行。repo 在 Windows 上可通过调用其 Python 启动脚本的 `repo.cmd` 使用；上游说明见源码的 `external/qemu/android/docs/WINDOWS-DEV.md`。

准备好自己的 Git 提交身份。关闭换行转换、开启符号链接和长路径；以下设置只影响当前终端及其子进程：

```powershell
$env:GIT_CONFIG_COUNT = '3'
$env:GIT_CONFIG_KEY_0 = 'core.autocrlf'
$env:GIT_CONFIG_VALUE_0 = 'false'
$env:GIT_CONFIG_KEY_1 = 'core.symlinks'
$env:GIT_CONFIG_VALUE_1 = 'true'
$env:GIT_CONFIG_KEY_2 = 'core.longpaths'
$env:GIT_CONFIG_VALUE_2 = 'true'
```

### 获取确切版本

先克隆 ModAVD 仓库并检出该版本的 Release 标签。记下仓库目录的绝对位置：

```powershell
git clone https://github.com/ModAVD/ModAVD.git
Set-Location ModAVD
git checkout v0.53.0
$modavd = (Get-Location).Path
```

清单在 `manifests/`，源码总包中也有相同文件：

- `manifest-0.53.0.xml` 记录编译时的完整目标提交（每个版本一份 `manifest-<版本>.xml`）。
- `manifest-aosp-base.xml` 把三个补丁仓库换成 AOSP 公开基准，其余项目保持相同。

::: warning 不能直接对目标清单做 repo sync
其中 qemu、gfxstream、Crashpad 的三个本地提交不在 AOSP 服务器上。应以目标清单为版本依据，用配套的公开基准清单完成 `repo init` / `repo sync`，再回放补丁得到目标源码树。
:::

在自己选择的短路径源码目录中运行（先将 `$src` 设为这个目录的绝对路径）：

```powershell
New-Item -ItemType Directory -Path $src
Set-Location $src
repo init -u https://android.googlesource.com/platform/manifest -b emu-main-dev --depth=1
if ($LASTEXITCODE) { throw 'repo init failed' }
Copy-Item "$modavd/manifests/manifest-aosp-base.xml" .repo/manifests/manifest-aosp-base.xml
repo init -u https://android.googlesource.com/platform/manifest -b emu-main-dev -m manifest-aosp-base.xml --depth=1
if ($LASTEXITCODE) { throw 'pinned repo init failed' }
repo sync -c --no-clone-bundle -j4
if ($LASTEXITCODE) { throw 'repo sync failed' }
```

清单中的预编译工具和库也是构建输入，应一并同步。不要用移动中的分支头替代固定 revision。

### 回放补丁

基准、目录、补丁数和各补丁许可证见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)。按文件名排序，使用 `git am --keep-cr`，保留补丁中本来就有的 CR 字节：

```powershell
$series = @(
    @{ Repo = 'external/qemu'; Patches = 'qemu/0.53.0' },
    @{ Repo = 'hardware/google/gfxstream'; Patches = 'gfxstream/0.53.0' },
    @{ Repo = 'external/crashpad'; Patches = 'crashpad/module-version22' }
)
foreach ($s in $series) {
    $repo = Join-Path $src $s.Repo
    git -C $repo switch -c modavd-0.53.0
    if ($LASTEXITCODE) { throw "branch failed: $($s.Repo)" }
    $patches = @(Get-ChildItem (Join-Path "$modavd/patches" $s.Patches) -Filter '*.patch' |
        Sort-Object Name | ForEach-Object FullName)
    git -C $repo am --keep-cr @patches
    if ($LASTEXITCODE) { throw "patch replay failed: $($s.Repo)" }
}
```

补丁的作者已统一。回放会产生不同的提交编号，应比较源码树，而不是要求本地提交编号等于维护者的私有提交。`git -C <仓库> rev-parse 'HEAD^{tree}'` 应与下表相同（ModAVD 仓库 `patches/series.json` 里每个系列的 `tree` 也记着这些树）：

| 仓库 | 补丁目录 | 目标树 |
| --- | --- | --- |
| external/qemu | `qemu/0.53.0` | `84626d9af25f9937b5d7cb6c623648e15f28e5e7` |
| hardware/google/gfxstream | `gfxstream/0.53.0` | `074ec6c70a22e779f5af8e76e6b7d497e2c13fc3` |
| external/crashpad | `crashpad/module-version22` | `0a3c056231f5257034514ae8d83192de388351f0` |

也可以不回放，直接取打好补丁的仓库 [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu)、[ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream)、[ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad) 的 tag `v0.53.0`，源码树就是上表这几个：

```powershell
$tags = @(
    @{ Repo = 'external/qemu'; Url = 'https://github.com/ModAVD/ModAVDQemu.git' },
    @{ Repo = 'hardware/google/gfxstream'; Url = 'https://github.com/ModAVD/ModAVDGfxstream.git' },
    @{ Repo = 'external/crashpad'; Url = 'https://github.com/ModAVD/ModAVDCrashpad.git' }
)
foreach ($t in $tags) {
    $repo = Join-Path $src $t.Repo
    git -C $repo fetch $t.Url v0.53.0
    if ($LASTEXITCODE) { throw "fetch failed: $($t.Repo)" }
    git -C $repo switch -c modavd-0.53.0 FETCH_HEAD
    if ($LASTEXITCODE) { throw "branch failed: $($t.Repo)" }
}
```

其余项目仍应处于目标清单记录的 revision。

### 构建

从同步好的源码根目录开始，使用本版本的预编译库和工具。下面跳过清理、重编预编译库及测试任务，进行 release 构建，并保留增量构建目录。

```powershell
$env:PYTHONUTF8 = '1'
$env:CMAKE_BUILD_PARALLEL_LEVEL = '12' # 不超过 16；按可用内存调低
$env:PATH = "${env:ProgramFiles(x86)}/Microsoft Visual Studio/Installer;$env:PATH"
$out = Join-Path $src 'objs'
$dist = Join-Path $src 'dist'
Set-Location (Join-Path $src 'external/qemu')
python android/build/python/cmake.py --out $out --dist $dist `
  --task-disable clean --task-disable removeleftover --task-disable prebuilts `
  --task-disable ctest --task-disable emugentest --task-disable genentriestest `
  --task-disable coveragereport --task-disable packagesamples `
  --task-disable zipintegrationtests --task-disable integrationtest
if ($LASTEXITCODE) { throw 'build failed' }
```

可直接使用的模拟器目录位于 `$out/distribution/emulator/`，发行归档位于 `$dist/`。

安装成自己的 SDK 时，完整复制 `emulator/`，并将其中 `source.properties` 的 `Pkg.BuildId` 设为相应构建号，例如 `0.53.0`。这里构建的是模拟器程序；adb、系统镜像、实例和游戏数据分别管理。

这套流程使用 manifest 固定的 AOSP 预编译依赖。需要修改、重编或重新链接 Qt、GLib 等第三方库时，源码总包中有对应源码、补丁和构建文件，按 `SOURCES.txt` 以及主包 `LICENSES/NOTICE.txt` 的项目说明处理。
