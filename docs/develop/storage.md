# 磁盘和数据

这一页讲一台实例由哪些文件组成、复制和删除怎么做、怎么回收磁盘空间、更新 ModAVD 时动什么不动什么，以及强行结束时会丢多少数据。代码主要在 [ModAVDManager](https://github.com/ModAVD/ModAVDManager) 的 `internal/avd`、`internal/emu`（`clone.go`、`disk.go`、`autogrow.go`、`autotrim.go`）、`internal/update`。

## 根目录和一台实例 {#layout}

```mermaid
flowchart TD
  subgraph root["ModAVD 根目录"]
    SDK["sdk\<br/>emulator\（ModAVD 的模拟器）<br/>platform-tools\、system-images\（下载组件时下载）<br/>playstore\、kernelsu\（可选）"]
    AVD["avd\<br/>mas_#60;i#62;.ini<br/>mas_#60;i#62;.avd\"]
    CFG["mas-avd.json<br/>（每台实例的设置）"]
    OTHER["components\、logs\、shader-cache\、<br/>guest-patches\、tools\"]
  end
  subgraph inst["mas_#60;i#62;.avd\"]
    INI["config.ini"]
    DATA["userdata-qemu.img.qcow2<br/>数据盘（可写）"]
    SYS["system.img.qcow2、vendor.img.qcow2<br/>系统盘覆盖层（装了执行桥才写）"]
  end
  AVD --> inst
  DATA -.->|"底层（只读）"| UB["userdata-qemu.img"]
  SYS -.->|"底层（只读，各实例共用）"| IMG["sdk\system-images\…"]
```

- **数据盘**：`userdata-qemu.img.qcow2` 是 qcow2 覆盖层，压在同目录只读的 `userdata-qemu.img` 上。游戏、登录状态、设置都在这里。
- **系统盘**：`system.img.qcow2`、`vendor.img.qcow2` 是覆盖层，底层是根目录里各实例共用的系统镜像，原始镜像不动。[执行桥](../archive/bridge)、InstallerX、Google Play 商店都装在这两层里；`modavd-bridge-backings.json` 记下底层镜像的路径、大小和 SHA-256，底层换了就能认出来。
- 没有 SD 卡镜像（`hw.sdCard=no`）；cache 分区 66 MB。
- `mas-avd.json` 写法和 AUTO-MAS 一致，两边建的实例可以互相开；每台实例的设置在 `instances.<i>` 下（内存、DPI、执行桥、按应用代理、应用保活、老板键等）。

## 数据盘多大 {#size}

- **自动**（默认）：256 GB，稀疏文件，写多少占多少。64 GB 的盘扩到 256 GB 只多占约 1 GB。
- **手动**：16–512 GB，只能改大。
- 改大分两步：模拟器开机时扩镜像，安卓开完以后管理器用 `resize2fs` 在线扩文件系统。早期按 16 GB 及以下建的盘只能扩到约 30.4 GB。
- 提醒：/data 剩余不到 5 GB 或 10% 时；自动扩盘的实例，宿主盘剩余不到 20 GB 时。

## 复制实例 {#clone}

- 源实例要关着。新实例用最小的空闲编号，端口和 adb 序列号都是新的。
- `config.ini` 照抄，只改 `avd.id`、`avd.name`、显示名；`mas-avd.json` 里这台的设置照抄，去掉新建记录、诊断、老板键这类跟着实例走的状态。
- 磁盘整份复制：覆盖层链里的绝对路径用 `qemu-img rebase -u` 改成相对路径；底层在源目录外的，用 `qemu-img convert` 拍平（系统盘覆盖层除外，它的底层本来就是共用镜像）。
- **安卓设备标识（Android ID、GSF ID）照原样复制**，这是有意的：改了会让游戏掉登录。所以复制出来的实例带着原来的游戏和登录状态。
- 动手前要求剩余空间 ≥ 复制量 + 2 GB；失败或取消时把复制到一半的删掉。

## 删除 {#delete}

实例要关着，并拿到它的全部锁（在跑、在新建、执行桥在装都会报「忙」）。目录直接删，不进回收站：几十 GB 的实例进了同一个盘上的回收站也腾不出空间。删完核对一遍，没删干净就报错。

## 回收磁盘空间 {#reclaim}

客体里删了文件，宿主上的镜像文件不会自己变小。ModAVD 有两条路：

```mermaid
flowchart LR
  subgraph online["开着时：trim"]
    T1["客体 sm idle-maint run<br/>（FITRIM）"] --> T2["virtio-blk DISCARD<br/>（只在数据盘上开）"]
    T2 --> T3["Windows 上给镜像文件打洞<br/>（FSCTL_SET_ZERO_DATA）"]
  end
  subgraph offline["关着时：整理磁盘"]
    C1["qemu-img check"] --> C2["convert 出新文件"]
    C2 --> C3["compare 核对一致"]
    C3 --> C4["原子替换"]
  end
```

- **trim（开着时）**：
  - 开完机、设置做完以后，每台实例 24 小时最多自动请求一次；命令行 `disk <i> trim`、MCP `trim_disk` 也能手动请求。
  - 前提是模拟器支持 discard（客体里 `/sys/block/vdc/queue/discard_max_bytes` 大于 0）。
  - 「成功」只表示请求发出去了，不等客体做完。
  - 模拟器这边：virtio-blk 支持了 DISCARD，只在数据盘上打开（粒度 64 KiB，一次最多 64 MiB，设 `ANDROID_EMU_USERDATA_NO_DISCARD=1` 可以关）。
  - Windows 文件层把镜像设成稀疏文件，收到 discard 就打洞，宿主上的占用跟着变小；FAT32、exFAT 上不打洞。
- **整理磁盘（关着时）**：管理器里点「释放空间」时做，命令行 `disk <i> compact`。
  - 先 `qemu-img check`，估计能省的不到 16 MiB 或占用的 1% 就跳过；
  - 否则 convert 出新文件，compare 核对内容一致，再原子替换。替换成功以前原盘不动。
  - Windows 上要求 NTFS 或 ReFS。

## 更新 ModAVD 时 {#upgrade}

- **换掉**：`sdk\emulator` 整个换，以及包里的其他程序文件；`mas-avd.json` 只改 `components.emulator` 和更新记录。
- **不动**：`avd`（全部实例）、`downloads`、`logs`、`shader-cache`、`guest-patches`，以及 `sdk\` 下除 `emulator` 以外的一切（系统镜像、platform-tools、商店和 KernelSU 文件）。
- 换包时所有实例都要关着。实例里的执行桥文件在下次开机时，如果和新包里的不一样，就更新并冷启动一次。

## 强行结束时会丢多少 {#hard-kill}

- **虚拟盘直写**：模拟器关掉了 virtio-blk 的写缓存（`write-cache=off`），客体写进虚拟盘的数据直接进宿主文件，强行结束 qemu 不会弄坏 qcow2 的元数据。
- **客体脏页回写**：从安卓默认的 30 秒 / 5 秒改成 2 秒 / 1 秒，强行结束时丢的窗口从最多约 34 秒缩到约 5 秒。
- **控制台 kill、结束进程都跳过安卓关机**：sync 之后写的、还在客体页缓存里的会丢。正常关机先 sync 再走安卓关机，见[开机和关机](./boot#stop)。
- **下载盘**（明日方舟这类频繁 fsync 的下载）：强行结束后回到最后一次提交，最多丢约 3 秒的下载进度。
