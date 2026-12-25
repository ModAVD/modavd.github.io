# 归档：安卓 14 老实例

安卓 14 实例用经典引擎，固定在 0.53.0，不再更新。Windows 从 0.54.0 起只新建安卓 17，0.56.1 起整包里也没有经典引擎。已经建好的安卓 14 实例照常能用，这一组收着它们还用得到的说明，以及经典引擎的开发记录。

## 继续使用 {#keep}

- 开关机、改设置都和以前一样，已装的镜像和组件继续用。Windows 上不能再新建、复制安卓 14 实例，也不能再下载它的镜像。
- **升级整包只在管理器里点「更新」。** 更新会留下本机的经典引擎。不要手动解压覆盖，也不要解压到新文件夹再把实例搬过去：新包里没有经典引擎，安卓 14 实例会开不了机。
- 现在用的是 0.53.0 或更早的，先手动换到 [0.56.0](https://github.com/ModAVD/ModAVD/releases/tag/v0.56.0) 整包，再在管理器里更新，步骤见[升级](../guide/upgrade#manual)。
- 经典引擎坏了或被误删，用 0.56.0 整包恢复。
- 管理器开安卓 14 实例时会提示一次迁移，关掉就行，不影响开机。
- 0.50.0 以前建的实例，关机再开机时桌面会换成[应用列表桌面](../guide/install#home-screen)；自己换过默认主页的不变。

## 搬到安卓 17 {#migrate}

1. 在同一个 ModAVD 根目录新建一台安卓 17 实例并开机。
2. 点它卡片上的「⋯」→「导入游戏」，选本机的安卓 14 实例和要搬的游戏，见[从本机老实例导入游戏](../guide/apps#from-old-instance)。
3. 到新实例里登录，确认游戏和资源正常，再决定要不要删老实例。

搬的是安装包和可读取的游戏资源。登录状态和应用私有目录里的存档不搬。两台实例的数据是分开的，老实例不会变成安卓 17。

## 系统安装器换成 InstallerX-Revived {#installerx}

有经典执行桥的实例把安卓自带的应用安装器换成 [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived)（26.09，上游原包，包里是 `components\installerx-revived.apk`），装在执行桥的可写系统覆盖层里。原来的安装器更新完应用时，弹窗只显示类名和默认图标；换了以后正常。

- 新建的实例在装桥那次冷启动里一起装上，不多开机。
- 已有的实例第一次由管理器或命令行开机时装上，多冷启动一次；桥要更新时也在同一次里做。
- 它是系统里唯一的安装器，安卓「设置」里它的「停用」按钮是灰的：停用了，下次冷启动安卓就起不来。
- 没有执行桥的实例（`--no-bridge`）照旧用安卓自带的安装器。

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

## 手动下载安卓 14 镜像（0.53.0） {#manual-image}

在 0.53.0 用经典引擎、下载太慢或总是失败时，可以用浏览器或下载工具手动下载下面两个文件，**文件名不变**放进文件夹里的 `downloads\`，再点「补全组件」或运行 `tools\modavd.exe components fetch`。它仍要联网取一次许可协议，然后会校验这两个文件，通过就直接用。装好后会删掉 `downloads\` 里的这两个压缩包。

| 文件 | 地址 | SHA-1 |
|---|---|---|
| `platform-tools_r37.0.1-win.zip` | `https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip` | `e03e78b1d80b396f1c3358e31251cb31740e1110` |
| `x86_64-34_r14.zip` | `https://dl.google.com/android/repository/sys-img/google_apis/x86_64-34_r14.zip` | `e0f6c9a0691aa27bd597d0deb1bcfdc943ac8ca7` |

把 `dl.google.com/android/repository/` 换成 `googledownloads.cn/android/repository/` 也能下到同样的文件。

## 这一组的其他页面 {#pages}

| 页面 | 讲什么 |
|---|---|
| [Google Play 商店](./playstore) | 给安卓 14 实例装、卸 Play 商店 |
| [KernelSU](./kernelsu) | 给安卓 14 实例启用 KernelSU、装模块 |
| [arm64 执行桥](./bridge) | 哪些游戏用它、怎么装和卸；已停止开发 |
| [经典引擎](./classic-engine) | 补丁、线程、崩溃处理，以及怎么从源码复现 |
| [新引擎迁移记录](./next-migration) | 2026-12 从经典引擎迁到新引擎的调查和设计 |
| [旧测试结果](./test-results) | 0.53.0 及以前的回归数据，和安卓 14 上测过的游戏 |
