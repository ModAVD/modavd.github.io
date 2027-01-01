# 宿主输入法

**改什么**：[ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) 仓库，Java 写的。它是客体里的无界面输入法 `org.modavd.ime`，把 Windows 输入法打出的文字交给安卓的文本框。

- **通道**：输入法监听抽象本地套接字 `modavd_ime`，窗口程序经实例的私有 adb 连上它，见[画面和截图](./graphics#ime)。安卓 14 实例走模拟器里的管道，见[归档](../archive/classic-engine#graphics)。
- **协议**：[docs/protocol-v1.md](https://github.com/ModAVD/ModAVDHostIME/blob/main/docs/protocol-v1.md)。改协议要宿主和客体一起改。宿主那边有三份：窗口程序在 ModAVD 的 `patches/window/`，管理器在 ModAVDManager 的 `internal/emu/guestime/`（「手机访问」和放大预览用它输入文字），截图库在 ModAVDExtras 的 `src/ime.c`（自动化工具用它输入文字）。只加新的帧类型，不改已有类型的格式，先开 issue 商量。
- <a id="单独下载"></a><a id="官方-apk-的签名证书"></a>**下载**：每一版在 [Releases](https://github.com/ModAVD/ModAVDHostIME/releases)。
- **构建、签名证书、版本、测试 APK**：见仓库的 [README](https://github.com/ModAVD/ModAVDHostIME#readme)。

## 验证

用 `tools\modavd.exe start <编号>` 在后台开机，不要开窗口：输入法同一时间只接受一个连接，有窗口时一直被窗口程序占着。装上测试 APK，运行 `adb -P <端口> -s <设备> shell am start -n org.modavd.ime.testapp/.MainActivity --es focus text`，让文本框获得焦点，然后：

1. 用实例的私有 adb 转发：`adb -P <端口> -s <设备> forward tcp:0 localabstract:modavd_ime`，记下它打印的端口；
2. 在仓库里运行 `python scripts/ime_socket_probe.py <打印的端口> --preedit ni --commit 你`，再用 `adb -P <端口> -s <设备> logcat -d -s ImeTest` 看文本框里的字对不对（中文显示成 `\uXXXX`，「你」是 `\u4f60`）；
3. 再打开模拟器窗口，用 Windows 输入法打一遍。

自己编的 APK 用自己的密钥签名。管理器开机时会把它换回官方版本，除非它的 `versionCode` 更高。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
