# 用 MAA 连 ModAVD

单独装 MAA 的用户，按这一页配。用 AUTO-MAS 的不用看，AUTO-MAS 会自动配好。

MAA 从 v6.23.0 起有「ModAVD」连接配置：截图由 ModAVD 包里的截图库 `extras\modavd_extras.dll` 直接读模拟器的共享内存，不经过 adb，一张一两毫秒；点击可以交给同一个库（「ModAVD 触控」），也可以用 MaaTouch。MAA 自己的说明见[连接设置 · ModAVD 截图增强模式](https://docs.maa.plus/zh-cn/manual/connection.html#modavd-截图增强模式)。

## 准备

- MAA 更新到 v6.23.0 或更新的版本。还在用更早的 MAA，见[旧版 MAA：按 MuMu 配](#mumu)。
- 先把要连的实例开机，或者照[让 MAA 开关实例](#start-stop)让 MAA 来开。

## 设置

在 MAA 的「设置 → 连接设置」里：

1. 「连接配置」选「ModAVD」。实例开着时，也可以打开「自动检测连接」，让 MAA 自己找正在运行的 ModAVD 实例。
2. 「ModAVD 根目录」填 ModAVD 的根目录，就是 `ModAVD.exe` 所在的文件夹，例如 `D:\ModAVD`；也可以点「选择」。目录里要有 `extras\modavd_extras.dll`，ModAVD 的包里自带。
   - 留空的话，MAA 只用 adb 截图，慢得多。
3. 「连接地址」填这台实例的 adb 地址 `127.0.0.1:<端口>`：在管理器卡片配置行右端的「ADB」上点一下就复制下来（列表视图里直接写着）。默认是 `20001 + 10 × 编号`，0 号是 `127.0.0.1:20001`，1 号是 `127.0.0.1:20011`；根目录改过端口段的，以管理器显示的为准。不用填实例编号。
4. 「ADB 路径」填 `<ModAVD 根目录>\sdk\platform-tools\adb.exe`。
5. 「触控模式」选「ModAVD 触控（实验功能）」或「MaaTouch（实验功能）」。默认的 Minitouch 在 ModAVD 上用不了。
   - 「ModAVD 触控」由截图库经模拟器控制台把点击直接发到模拟器的虚拟触屏，安卓里不用跑 MaaTouch；截图库用不了时，MAA 自动改用 MaaTouch。

## 让 MAA 开关实例 {#start-stop}

MAA 可以在开始任务前把实例开起来、做完以后关掉，用的是 ModAVD 的命令行 `tools\modavd.exe`。下面以 ModAVD 装在 `D:\ModAVD`、用 1 号实例为例，编号换成你自己的。

推荐用「设置 → 运行设置」里的两个脚本：

- 「开始前脚本」填 `"D:\ModAVD\tools\modavd.exe" start 1 --window -noWindow`
- 「结束后脚本」填 `"D:\ModAVD\tools\modavd.exe" stop 1 -noWindow`

几点说明：

- 程序路径要带双引号，不带的话 MAA 会把后面的参数当成文件名的一部分。
- `-noWindow` 是 MAA 自己的参数，表示不弹命令行窗口，不会传给 `modavd.exe`。
- MAA 等脚本跑完才往下走。`start` 要等安卓开完、开机后的设置做完才返回，所以开机成功时，MAA 去连的时候实例已经就绪，不用估等待时间。MAA 不看脚本的结果，开机失败或超时它也照样去连；这时连不上，就在命令行里手动跑一次同样的 `start` 看报错。实例已经开着时，`start` 不会重新开机，只把每次开机都做的设置再做一遍。
- 带 `--window` 是带窗口开机，能看着它跑；不带就是无头开机，不开窗口，截图和点击照样能用。实例已经无头开着时，带 `--window` 的 `start` 会报错，不影响 MAA 接着连。
- `stop` 先让安卓正常关机，和管理器里的「关机」一样。
- 想在手动点「停止」时也关机，勾上「手动停止时启用上述脚本」。

也可以填「设置 → 启动设置」：

- 「模拟器路径」填 `D:\ModAVD\tools\modavd.exe`。
- 「附加命令」填 `start 1 --window`，不要窗口就去掉 `--window`。不用加 `--launch`：MAA 的「开始唤醒」自己会打开游戏。
- 「等待模拟器启动时间（秒）」要比开机实际用的时间长一些，比如 90。MAA 拉起 `modavd.exe` 后不等它做完，干等这么多秒就去连，等短了会连不上。
- 再在「连接设置」里勾上「ADB 连接失败时尝试启动模拟器」：MAA 连不上时才按上面的路径和参数开机，等完再连。「启动 MAA 后自动开启模拟器」只在刚打开 MAA 时开一次，不是同一个开关。
- 开机时会弹出 `modavd.exe` 的命令行窗口显示进度，开完自己关掉。

::: warning 别让 MAA 自己关模拟器
任务列表下面「完成后」里的「退出 模拟器」不认识 ModAVD：它会按连接地址的端口找到模拟器进程直接结束，不先 sync，安卓里刚写的文件可能丢失。做完要关机，用上面的「结束后脚本」。
:::

## 确认生效

- 在「连接设置」里点「截图测试」，选中的截图方式是 `ModAvdExtras`，耗时一两毫秒。
- 填了根目录、截图却没走截图库时，MAA 会提示「ModAVD 截图增强未生效」并停下任务。

## 出问题时

- MAA 提示所选根目录里没有 `extras\modavd_extras.dll`：「ModAVD 根目录」要填 `ModAVD.exe` 所在的那一层，不是里面的 `tools` 或 `sdk`。
- 提示「ModAVD 截图增强未生效」：多半是「连接地址」的端口不对，或者实例没开。地址要填 adb 端口，就是管理器里「ADB」复制出来的那个，不是控制台端口。
- 截图正常、点击没反应：「触控模式」换成「MaaTouch（实验功能）」试试。
- 明日方舟 B 服每次快登录进去时被 MAA 关掉重开：B 服点 START 后先跳 B 站自动登录，游戏再自己登录。这一段 MAA 只能干等，又最吃 CPU，电脑一忙就超出 MAA 的等待。我们在 16 核的电脑上边玩 PC 游戏边量，这一段 2 核的实例要 34–46 秒，4 核要 27–31 秒，MAA 大约只等 29 秒。
  - 跑 B 服的实例至少给 4 核，电脑上还开着别的重活时给 6 核。在管理器里改这台实例的核数。
  - 核数是这台实例最多能同时用几个核，不是把这些核从电脑上划走：游戏不忙时，别的程序照样用这些核；明日方舟启动时实际也只用到两三个核。所以 6 核 12 线程的电脑给实例 6 核也没问题。
  - 跑日常时别同时玩 PC 游戏，也别让第二台模拟器同时跑 MAA。

## 旧版 MAA：按 MuMu 配 {#mumu}

MAA v6.23.0 以前没有「ModAVD」连接配置，可以借 ModAVD 带的 MuMu 兼容外壳 `<ModAVD 根目录>\mumu-shim\`：MAA 会到「MuMu 安装路径」下加载 `shell\sdk\external_renderer_ipc.dll`，所以在 MAA 里按 MuMu 配，截图也走 ModAVD 的共享内存。点击走 MaaTouch，外壳不管输入。

在 MAA 的「设置 → 连接设置」里，按顺序：

1. 「连接配置」选「MuMu 模拟器」。
2. 关掉「自动检测连接」。不关，MAA 会把连接地址改回 MuMu 的。
3. 勾上「启用 MuMu 截图增强」，在弹出的提示里点确定。
   - 「启用 MuMu 触控增强」不要勾。
4. 「MuMu 安装路径」填 `<ModAVD 根目录>\mumu-shim`，例如 `D:\ModAVD\mumu-shim`。
   - 路径下没有 `shell\sdk\external_renderer_ipc.dll` 时，MAA 会拒绝这个路径。
   - 勾上截图增强时 MAA 可能已按注册表填了真 MuMu 的路径，改成上面这个。
5. 勾上「MuMu 网络桥接模式」，在警告里点「确认」，再填「实例编号」：这台实例的控制台端口，就是连接地址的端口减 1，比如连接地址是 `127.0.0.1:20041`，就填 `20040`。
   - 不勾的话，MAA 会按连接地址的端口去推 MuMu 的实例号，推出来是错的，截图会失败。
   - 填实例的编号（0、1、2……）也认。鼠标停在管理器卡片的实例名上能看到编号。
6. 「触控模式」选「MaaTouch（实验功能）」。
7. 「连接地址」和「ADB 路径」照上面[设置](#设置)的第 3、4 步填。

填好以后大致是这样（右下角是 MAA 的连接设置：ModAVD 装在 `D:\ModAVD`，连 4 号实例；点「截图测试」，选中的是 MumuExtras，6 ms）：

![MAA 按 MuMu 配，连 ModAVD 4 号实例](/images/maa-mumu-shim.webp)

连上以后，`<ModAVD 根目录>\mumu-shim\avdshim.log` 里有 `connect index=<编号> port=<端口>`，「截图测试」选中的是 MumuExtras。不对的话：

- `avdshim.log` 里写 `shared memory unavailable`：多半是「实例编号」填错了，或者实例没开。先看编号。
- MAA 提示找不到 `external_renderer_ipc.dll`：检查 `<ModAVD 根目录>\mumu-shim\shell\sdk\` 里有没有这个文件。
- 连接地址总被改回去：确认「自动检测连接」已关。
