# 常见问题

## 开着带反作弊的游戏时开不了机 {#anti-cheat}

Windows 拒绝创建虚拟机时（模拟器日志里是 `WHPX: Failed to setup partition, hr=80070005`），开机的报错会说明原因：多半是电脑上开着带内核级反作弊的游戏（比如用 EA AntiCheat 的），或者安全软件在拦。

- 先退出这个游戏，它的反作弊后台服务还在的话也关掉，再开机，不用重启电脑。
- 没开这类游戏的，看看安全软件有没有拦着虚拟化。
- 命令行 `--json` 的错误里，`details.reason` 是 `hypervisor_access_denied`。

## 下载组件出错时 {#components-failed}

管理器里失败时，「组件」页显示「下载未完成」和原因，可以点「继续下载」或「更换下载源」。命令行会把同样的原因打印出来。

| 提示 | 怎么办 |
|---|---|
| 路径里有中文或其他非英文字符 | 把整个文件夹挪到纯英文路径下，再运行 |
| 这里没有 sdk\emulator\emulator.exe | Release 压缩包没解压完整，重新解压，在解压出来的文件夹里运行 |
| 磁盘空间不够 | 换一块空间更大的盘 |
| 取不到许可协议全文 / 所有镜像都没下成 | 检查网络后重试；已下的部分会保留。也可以换一个下载源 |
| 下载源这次给的许可协议和你在管理器里同意的那份不一样 | 什么也没有下载。重新点「下载组件」，读一遍现在的全文再同意 |

**0.54.0 起**不再提供 Android 14 镜像下载。已有经典实例需要的镜像如果缺失或损坏，「下载组件」不会重新下载它，也不会换成 Android 17。下方的 Android 14 文件说明只适用于 0.53.0 的经典引擎。

在 0.53.0 用经典引擎、下载太慢或总是失败时，可以用浏览器或下载工具手动下载下面两个文件，**文件名不变**放进文件夹里的 `downloads\`，再点「补全组件」或运行 `tools\modavd.exe components fetch`。它仍要联网取一次许可协议，然后会校验这两个文件，通过就直接用。装好后会删掉 `downloads\` 里的这两个压缩包。

| 文件 | 地址 | SHA-1 |
|---|---|---|
| `platform-tools_r37.0.1-win.zip` | `https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip` | `e03e78b1d80b396f1c3358e31251cb31740e1110` |
| `x86_64-34_r14.zip` | `https://dl.google.com/android/repository/sys-img/google_apis/x86_64-34_r14.zip` | `e0f6c9a0691aa27bd597d0deb1bcfdc943ac8ca7` |

把 `dl.google.com/android/repository/` 换成 `googledownloads.cn/android/repository/` 也能下到同样的文件。

## 碧蓝航线一更新就反复提示重试 {#azur-lane-update}

如果游戏能检查版本，但按「确定」后马上出现「部分文件下载失败」，先看安卓的**默认网络**。Wi-Fi 开关打开不等于已经连接；连上 `AndroidWifi` 也不等于系统已验证联网。

在 ModAVD 根目录打开 PowerShell。下例的实例编号是 `1`，按实际情况替换：

```powershell
.\tools\modavd.exe shell 1 dumpsys connectivity
.\tools\modavd.exe shell 1 logcat -d -v threadtime | Select-String '\bNetworkMonitor/[0-9]+\s*:.*\bPROBE_(HTTP|HTTPS)\b'
.\tools\modavd.exe shell 1 settings get global captive_portal_https_url
```

在 `dumpsys connectivity` 里记下 `Active default network` 后面的编号。比如输出是 `Active default network: 103`，就只看日志里 `NetworkMonitor/103` 的最新探测记录；如果显示 `none`，先让安卓连上网络再查。经典 Android 14 实例上，如果这个网络显示 `PARTIAL_CONNECTIVITY`，且它的 HTTP 探测成功、默认 HTTPS 探测失败，单纯重新连接 Wi-Fi 或反复点「重试」可能没用。若最后一条命令返回 `null`（没自定义地址），可以试用 [Android 14 在 MCC 460 的默认 HTTPS 探测地址](https://android.googlesource.com/platform/packages/modules/NetworkStack/+/refs/heads/android14-release/res/values-mcc460/config.xml)：

```powershell
.\tools\modavd.exe shell 1 settings put global captive_portal_https_url https://connectivitycheck.gstatic.cn/generate_204
```

在安卓设置里断开并重新连上 `AndroidWifi`。再运行前两条诊断命令，按当前的默认网络编号核对（重连后编号可能变了）。确认这个网络的新 HTTPS 探测返回 204，且网络显示 `VALIDATED` 后，再回游戏试一次。有一台 0.47.1、Android 14 经典实例用 vivo 版碧蓝航线复测，下载从立即报错变成了正常推进。这个办法只改这台实例的探测地址，不关闭 HTTPS 验证；不适用于所有下载失败，没在新引擎验证。

如果没有改善，恢复默认值，然后重连网络：

```powershell
.\tools\modavd.exe shell 1 settings delete global captive_portal_https_url
```

## 别的页面里的常见问题 {#elsewhere}

- [按应用走代理的常见问题](./app-proxy#faq)
- [用 MAA 连 ModAVD 的「出问题时」](./maa#出问题时)
- [杀毒软件误报怎么办](./false-positive)