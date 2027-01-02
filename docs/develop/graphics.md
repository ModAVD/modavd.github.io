# 画面和截图

这一页讲 Android 17 实例的画面怎么画到宿主显卡上、怎么到窗口里，刷新率设置管什么，以及 MAA 这类工具用的共享内存截图是怎么来的。引擎的补丁在 ModAVD 仓库的 `patches/engine/`（goldfish、gfxstream），窗口程序的在 `patches/window/`，截图库和 MuMu 兼容外壳在 [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras)。

安卓 14 实例的渲染路径见[归档](../archive/classic-engine#graphics)。

## 渲染路径 {#render}

客体里只有 Vulkan 这一条路：GLES 调用先在客体里由 ANGLE 翻成 Vulkan，再和游戏自己的 Vulkan 调用一起，经共享的环形缓冲（ASG）送到宿主，由 gfxstream 交给宿主的 Vulkan 驱动。

```mermaid
flowchart TD
  subgraph guest["客体安卓"]
    G1["游戏的 GLES 调用"] --> ANGLE["ANGLE<br/>翻成 Vulkan"]
    G2["游戏的 Vulkan 调用"] --> ENC["客体 Vulkan 驱动<br/>vulkan.ranchu.so"]
    ANGLE --> ENC
    SF["SurfaceFlinger<br/>（合成交给宿主）"]
  end
  ENC --> ASG["ASG 环形缓冲<br/>virtio-gpu"]
  SF --> ASG
  subgraph host["宿主：qemu 进程"]
    ASG --> RT["gfxstream 的渲染线程<br/>每个客体图形线程一个"]
    RT --> VK["宿主 Vulkan 驱动"]
    VK --> CB["合成好的主屏画面"]
    CB --> DISP["goldfish 的显示管线<br/>读回内存，分给各个读者"]
  end
  DISP --> WIN["窗口 fishtank.exe<br/>像素走共享内存，帧信息走 gRPC"]
  DISP --> SHM["截图共享内存（见下）"]
```

- **硬件和软件渲染**：由 `modavd.toml` 的 `[emulator]` 下 `next_render_mode` 定，没写或写 `"auto"` 时看 `config.ini` 的 `hw.gpu.mode`。硬件渲染（`"hardware"`，`config.ini` 里是 `host`）用显卡；软件渲染（`"software"`）用随包的 lavapipe，全靠 CPU，游戏会很卡。没有可用的显卡驱动时也会落到 lavapipe。
- **软件渲染的提醒**：管理器在首次初始化、换了渲染设置，或以前没读到过渲染器时，从 `dumpsys SurfaceFlinger` 的 Vulkan 设备名认出渲染器，是软件渲染就警告。改了 GPU 厂商或名称的实例不读。
- **窗口**：`fishtank.exe` 连到引擎的 gRPC，像素由引擎直接写进共享内存，gRPC 只传帧信息。窗口用显卡把画面缩放到实际像素再显示（D3D11 加 DirectComposition），标题栏、菜单仍由 Qt 画。显卡出错、远程桌面，或有提示盖在画面上时，画面退回由 Qt 用 CPU 画。`[emulator]` 下写 `next_window_gpu = "off"` 固定用 CPU，下次打开窗口生效。窗口日志里 `Window picture:` 一行写着用的是哪种和原因。窗口最小化、被藏起来或锁屏时不再接收画面。
- **画面方向**：窗口经实例的私有 adb 读取。adb 断开后按最后确认的方向继续显示和触摸，连上后重新确认；第一次读到方向之前不接受触摸。
- **合成**：默认由宿主拼合各个图层。怀疑花屏和它有关时，在实例的 `modavd.toml` 的 `[emulator]` 下写 `next_host_composer = "off"`，冷启动后改由安卓自己合成。

我们在这条路上改的，按用处分：

| 改了什么 | 说明 |
|---|---|
| 隐藏 ReBAR | 独立显卡上，「显存且主机可见」的内存对安卓只报成显存，避免游戏往显存里逐点写。管理器开机时总带 `ANDROID_EMU_VK_HIDE_REBAR=1` |
| 渲染线程少睡眠 | 指令读空以后先空转 200 微秒再睡，少一次唤醒。`next_gpu_low_latency = "off"` 关掉，下次开机生效 |
| ASTC 纹理 | 默认存成 BC7，少占显存。`next_texture_compression = "off"` 退回 RGBA8，下次开机生效。细节见表后 |
| 描述符批量更新 | 开机参数打开 `VulkanBatchedDescriptorSetUpdate`，少掉大量客体和宿主之间的同步往返 |
| 占用 | Vulkan 暂存区按需增长，线程栈只保留不提交，大块缓冲用完归还，NVIDIA 上推迟分配图像内存 |
| 画面正确性 | 按客体交出时的布局合成（AMD 花屏），修正对话框背后的遮罩过暗 |
| 进程退出 | 游戏被强杀后能正常清理它的渲染线程，不留空转 |

ASTC 纹理存成 BC7：

- **占多少**：每像素 1 字节，RGBA8 要 4 字节。
- **哪些会转**：LDR 的 SRGB 和 UNORM 格式，块大小不限。只转二维、单层、单采样、只用来采样的纹理，总像素不超过 8192×8192。其余的解成 RGBA8；显卡缺少需要的功能时，全部解成 RGBA8。
- **怎么转**：按 2048×2048 一块拆开，每块一次 dispatch，显卡在两块之间能切去做别的。
- **代价**：游戏每帧都改大图集的一小块时，每次都要把那一级 mip 整个重转，比 RGBA8 慢（[ModAVD#1076](https://github.com/ModAVD/ModAVD/issues/1076)）。
- **看用的是哪种**：模拟器日志里 `ASTC BC3 mode` 后面的数字是这次开机实际用的，`0` 是 RGBA8，`2` 只把 SRGB 转成 BC3，`3` 是默认的 BC7。显卡用不了 BC7 时是 `0`，同一行写着缺什么。

上面这些 `next_` 开关写在实例 `modavd.toml` 的 `[emulator]` 下。`next_window_gpu`、`next_gpu_low_latency` 和 `next_texture_compression` 只有 Windows 上有，由管理器换成环境变量，交给引擎或窗口，对照表在管理器的 [`next_env.go`](https://github.com/ModAVD/ModAVDManager/blob/main/internal/instsettings/next_env.go)。启动器只把它认识的变量交给 QEMU，新加开关时要同时改 goldfish 的 `env_passthrough_device.cc`。

## 刷新率 {#fps}

- 设置写进 `config.ini` 的 `hw.lcd.vsync`，也就是虚拟屏幕的刷新率。可选的档位是 `internal/engine/engine.go` 里的 [`NextFPSChoices`](https://github.com/ModAVD/ModAVDManager/blob/main/internal/engine/engine.go)，默认 60 Hz。
- 高于 60 Hz 时，管理器在开机后把安卓的最低和峰值刷新率都设成这个值，并关掉「按内容匹配帧率」，不然安卓仍按约数渲染。调回 60 Hz 或更低时恢复原来的设置。
- 锁帧的游戏，刷新率设成锁帧上限的整数倍，帧间隔才均匀：锁 30 帧的游戏在 45 Hz 下会 22 ms、44 ms 交替。

## 截图共享内存 {#shm}

MAA、MaaFramework、AUTO-MAS 截图不走 adb，而是直接读引擎放在共享内存里的最新一帧，几毫秒一张。

```mermaid
flowchart TD
  D["goldfish 的显示管线<br/>主屏的一帧"] --> VS["VideoShareWriter<br/>转成 BGRA，每秒最多 30 帧"]
  VS --> SHM[("SHM_videmulator#60;控制台端口#62;<br/>24 字节头 + BGRA 像素")]
  SHM --> LIB["截图库 modavd_extras.dll<br/>按 seqlock 读整帧"]
  LIB --> MAA["MAA（「ModAVD」连接配置）"]
  LIB --> OTHER["管理器卡片缩略图、画面弹窗、<br/>直接载入截图库的工具"]
  LIB --> SHIM["MuMu 兼容外壳<br/>external_renderer_ipc.dll"]
  SHIM --> OLDMAA["只认 MuMu 接口的工具<br/>（v6.23.0 以前的 MAA 等）"]
```

- **谁打开**：开机参数里的 `-share-vid`，从开机一直开着，无头也有。
- **格式**：
  - 共享内存叫 `SHM_videmulator<控制台端口>`，开头 24 字节是宽、高、fps、帧号（各 4 字节）和时间戳（8 字节），后面紧跟宽 × 高 × 4 字节的 BGRA 像素，行从上到下；
  - 画面不旋转，按虚拟屏幕本来的方向。0.64.3 起，Windows 新引擎竖屏实例的虚拟屏幕本身就是竖的。Linux 和 macOS 上仍是横的，由安卓转成竖屏，所以拿到的画面横躺。应用自己转了方向时，在哪个系统上都是横躺的；
  - 分辨率变了会重建这块内存，截图库返回「尺寸变了」，要重开。
- **一帧怎么写进去**：写像素前帧号加 1（变奇数），写完再加 1（变偶数），也就是 seqlock。画面变得比每秒 30 帧快时，中间的帧跳过，最后一帧一定会写进去，所以动画停下以后拿到的是停住的画面。
- **怎么读**：
  - 截图库看到 seqlock 标记（头里 fps 的第 31 位），就等帧号变成偶数再拷，拷完核对帧号没变才算整帧，最多试 3 次，不行就返回「没准备好」；
  - 截图库用控制台端口找到是哪个引擎进程，它退出就放掉共享内存，下一台才能按自己的尺寸重建。
- **点击**：截图库经模拟器控制台的 `event send` 发多点触控，直接到主屏的虚拟触屏，不经 adb，客体里也不用装东西。
- **MuMu 兼容外壳**：
  - 给只认 MuMu 截图接口的工具用。外壳导出同名的几个函数（`nemu_connect`、`nemu_capture_display` 等），里面用截图库读 ModAVD 的共享内存；
  - 编号换端口按 `mas-avd.json` 的 `portBase` 算，也认 MAA 从 `emulator-<端口>` 推出来的号；
  - 输出 RGBA、行从下到上，照 MuMu 的格式；第一帧还没出来时先交一张黑图，免得 MAA 连接时放弃这条路；可能撕裂的帧最多重试 10 轮，不交出撕裂帧；
  - 外壳只管截图，点击走 adb 或 MaaTouch。怎么配见[用 MAA 连 ModAVD](../guide/maa)。

## 宿主输入法的通道 {#ime}

- 客体里的输入法 `org.modavd.ime` 监听抽象本地套接字 `modavd_ime`，不开 TCP 端口，只接受 shell 和 root 连进来。
- 窗口程序经这台实例的私有 adb 连上它。连上以后先核对套接字的持有者确实是这个输入法，对不上就不发任何文字。
- 客体告诉窗口焦点是不是文本框、光标在哪；是文本框时窗口进入「文字模式」，把 Windows 输入法的组字和上屏发过去。不在文字模式时，按键照常直达应用。
- 帧格式见 [protocol-v1.md](https://github.com/ModAVD/ModAVDHostIME/blob/main/docs/protocol-v1.md)，客体那边见[宿主输入法](./ime)。
