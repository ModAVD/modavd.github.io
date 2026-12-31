# 和官方模拟器有什么不同

ModAVD 用 Google 新一代的 Android Emulator（goldfish 启动器、QEMU 11、gfxstream、libslirp）加上自己的补丁。下面只列用起来感觉得到的。逐个补丁见 ModAVD 仓库的 [`patches/engine/`](https://github.com/ModAVD/ModAVD/tree/main/patches/engine)，窗口程序的见 [`patches/window/`](https://github.com/ModAVD/ModAVD/tree/main/patches/window)，每一版的改动见 [Release 说明](https://github.com/ModAVD/ModAVD/releases)。

## 不往外发东西

模拟器不上传使用统计和崩溃报告，开机不检查更新，也不下载特性开关。崩溃转储只存在本机。详见[隐私](./privacy)。

## 不怕强行结束

- 强行结束模拟器进程时，安卓已经写完的数据不会丢，虚拟磁盘也不会坏。电脑断电或蓝屏时，还没写进硬盘的数据仍可能丢失。
- 电脑整体卡住半分钟左右时，模拟器不会自己退出，恢复后接着运行，只记日志、存一份转储。
- 注销、重启或关闭 Windows 时，还开着的实例会先同步数据，再让安卓关机。

## 少占内存和磁盘

- 安卓里释放的内存会还给 Windows。
- 图形暂存缓冲按需增长，线程栈用到才提交，每台实例少占约 0.5 GB 提交内存。
- 新建大容量数据盘时，文件系统自己占的空间少得多：256 GB 的盘从 4 GB 降到 256 MB。
- 安卓里删掉的文件，空间能还给电脑，见[释放空间](./faq#reclaim)。
- 已有的数据盘可以改大，游戏数据不动。
- 一次写盘里相邻的小块合并成一次交给 Windows；读镜像失败时报错，不再当成读到全零；建数据盘时空间不够会停下来，腾出空间后可以重试。

## Windows 虚拟机监控程序平台（WHPX）

- 修了暂停和恢复时客体时钟不同步的问题，以及在安卓里重启时模拟器可能直接退出的问题。
- 给安卓报告不变 TSC，避免一部分电脑上安卓改用慢时钟、加载慢好几倍。`next_cpu_invariant_tsc = "off"` 关掉。
- Windows 10 上保留 XSAVE / AVX 指令集。`next_cpu_xsave = "off"` 关掉。

## 网络

- 同时打开的联网连接超过 64 个时，每个连接都能收到数据。
- 连接被对方拒绝时，应用几秒内就知道，不用等到超时。
- 对方失联的连接约 8 秒后断开，应用能尽快重试。

## 图形（gfxstream） {#graphics}

- 独立显卡上，不让游戏直接写显存里能被 CPU 访问的那一块（ReBAR），避免有的游戏每次写都要等显卡。用管理器或命令行开机时这一项总是打开。
- 读图形命令的线程没活时先等 200 微秒再睡，安卓里的图形线程少发很多唤醒通知，少占 CPU。`next_gpu_low_latency = "off"` 关掉。
- ASTC 贴图默认存成显卡直接支持的 BC7 格式，贴图多的游戏少占很多显存；显卡不支持时自动不用。贴图颜色或细节不对时，用 `next_texture_compression = "off"` 关掉。细节见[画面和截图](../develop/graphics#render)。
- 修了 AMD 显卡上切换画面时的彩色噪点、部分安卓对话框背后过暗，以及几处 Vulkan 应用让模拟器崩溃或卡死的问题。

画面异常时先试哪个，见[常见问题](./faq#graphics)。本页的开关都写在实例的 `modavd.toml` 里，步骤见[改开关](./faq#env)。

## 截图和触控

画面写进一块共享内存，MAA 这类工具不经过 adb 就能取到，一两毫秒一张；点击也能直接送到模拟器的触摸屏。用法见[接入自动化工具](./automation)。

## 窗口和桌面

- 换了自己的窗口：标题栏上有应用标签，有全屏、按键映射和宏，可以直接用 Windows 的输入法打字，见[模拟器窗口](./window)。
- 窗口里的安卓画面由显卡缩放和显示，少占 CPU。`next_window_gpu = "off"` 改回由 CPU 画。用 OBS 录窗口要改一下采集方式，见[录制窗口](./window#record)。
- 安卓的桌面换成直接列出应用的[应用列表桌面](./install#home-screen)。
- 开机时加载 KernelSU，用来做需要 root 的设置，默认不给应用 root，见[KernelSU 和 root](./next-engine#kernelsu)。

## 输入法 {#ime}

宿主输入法让你在模拟器窗口里直接用 Windows 的输入法打字，怎么用、怎么装上见[用电脑的输入法打字](./window#ime)。
