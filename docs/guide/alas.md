# 用 ALAS 系脚本连 ModAVD

ALAS 系是指 [ALAS](https://github.com/LmeSzinc/AzurLaneAutoScript)（碧蓝航线）和从它发展出来的脚本，例如 [AzurPilot](https://github.com/wess09/AzurPilot)（碧蓝航线）、[SRC](https://github.com/LmeSzinc/StarRailCopilot)（崩坏：星穹铁道）。它们的设置页差不多，对 ModAVD 的支持不一样：

| 脚本 | 截图 | 让脚本自己开关实例 |
|---|---|---|
| AzurPilot | 读共享内存，一张约 1 毫秒 | 可以 |
| ALAS、SRC | 走 ADB，一张 0.2–0.4 秒 | 不行，要先手动开机 |

## 准备 {#prepare}

1. 实例设成 1280×720 横屏：在管理器的实例设置里把分辨率改成 720p，方向用横屏，下次开机生效。这些脚本只认这个分辨率，别的会报「Resolution not supported」后停下。
2. 在管理器里点实例卡片上的「A」标记，复制连接地址，例如 0 号实例是 `127.0.0.1:20001`。下面的「Serial」都填它。

## AzurPilot {#azurpilot}

在「系统设置」的两组「模拟器设置」里：

1. 「模拟器 Serial」填连接地址。
2. 「选择截图方案」选「ModAVD（共享内存）」，或者留在「自动选择最快的」。
3. 「选择控制方案」选「MaaTouch」。
4. 「选择模拟器类型」选「ModAVD」。
5. 「模拟器安装路径」填 ModAVD 的根目录，例如 `D:\ModAVD`。

实例没开时，AzurPilot 会自己在后台把它开起来（不带窗口），要重启模拟器时也只动这一台。想看画面，在管理器里点开这台实例就行。

以前连的是 MuMu 或雷电的，把 Serial、模拟器类型、安装路径和截图方案都改掉，别留旧的。

## ALAS 和 SRC {#alas-src}

先在管理器里把实例开起来，再启动脚本。ALAS 在「Alas设置」里、SRC 在「SRC设置」里，找到「模拟器设置」：

1. 「模拟器 Serial」填连接地址，不要用 `auto`。同一台实例在 ADB 里可能同时列成 `127.0.0.1:20001` 和 `emulator-20000` 两条，用 `auto` 会因为找到多个设备而停下。
2. 「模拟器截图方案」选「自动选择最快的」，脚本会测一遍再定下来。在 ModAVD 上能用的是 `ADB_nc`、`ADB` 和 `uiautomator2`；720p 下我们量到 `ADB_nc` 约 0.2 秒一张，`ADB` 约 0.4 秒。
3. 「模拟器控制方案」选「MaaTouch」。
4. 「模拟器类型」「模拟器实例名称」「模拟器安装路径」不用填，里面没有 ModAVD。

别的截图方案在 ModAVD 上用不了：

- `nemu_ipc` 和 `ldopengl` 是 MuMu、雷电专用的。脚本按端口认模拟器，看到不是它们的端口，会自动改回「自动选择最快的」，所以把 MuMu 路径填成 `mumu-shim` 也不起作用。
- `DroidCast` 和 `aScreenCap` 不支持 Android 17。

想定时跑，可以用命令行开关实例，写进 Windows 的任务计划程序或自己的脚本，例如 1 号实例：

```powershell
D:\ModAVD\tools\modavd.exe start 1
D:\ModAVD\tools\modavd.exe stop 1
```

`start` 等安卓开完机、可以连接了才返回，加 `--window` 带窗口开机。`stop` 先让安卓正常关机，和管理器里的「关机」一样。

## 出问题时

- **连不上，日志里有「No emulator with serial … found」**：实例没开机，或者 Serial 的端口不对。对一下管理器里「A」标记复制出来的地址。
- **「Resolution not supported」**：实例不是 1280×720，照[准备](#prepare)改，改完重开一次机。
- **AzurPilot 提示「无法加载 ModAVDExtras」**：「模拟器安装路径」填的不是 ModAVD 的根目录，或者目录里没有 `extras\modavd_extras.dll`。
