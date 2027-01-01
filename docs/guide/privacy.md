# 隐私

这里说的「模拟器」指整包里 `sdk\emulator\` 下的程序：模拟器引擎和显示画面的窗口程序。它们运行在你的 Windows 上。安卓系统和里面的应用另说，见后文。

## 模拟器不在后台访问 Google

官方 Android Emulator 会在后台访问 Google 的服务器。ModAVD 把这些都去掉了：

| 官方版的行为 | ModAVD |
|---|---|
| 按设置或 `-metrics-collection` 参数，把使用统计（含安装 ID、系统版本、本次会话的使用事件）上传到 `play.googleapis.com` | 不上传，也不生成或读取安装 ID。加了这个参数也一样 |
| 崩溃后按设置把崩溃转储上传到 `clients2.google.com` | 不上传，转储只留在本机 |
| 开机时（最多 4 小时一次）带安装 ID、系统和版本访问 `dl.google.com` 检查更新 | 不检查 |
| 开机时从 `dl.google.com` 下载特性开关 | 不下载，用本机缓存或包里自带的那一份 |

对应的改动在 ModAVD 仓库的 [`patches/engine/goldfish/`](https://github.com/ModAVD/ModAVD/tree/main/patches/engine/goldfish)，标题以 `MAS local` 开头的那几个补丁。窗口程序的同类补丁在 [`patches/window/`](https://github.com/ModAVD/ModAVD/tree/main/patches/window)。

**例外**：在模拟器窗口里按 F1 可以打开扩展控制（Extended Controls，界面是英文）。打开其中的 Location（位置）页时，它会从 `dl.google.com` 取地图密钥并加载 Google 地图；不打开这一页就不会访问。帮助、反馈等页面上的链接，要你点了才会用浏览器打开。

`-metrics-to-file`、`-metrics-to-console` 这两个参数仍然有效，只在你显式给出时把统计写到本地文件或控制台。

## 安卓系统和应用照常联网

安卓系统、游戏和镜像自带的 Google Play 服务，都通过模拟器的虚拟网络照常上网。这是它们自己的流量，和在手机上一样，模拟器不拦也不改。

### 联网检测可能改用小米的地址 {#captive-portal}

安卓会访问 Google 的一个地址来判断有没有联网。这个地址不通时（比如国内网络下），管理器把它换成小米的 `https://connect.rom.miui.com/generate_204`，否则游戏会以为没有网络。换了以后，小米能看到检测请求和你的 IP 地址。

想用别的地址，在实例目录的 `modavd.toml` 里写一个你信任的、返回 HTTP 204 的 HTTPS 地址，下次开机生效：

```toml
[guest]
captive_portal_https_url = "https://probe.example.com/generate_204"
```

### 电脑的 DNS 都没有回应时会改用公共 DNS {#public-dns}

Windows 上从 0.61.2 起，管理器每次开机前向电脑自带的 DNS 各查一次 `www.microsoft.com`，看有没有回应。全都没有回应时，再问 `223.5.5.5`（阿里云）、`119.29.29.29`（腾讯云 DNSPod）、`8.8.8.8`（Google）和 `1.1.1.1`（Cloudflare），把回应最快的给安卓用。这次开机期间，它能看到安卓查询的域名和你的 IP 地址。电脑自带的 DNS 只要有一个正常，就不会用公共 DNS。

不想用公共 DNS，在实例目录的 `modavd.toml` 里关掉检查，下次开机生效：

```toml
[emulator]
next_dns = "off"
```

## 安卓会自动信任这台电脑的 adb {#adb-key}

Windows 上，数据盘没加密、KernelSU 也开着的安卓 17 实例（新建的默认就是这样），每次开机都会把这台电脑的 adb 公钥加进安卓的信任名单。脚本和 MAA 这类工具连接时，不用再到安卓里点「允许」。

- 公钥取自当前 Windows 用户的 `%USERPROFILE%\.android\adbkey.pub`，不带里面的用户名和电脑名。私钥不读取。
- 名单里其他电脑的公钥不改动。

不想自动信任，在实例目录的 `modavd.toml` 里关掉，下次开机生效：

```toml
[guest]
next_control = "off"
```

关掉以后，管理器只能通过 adb 关机，adb 连不上时就没法正常关机。已经加进名单的公钥还在，要在安卓的开发者选项里选「撤消 USB 调试授权」清掉。

## 崩溃转储只留在本机 {#crash-dumps}

