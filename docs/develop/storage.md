# 磁盘和数据

这一页讲一台 Android 17 实例由哪些文件组成、数据盘怎么变大、复制和删除怎么做、怎么回收磁盘空间、更新 ModAVD 时动什么不动什么，以及强行结束时会丢多少数据。代码主要在 [ModAVDManager](https://github.com/ModAVD/ModAVDManager) 的 `internal/avd`、`internal/emu/disk`、`internal/emu/clonetree`、`internal/emu/reclaim`、`internal/update`。

安卓 14 实例的文件和做法见[归档](../archive/classic-engine#storage)。

## 根目录和一台实例 {#layout}

```mermaid
flowchart TD
  subgraph root["ModAVD 根目录"]
    SDK["sdk\<br/>emulator\engine-next\（引擎）、emulator\window\（窗口）<br/>platform-tools\、system-images\（下载组件时下载）"]
    AVD["avd\<br/>mas_#60;i#62;.ini<br/>mas_#60;i#62;.avd\"]
    CFG["mas-avd.json<br/>（每台实例的设置）"]
    OTHER["components\、logs\、shader-cache\、<br/>guest-patches\、runtime\、tools\"]
  end
  subgraph inst["mas_#60;i#62;.avd\"]
    INI["config.ini、modavd.toml"]
    DATA["userdata.img.qcow2<br/>数据盘（可写）"]
    UB["userdata.img<br/>空白底盘（稀疏）"]
    KEY["encryptionkey.img.qcow2<br/>密钥盘（可写）"]
    WIN["modavd-keymap.json<br/>modavd-recordings\library.json"]
  end
  AVD --> inst
  DATA -.->|"底层（只读）"| UB
  KEY -.->|"底层（只读，各实例共用）"| IMG["sdk\system-images\…\encryptionkey.img"]
```

- **数据盘**：两个文件配成一对，缺一个都开不了机。`userdata.img` 是引擎第一次开机时建的空白 ext4，按上限的大小建，但是稀疏文件；`userdata.img.qcow2` 是压在它上面的可写层。游戏、登录状态、设置，还有 KernelSU 的模块都在可写层里。
- **密钥盘**：`encryptionkey.img.qcow2` 是很小的可写层，底层是系统镜像里的 `encryptionkey.img`。底层丢了或者换了，实例开不了机，所以每次开机前按 SHA-256 核对。
- **系统盘**：各实例直接只读用 `sdk\system-images\` 里的镜像，没有自己的系统盘文件。`/data` 不加密的实例用 `guest-patches\` 里的一份副本，也是共用的。
- **按键方案和操作录制**：`modavd-keymap.json` 是按键方案，`modavd-recordings\library.json` 是录制库，最多 128 条、8 MiB。
- 没有 SD 卡镜像（`hw.sdCard=no`）。
- `mas-avd.json` 写法和 AUTO-MAS 一致；每台实例的设置在 `instances.<i>` 下（内存、DPI、按应用代理、应用保活、老板键等）。排查用的开关在实例目录的 `modavd.toml`。

## 数据盘多大 {#size}

- **自动**（默认）：256 GB。稀疏文件，写多少占多少。
- **手动**：16–512 GB，只能改大。
- 提醒：/data 剩余不到 5 GB 或 10% 时；自动模式的实例，宿主盘剩余不到 20 GB 时。

改大要先关机、开着 KernelSU，实例所在的盘是 NTFS 或 ReFS，分三步：

1. 保存设置时先预检：格式、后备盘、快照、剩余空间（约为已用的大小加 5%，再加 2 GB）；
2. 下次开机前，管理器用 `qemu-img` 把可写层转出一份副本 `userdata.cmp`，改大、核对内容一致，再替换原文件；
3. 安卓开完以后用 `resize2fs` 在线扩文件系统。

第 2 步没做成而原盘完好时，实例按原来的容量开机，状态里写明为什么没扩成。

## 复制实例 {#clone}

- 源实例要关着。新实例的编号接在现有最大的编号后面，后面没有空位时才补前面的；端口和 adb 序列号都是新的。
- `config.ini` 照抄，只改 `avd.id`、`avd.name`、显示名；`mas-avd.json` 里这台的设置照抄，去掉新建记录、诊断、老板键这类跟着实例走的状态。
- 磁盘整份复制，两台不共用任何可写文件。`userdata.img` 只写有数据的部分，保留空洞；密钥盘连同指向系统镜像的后备关系一起保留。按键方案和操作录制也一起复制。不复制快照、锁文件和引擎每次开机重写的文件。
- Windows 上复制稀疏文件，要先把源文件刷到磁盘，再查哪些部分有数据：刚关机时 NTFS 可能漏报还没写完的部分。刷不下去就停止复制。
- **安卓设备标识（Android ID、GSF ID）照原样复制**，这是有意的：改了会让游戏掉登录。所以复制出来的实例带着原来的游戏和登录状态。
- 动手前要求剩余空间 ≥ 复制量 + 2 GB；失败或取消时把复制到一半的删掉。

## 删除 {#delete}

实例要关着，并拿到它的全部锁（在跑、在新建、在整理磁盘都会报「忙」）。目录直接删，不进回收站：几十 GB 的实例进了同一个盘上的回收站也腾不出空间。删完核对一遍，没删干净就报错。

## 回收磁盘空间 {#reclaim}

客体里删了文件，宿主上的 `userdata.img.qcow2` 不会自己变小，要先 trim 再整理：

```mermaid
flowchart LR
  subgraph online["开着时：trim"]
    T1["客体 sm idle-maint run<br/>（FITRIM）"] --> T2["virtio-blk DISCARD<br/>（只在数据盘上开）"]
    T2 --> T3["qcow2 把这些簇标成空闲"]
  end
  subgraph offline["关着时：整理磁盘"]
    C1["qemu-img check"] --> C2["convert 出新文件"]
    C2 --> C3["compare 核对一致"]
    C3 --> C4["原子替换"]
  end
  T3 --> C1
```

- **trim（开着时）**：
  - 空闲的簇以后写入时重新用，文件不再继续变大，但也不会变小；
  - 开完机以后，每台实例 24 小时最多自动请求一次；命令行 `disk <i> trim`、MCP `trim_disk` 可以手动请求；
  - 「成功」表示请求发出去了，不等客体做完。
- **整理磁盘（关着时）**：命令行 `disk <i> compact`。
  - 先 `qemu-img check`，估计能省的不到 16 MiB 或占用的 1% 就跳过；
  - 否则 convert 出新文件，compare 核对内容一致，再原子替换。替换成功以前原盘不动；
  - 替换前再核对一次，原盘或副本变过就停止，留下副本 `userdata.cmp` 和标记 `userdata.cmp.keep`，`error.details.reason` 是 `compact_image_changed`；
  - 标记还在时，这台实例不能开机、复制和导出。先备份整个实例目录，核对完数据再移走标记；
  - 要求 NTFS 或 ReFS。
- **释放空间**：管理器里的「释放空间」和命令行 `disk <i> reclaim` 把两步连起来做：没开的先无头开机，trim 并等客体做完（最多 5 分钟），关机，整理，原来开着的再开回来。

## 更新 ModAVD 时 {#upgrade}

- **换掉**：`sdk\emulator` 整个换，以及包里的其他程序文件；`mas-avd.json` 只改 `components.emulator` 和更新记录。根目录里有安卓 14 实例的，已经装好的经典引擎保留下来。
- **不动**：`avd`（全部实例）、`downloads`、`logs`、`shader-cache`、`guest-patches`，以及 `sdk\` 下除 `emulator` 以外的一切（系统镜像、platform-tools）。
- 换包时所有实例都要关着。实例里的 KernelSU 模块和 Digitalis 在之后开机时自动更新，见[开机和关机](./boot#modules)。

## 强行结束时会丢多少 {#hard-kill}

- **数据盘直写**：客体看到的数据盘没有写缓存（`write-cache=off`）。每个写请求完成之前，数据和 qcow2 的映射都已经交给 Windows，所以强行结束 qemu 不丢已经完成的写，也不弄坏 qcow2 的元数据。
- **宿主蓝屏或掉电**：引擎不强制 Windows 把数据盘文件落盘。还在 Windows 缓存里的写会丢，包括客体里已经 fsync 过的。
- **客体脏页回写**：从安卓默认的 30 秒 / 5 秒改成 2 秒 / 1 秒，缩短数据留在客体页缓存里的时间。
- **控制台 kill、结束进程都跳过安卓关机**：sync 之后写的、还在客体页缓存里的会丢。正常关机先 sync 再走安卓关机，见[开机和关机](./boot#stop)。
- **下载盘**：明日方舟、终末地这类频繁 fsync 的下载，下载目录放在单独的 ext4 镜像上，每 3 秒提交一次。强行结束后回到最后一次提交，最多丢约 3 秒的下载进度。
