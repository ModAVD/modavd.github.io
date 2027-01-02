# 用 MFW 系工具连 ModAVD

MFW 系是指用 [MaaFramework](https://github.com/MaaXYZ/MaaFramework) 做的工具，例如 M9A、MaaEnd。它们用的界面大多是 MFAAvalonia、MFW-PyQt6 或 MXU，连接方法差不多。用 AUTO-MAS 跑的不用看这一页，照[AUTO-MAS](./automation#auto-mas) 添加就行。

MaaFramework 自己认得 ModAVD：实例开着时，在工具里搜索设备就能找到，ADB 路径、连接地址和截图方式都自动填好。截图和点击走 ModAVD 包里的截图库 `extras\modavd_extras.dll`，不经过 ADB，一张截图一两毫秒。

## 连接

1. 在管理器里把实例开机。分辨率照项目的说明选，没写的 720p、1080p 都行。竖屏游戏选竖的分辨率，比如 720 × 1280。

   0.64.3 以前，竖屏实例的画面在工具里是横躺的。Windows 上的 Android 17 实例（新引擎）更新后关机再开一次就好。Android 14 实例（经典引擎）、Linux 和 macOS 没有改，先用横屏。
2. 在工具里搜索设备，选名字是 `emu-<编号>-ModAVD` 的那一项，例如 1 号实例是 `emu-1-ModAVD`：

   | 界面 | 在哪里搜 |
   |---|---|
   | MFAAvalonia | 主界面顶部，「当前控制器」选安卓的那一项，点设备旁边的「刷新」 |
   | MFW-PyQt6 | 控制器设置里，「控制器类型」选安卓的那一项，点「搜索设备」旁边的刷新 |
   | MXU | 右侧「连接设置」里，「控制器」选安卓的那一项，点「刷新设备」 |

   控制器那一项叫什么由各项目自己定，常见的是「安卓端」「ADB」。
3. 截图方式和触控方式留默认。MFAAvalonia 的「捕获模式」「触控模式」选 `Default`，会用搜索时得到的 ModAVD 专用方式；除了 `EmulatorExtras`，改成别的都会走 ADB。

多开时每台实例各占一项，按编号选。

## 搜不到设备时 {#manual}

- 先确认实例已经开机，管理器里显示「运行中」。
- 工具带的 MaaFramework 要 6.0.0 或更新的版本才认得 ModAVD，先把工具更新到最新版。MFAAvalonia 在「设置 → 软件更新」里能看到「框架版本」。
- 还是搜不到，或者工具带的 MaaFramework 较旧，就手动填（MFAAvalonia 点设备旁边的「自定义」）：
  - ADB 路径：`<ModAVD 根目录>\sdk\platform-tools\adb.exe`
  - ADB 地址：在管理器里点实例卡片上的「A」标记复制，例如 `127.0.0.1:20011`

  手动填的能正常用，只是截图走 ADB，一张要几百毫秒。

## 让工具开关实例 {#start-stop}

用 ModAVD 的命令行 `tools\modavd.exe`。下面以 ModAVD 装在 `D:\ModAVD`、用 1 号实例为例，编号换成你自己的；不想要窗口就去掉 `--window`。

**MFAAvalonia**：在「设置 → 运行设置」里填：

- 「开始前脚本」填 `"D:\ModAVD\tools\modavd.exe" start 1 --window -noWindow`
- 「结束后脚本」填 `"D:\ModAVD\tools\modavd.exe" stop 1 -noWindow`

程序路径要带双引号。`-noWindow` 是 MFAAvalonia 自己的参数，表示不弹命令行窗口。它会等脚本跑完再去连接，`start` 返回时实例已经就绪。

**MXU**：加一个「前置程序」，「程序路径」填 `D:\ModAVD\tools\modavd.exe`，「附加参数」填 `start 1 --window`，打开「等待退出」。

**MFW-PyQt6**：在控制器设置里，「模拟器路径」填 `D:\ModAVD\tools\modavd.exe`，「模拟器参数」填 `start 1 --window`，「等待模拟器启动时间」填 90 秒左右。连不上设备时它才会开机，这段时间里一连上就继续。

::: warning 别让 MFAAvalonia 自己关模拟器
「结束后操作」里的「关闭模拟器」（包括「关闭模拟器和本程序」「重启本程序并关闭模拟器」）不认识 ModAVD：它会按连接地址的端口找到模拟器进程直接结束，安卓里刚写的文件可能丢失。做完要关机，用上面的「结束后脚本」。
:::

MFW-PyQt6 的「退出模拟器」也不认识 ModAVD，选了不会关机。