- 位置：`<根目录>\runtime\next\tmp\emu-dev-crash-<版本>.db\`。
- 超过 7 天左右，或总大小超过 64 MiB 时，开机时自动删掉旧的。
- 内容：模拟器进程的线程栈、内存片段和本机路径，路径里有 Windows 用户名。
- 不想留，关掉所有实例后直接删掉这个文件夹。

## 随包的脚本和程序

- **下载组件**（管理器里的按钮，或 `tools\modavd.exe components fetch`）：只在你点它或运行它时联网，访问你选的下载源（自动时依次是 googledownloads.cn、mirrors.cloud.tencent.com、dl.google.com），下载许可协议清单、adb 和系统镜像。请求里只有普通的下载信息（用户代理是 `ModAVDManager/<版本>`），不带任何标识。过程记在文件夹里的 `logs\fetch-components.log`。选的下载源只存在你这台电脑上。
- **导出日志**（管理器的「问题反馈」，或 `tools\modavd.exe collect-info`）：只在本机读文件、打包，不联网，也不上传。它会读模拟器和 AUTO-MAS 的日志、崩溃转储，开着的实例还会截一张图；不碰实例的磁盘镜像，也不碰 AUTO-MAS 存账号密码的 `config`、`data` 文件夹。生成的 zip 要不要发由你决定；崩溃转储不要公开上传，要发就发邮件，见[反馈问题](./feedback)。
- **复制配置信息**（同一处，或 `tools\modavd.exe report-config`）：只在本机整理电脑配置和实例里装的游戏，复制到剪贴板并显示出来，不联网。贴出去之前先看一遍。
- **管理器 `ModAVD.exe`**：起一个只听 127.0.0.1 的本地服务，页面内嵌在程序里。联网的有上面的「下载组件」和可选组件的下载、检查和安装更新（打开「设置」时会检查一次，0.59.0 之后的版本同时访问 Mirror 酱和 GitHub，0.59.0 及以前访问所选的更新源，Mirror 酱查不到时再访问 GitHub），和下面的[使用统计](#usage-count)。
- **手机访问**（默认关闭）：开启后，管理器另外接受配对手机的连接，手机只在同一局域网内直接连接电脑，走未加密的 HTTP，见[手机访问](./manager#phone)。设置和已配对的手机存在 `%LOCALAPPDATA%\ModAVD\phone-<根目录哈希>.json`，登录凭据和允许过的公用网络只存哈希。手机的名称和地址只写进本机日志，导出日志时会去掉；配对码、画面和输入的文字不写日志。
- **宿主输入法**：不申请任何权限，不存任何数据，日志里不记打出的文字。

## 使用统计 {#usage-count}

管理器会在一次开机结束后上报下面这几项，默认打开。成功或失败都会上报，启动前检查没通过也算。

| 上报什么 | 可能的值 | 用来做什么 |
|---|---|---|
| ModAVD 版本 | 比如 `0.55.2` | 看是哪个版本的情况 |
| 安卓版本 | 14 / 17 | 决定什么时候停止支持安卓 14 |
| 数据盘是否加密 | 是 / 否 | 决定什么时候去掉数据盘加密 |
| 系统和架构 | Windows 10 / Windows 11 / macOS / Linux，x64 / arm64 | 决定各平台支持到什么程度 |
| 显卡厂商 | NVIDIA / AMD / Intel / 高通 / Apple / 其他 / 未知 | 决定先修哪家显卡的问题 |
| 开机结果 | 成功，或固定的错误码（比如 `insufficient_memory`、`hypervisor_access_denied`、`graphics_driver_too_old`、`graphics_card_too_old`、`launch_spawn_failed`、`emulator_crashed_before_boot`、`emulator_exited_before_boot`、`emulator_exited_during_setup`、`kernelsu_setup_failed`、`precheck_path`、`precheck_acceleration`、`precheck_disk`、`precheck_data_encryption`、`precheck_disk_backing`） | 看哪种开机失败最多 |
| 运行环境 | 正式使用（`production`）、开发（`development`）、回归测试（`test`） | 分开统计日常使用、开发和测试 |
| 随机用户 ID | 首次上报时在本机随机生成的 128 位标识 | 估算每种环境下有多少个系统用户遇到了同一个问题 |

同一台电脑上，同一个系统用户通过管理器、命令行或不同安装目录开机，都共用一份统计设置。每种环境各有一个固定 ID，跨月、升级后仍会沿用。因此，同一环境下的报告可以通过 ID 关联起来。ID 保存在用户设置目录的 `boot-count-<环境>.id` 里，比如 Windows 上的 `%LOCALAPPDATA%\ModAVD\boot-count-production.id`。

- **环境怎么分**：回归脚本开机优先算作 `test`。其余情况下，源码开发版、PR 预览版或使用非默认 `portBase` 的根目录算作 `development`，其他算作 `production`。
- **不上报**：用户名、电脑名、安装 ID、实例名、路径、端口号、装了哪些游戏、显卡和处理器型号、报错原文、日志、截图和崩溃转储。生成随机 ID 不读取硬件序列号。
- **次数**：对同一个系统用户，在每种环境下，安卓版本、是否加密、开机结果都相同的情况，每个 UTC 日最多上报一次（0.61.1 及以前的版本是每月最多一次，也不带运行环境和随机用户 ID）。报过没有只记在你的电脑上。发不出去就算了，不重试，不影响开机。一个人可能用多个系统账号，多人也可能共用一个账号。统计结果不能用来计算实际人数或开机成功率。
- **发给谁**：[Sentry](https://sentry.io/privacy/) 在美国的服务器，保存 90 天，只有 ModAVD 的维护者能看。发送时 Sentry 会像任何网站一样看到你的 IP 地址，但我们收到的记录里不保存 IP，也不保存由它推算的地区。
- **怎么关**：在管理器「设置 → 通用」里关掉「发送使用统计」，会清除本机保存的随机 ID。再打开时，下次上报会生成新 ID。只用命令行的，可以在 `%LOCALAPPDATA%\ModAVD\boot-count.json` 里写 `{"enabled":false}`，这样只停发，保留已有 ID。
- **关掉以后**：两种关法都对命令行和 AUTO-MAS 生效。关闭前已经通过发送检查的报告仍可能发出。已经发出的报告不会撤回，到期自动删除。

## 我们还能看到什么

除了上面的使用统计，我们能看到的只有你自己在 Issues 里贴出来的内容、发到反馈邮箱的问题包，和你在「游戏最低配置」页提交的内容。

### 游戏最低配置 {#player-reports}

[这一页](./players)填的内容，打开飞书表单时会带过去，点了「匿名提交」才存进飞书多维表格，整张表只有维护者能看。飞书会像任何网站一样看到你的 IP 地址。

官网公开哪些内容见[会公开什么](./players#public)。想撤回，按[反馈问题](./feedback)里的办法告诉我们是哪一份。

本站是 GitHub Pages 上的静态页面，不加统计脚本，不从别的网站取字体。GitHub 自己会记访问日志，见 GitHub 的隐私声明。
