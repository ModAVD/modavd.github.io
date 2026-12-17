# 常见问题

## 开着带反作弊的游戏时开不了机 {#anti-cheat}

Windows 拒绝创建虚拟机时（模拟器日志里是 `WHPX: Failed to setup partition, hr=80070005`），开机的报错会说明原因：多半是电脑上开着带内核级反作弊的游戏（比如用 EA AntiCheat 的），或者安全软件在拦。

- 先退出这个游戏，它的反作弊后台服务还在的话也关掉，再开机，不用重启电脑。
- 没开这类游戏的，看看安全软件有没有拦着虚拟化。
- 命令行 `--json` 的错误里，`details.reason` 是 `hypervisor_access_denied`。

## 补全组件出错时 {#components-failed}

管理器里失败时，那一项下面写出原因，按钮变成「重试」。命令行会把同样的原因打印出来。

| 提示 | 怎么办 |
|---|---|
| 路径里有中文或其他非英文字符 | 把整个文件夹挪到纯英文路径下，再运行 |
| 这里没有 sdk\emulator\emulator.exe | Release 压缩包没解压完整，重新解压，在解压出来的文件夹里运行 |
| 磁盘空间不够 | 换一块空间更大的盘 |
| 取不到许可协议全文 / 所有镜像都没下成 | 检查网络后重试；已下的部分会保留。也可以换一个下载源 |
| 下载源这次给的许可协议和你在管理器里同意的那份不一样 | 什么也没有下载。重新点「补全组件」，读一遍现在的全文再同意 |

**下一版**不再提供 Android 14 镜像下载。已有经典实例需要的镜像如果缺失或损坏，「补全组件」不会重新下载它，也不会换成 Android 17。下方的 Android 14 文件说明只适用于 0.53.0 的经典引擎。

在 0.53.0 用经典引擎、下载太慢或总是失败时，可以用浏览器或下载工具手动下载下面两个文件，**文件名不变**放进文件夹里的 `downloads\`，再点「补全组件」或运行 `tools\modavd.exe components fetch`。它仍要联网取一次许可协议，然后会校验这两个文件，通过就直接用。装好后会删掉 `downloads\` 里的这两个压缩包。

| 文件 | 地址 | SHA-1 |
|---|---|---|
| `platform-tools_r37.0.1-win.zip` | `https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip` | `e03e78b1d80b396f1c3358e31251cb31740e1110` |
| `x86_64-34_r14.zip` | `https://dl.google.com/android/repository/sys-img/google_apis/x86_64-34_r14.zip` | `e0f6c9a0691aa27bd597d0deb1bcfdc943ac8ca7` |

把 `dl.google.com/android/repository/` 换成 `googledownloads.cn/android/repository/` 也能下到同样的文件。

## 别的页面里的常见问题 {#elsewhere}

- [按应用走代理的常见问题](./app-proxy#faq)
- [用 MAA 连 ModAVD 的「出问题时」](./maa#出问题时)
- [杀毒软件误报怎么办](./false-positive)