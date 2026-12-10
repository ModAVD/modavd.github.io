# 画面和截图

这一页讲客体的画面怎么画到宿主显卡上、帧率设置管什么，以及 MAA 这类工具用的共享内存截图是怎么来的。模拟器补丁在 ModAVD 仓库的 `patches/`（qemu、gfxstream），截图库和 MuMu 兼容外壳在 [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras)。

## 渲染路径 {#render}

实例用的是 Android 14（API 34）Google APIs x86_64 镜像，图形走 gfxstream：客体里的编码器把 GLES、Vulkan 调用写进共享的环形缓冲（ASG），宿主上每个渲染上下文一个线程读出来，交给宿主显卡。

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
  POST --> SHM["截图共享内存（见下）"]
```

- 管理器开机固定传 `-gpu host`：GLES 在宿主上转成桌面 OpenGL（WGL），Vulkan 直接调宿主的 Vulkan 驱动。这样也避开了无窗口时自动模式被切成软件渲染。Windows 上不开 GuestAngle。
- **我们在这条路上改的**（gfxstream 补丁约 100 条，下面是主要几类）：
  - **ASTC 纹理**：打开 gfxstream 的 ASTC / ETC2 模拟；Vulkan 路径上把 ASTC 转成显卡能直接用的 BC3。默认只转颜色纹理，开机先查显卡能力，不够就退回解成 RGBA8。`ANDROID_EMU_VK_ASTC_BC3=0` 全部解成 RGBA8，`=1` 全转。
  - **ASG**：渲染线程没活时先空转 200 µs 再睡，少一次唤醒延迟（`ANDROID_EMU_ASG_AWAKE_SPIN_US`，`0` 恢复上游）；销毁上下文时不再在满的通道上卡住。
  - **内存类型**：不缓存的宿主可见内存按缓存方式分配（`ANDROID_EMU_VK_WC_AS_CACHED=0` 关）；管理器开机时隐藏 ReBAR（`ANDROID_EMU_VK_HIDE_REBAR=1`）。
  - **稳定性**：WGL 上下文切换失败不再报成功、排空渲染线程时持锁、遇到不认识的 Vulkan 扩展结构不再让宿主退出（终末地）、客体进程死掉以后清理它的资源等。
  - **内存占用**：暂存缓冲从 16 MB 起按需增长，线程栈只保留不提交。

## 帧率 {#fps}

- 帧率设置写的是 `config.ini` 的 `hw.lcd.vsync`，也就是显示的刷新率，管理器只给 15、30、60 三档，其他值开机时落到往下最近的一档。
- 它同时管两件事：作为启动属性告诉客体合成的节奏；设定宿主上 VsyncThread 的周期。
- 档位只取 30 的约数，是因为锁 30 帧的游戏在别的刷新率下帧间隔会一长一短（比如 45 下 22 ms / 44 ms 交替）。

## 截图共享内存 {#shm}

MAA、MaaFramework、AUTO-MAS 截图不走 adb，而是直接读模拟器进程放在共享内存里的最新一帧，几毫秒一张。

```mermaid
flowchart TD
  P["FrameBuffer::post<br/>（客体合成好的一帧）"] --> RB["异步读回到 PBO<br/>BGRA，三块轮换"]
  RB --> BR["GpuFrameBridge<br/>没有新帧时 41 ms 补一次"]
  BR --> VS["VideoFrameSharer<br/>拷进共享内存"]
  VS --> SHM[("SHM_videmulator#60;控制台端口#62;<br/>24 字节头 + BGRA 像素")]
  SHM --> LIB["截图库 modavd_extras.dll<br/>按 seqlock 读整帧"]
  LIB --> SHIM["MuMu 兼容外壳<br/>external_renderer_ipc.dll"]
  SHIM --> OLDMAA["只认 MuMu 接口的工具<br/>（v6.23.0 以前的 MAA 等）"]
  LIB --> MAA["MAA（「ModAVD」连接配置）"]
  LIB --> OTHER["管理器卡片缩略图、画面弹窗、<br/>直接载入截图库的工具"]
  ADB["对比：adb screencap"] -.->|"客体里由 SurfaceFlinger 截，经 adb 传，<br/>不经过共享内存"| X["调用方"]
```

- **谁打开**：开机后管理器经控制台发 `screenrecord webrtc start`，再让 SurfaceFlinger 重绘一次（不然静止的画面在共享内存里是黑的）。截图库打不开共享内存时也会自己发这条命令。
- **格式**：
  - 共享内存叫 `SHM_videmulator<控制台端口>`，开头 24 字节是宽、高、fps、帧号（各 4 字节）和时间戳（8 字节），后面紧跟宽 × 高 × 4 字节的 BGRA 像素，行从上到下。
  - 尺寸在创建时定死，分辨率变了截图库返回「尺寸变了」，要重开。
  - 头里的 fps 一律写 60，和帧率设置无关。
- **一帧怎么写进去**：拷贝落后一帧。帧号在写像素前加 1（变奇数），写完再加 1（变偶数），也就是 seqlock。
  - 现在默认在渲染线程上同步拷。0.47.0 回归里，无头实例截 3601 次 0 次撕裂；带窗口的还有少量撕裂（截图库 6/3601、外壳 8/3601），比 0.46.0 的拷贝线程（截图库 11/5401、外壳 37/3601）少了约一半。
  - `ANDROID_EMU_SHM_SYNC_COPY=0` 退回拷贝线程。
  - 模拟器日志每分钟记一行拷贝统计。
- **怎么读**：
  - 截图库看到 seqlock 标记（头里 fps 的第 31 位），就等帧号变成偶数再拷，拷完再核对帧号没变才算整帧，最多试 3 次，不行就返回「没准备好」。
  - 旧模拟器没有这个标记，退回「拷前拷后帧号相同」的判断。
  - 截图库用控制台端口找到是哪个模拟器进程，它退出就放掉共享内存，下一台才能按自己的尺寸重建。
- **MuMu 兼容外壳**：
  - 给只认 MuMu 截图接口的工具用（比如 v6.23.0 以前的 MAA；之后的 MAA 选「ModAVD」连接配置，直接载入截图库）。外壳导出同名的几个函数（`nemu_connect`、`nemu_capture_display` 等），里面用截图库读 ModAVD 的共享内存。
  - 编号换端口按 `mas-avd.json` 的 `portBase` 算，也认 MAA 从 `emulator-<端口>` 推出来的号。
  - 输出 RGBA、行从下到上，照 MuMu 的格式。
  - 第一帧还没出来时先交一张黑图，免得 MAA 连接时放弃这条路。
  - 可能撕裂的帧最多重试 10 轮，不交出撕裂帧。
  - 外壳只管截图，点击仍走 adb 或 MaaTouch。怎么配见[旧版 MAA：按 MuMu 配](../guide/maa#mumu)。

## 宿主输入法的通道 {#ime}

- 模拟器补丁注册了一个 goldfish pipe 服务 `modavd_ime`。
- 帧格式是 4 字节小端长度加负载，负载第一个字节是类型：
  - 客体发给宿主：`V` 版本、`F` 焦点编辑框、`R` 光标位置；
  - 宿主发给客体：`C` 上屏、`P` 组字、`E` 结束组字、`K` 按键、`D` 删除。
- Windows 上窗口进入「文字模式」时，Windows 输入法的组字和上屏走这条通道。
- 控制台命令 `ime commit <文本>` 也走它，脚本可以借此打任意语言的文字。
- 客体那边见[整体架构](./architecture#guest)。
