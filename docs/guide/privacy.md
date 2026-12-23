# 隐私

这里说的「模拟器」指 Release 包里 `sdk\emulator\` 下的程序，运行在你的 Windows 上。安卓系统和里面的应用另说，见后文。

## 模拟器不在后台访问 Google

官方 Android Emulator 会在后台访问 Google 的服务器。ModAVD 把这些都去掉了：

| 官方版的行为 | ModAVD |
|---|---|
| 带 `-metrics-collection` 时，把使用统计（含安装 ID、系统版本、本次会话的使用事件）上传到 `play.googleapis.com` | 不上传。`-metrics-collection` 按 `-no-metrics` 处理 |
| 崩溃时按设置上传崩溃转储到 `clients2.google.com`，带窗口时可能弹窗询问 | 不上传，不询问，转储只留在本机 |
| 每次开机（同一版本 4 小时一次）带安装 ID、系统和版本访问 `dl.google.com` 检查更新 | 不检查。开机日志里有一行 `Update check skipped: this build never checks for updates; upgrades come from whoever distributed it.` |
| 每 24 小时从 `dl.google.com` 下载一次特性开关 | 不下载，用本地缓存或包里自带的那一份。开机日志里有一行 `Feature patterns are not downloaded: this build never fetches them and keeps using the cached or shipped ones.` |

我们在测试时同时用了三种办法核对：模拟器的 libcurl 详细日志（电脑这边所有 HTTP 请求都会记下）、每秒一轮的进程连接表、Windows 的 DNS 缓存。开机、压测、正常关机、故意让它崩溃，`emulator.exe`、`qemu-system` 自己的代码和 `crashpad_handler.exe` 都没有往外连。

对应的改动见 ModAVD 仓库 `patches/qemu/` 下最新一版的目录（比如 `0.47.0/`）里标题以 `MAS local` 开头、讲崩溃报告、使用统计、更新检查和特性开关的那几个补丁（0036、0038、0039、0045–0049）。

**例外**：

- 带窗口运行时，如果打开扩展控制窗口里的「位置」页，它会从 `dl.google.com` 取地图密钥并加载 Google 地图。不打开这个页面就不会访问；无头运行时没有这个页面。默认的精简工具栏上没有打开扩展控制的按钮。
- 虚拟场景相机的街景功能要设环境变量才会打开，默认关闭；Release 包也没有带虚拟场景的资源文件。
- 扩展控制里帮助、反馈等页面上的链接，要你点了才会用浏览器打开。

`-metrics-to-file`、`-metrics-to-console` 这两个参数仍然有效，只在你显式给出时把统计写到本地文件或控制台。

## 安卓系统和应用照常联网

安卓系统、游戏，以及 Google APIs 系统镜像里自带的 Google Play 服务，都通过模拟器的虚拟网络照常上网。这是它们自己的流量，和在手机上一样，模拟器不拦也不改。

## 崩溃转储只留在本机

- 位置：`%TEMP%\AndroidEmulator\emu-crash-37.2.10-mas.db\`。可以用环境变量 `ANDROID_EMU_CRASH_REPORTING_DATABASE` 改到别处。
- 保留最新 5 份，更旧的开机时自动删掉。份数可以用 `ANDROID_EMU_CRASH_REPORTS_TO_KEEP` 改（1 到 100）。
- 内容：模拟器进程的线程栈、少量内存片段和本机路径（路径里有 Windows 用户名）。不包含安卓系统的完整内存，也不会有意收集账号密码。
- 不想留：开机参数加 `-crash-report-mode disabled` 会完全关掉崩溃记录；已有的直接删掉上面那个文件夹即可。

## 随包的脚本和程序

- **下载组件**（管理器里的按钮，或 `tools\modavd.exe components fetch`）：只在你点它或运行它时联网，访问你选的下载源（自动时依次是 googledownloads.cn、mirrors.cloud.tencent.com、dl.google.com），下载许可协议清单、adb 和系统镜像。请求里只有普通的下载信息（用户代理是 `ModAVDManager/<版本>`），不带任何标识。过程记在文件夹里的 `logs\fetch-components.log`。选的下载源只存在你这台电脑上。
- **导出日志**（管理器的「问题反馈」，或 `tools\modavd.exe collect-info`）：只在本机读文件、打包，不联网，也不上传。它会读模拟器和 AUTO-MAS 的日志、崩溃转储，开着的实例还会截一张图；不碰实例的磁盘镜像，也不碰 AUTO-MAS 存账号密码的 `config`、`data` 文件夹。生成的 zip 要不要发由你决定；崩溃转储不要公开上传，要发就发邮件，见[反馈问题](./feedback)。
- **复制配置信息**（同一处，或 `tools\modavd.exe report-config`）：只在本机整理电脑配置和实例里装的游戏，复制到剪贴板并显示出来，不联网。贴出去之前先看一遍。
- **管理器 `ModAVD.exe`**：起一个只听 127.0.0.1 的本地服务，页面内嵌在程序里。联网的有上面的「下载组件」和可选组件的下载、检查和安装更新（打开「设置」时会检查一次），和下面的[使用统计](#usage-count)。
- **手机访问**（默认关闭）：开启后，管理器另外接受配对手机的连接，手机只在同一局域网内直接连接电脑，走未加密的 HTTP，见[手机访问](./manager#phone)。设置和已配对的手机存在 `%LOCALAPPDATA%\ModAVD\phone-<根目录哈希>.json`，登录凭据和允许过的公用网络只存哈希。手机的名称和地址只写进本机日志，导出日志时会去掉；配对码、画面和输入的文字不写日志。
- **宿主输入法**：不申请任何权限，不存任何数据，日志里不记打出的文字。

## 使用统计 {#usage-count}

管理器「设置 → 通用」里有「发送使用统计」开关（此前叫「使用统计」）的版本，会在一次开机结束后上报下面这几项，默认打开。成功或失败都会上报，启动前检查没通过也算。更早的版本不上报任何东西。

| 上报什么 | 可能的值 | 用来做什么 |
|---|---|---|
| ModAVD 版本 | 比如 `0.55.2` | 看是哪个版本的情况 |
| 安卓版本 | 14 / 17 | 决定什么时候停止支持安卓 14 |
| 数据盘是否加密 | 是 / 否 | 决定什么时候去掉数据盘加密 |
| 系统和架构 | Windows 10 / Windows 11 / macOS / Linux，x64 / arm64 | 决定各平台支持到什么程度 |
| 显卡厂商 | NVIDIA / AMD / Intel / 高通 / Apple / 其他 / 未知 | 决定先修哪家显卡的问题 |
| 开机结果 | 成功，或固定的错误码（比如 `insufficient_memory`、`hypervisor_access_denied`、`launch_spawn_failed`、`emulator_exited_before_boot`、`emulator_exited_during_setup`、`kernelsu_setup_failed`、`precheck_path`、`precheck_acceleration`、`precheck_disk`、`precheck_data_encryption`、`precheck_disk_backing`） | 看哪种开机失败最多 |

- **不上报**：用户名、电脑名、安装 ID、实例名、路径、装了哪些游戏、显卡和处理器型号、报错原文、日志、截图和崩溃转储。
- **次数**：安卓版本、是否加密、开机结果都相同的情况，每个系统用户每月最多上报一次。报过没有只记在你的电脑上。发不出去就算了，不重试，不影响开机。
- **发给谁**：[Sentry](https://sentry.io/privacy/) 在美国的服务器，保存 90 天，只有 ModAVD 的维护者能看。发送时 Sentry 会像任何网站一样看到你的 IP 地址，但我们收到的记录里不保存 IP，也不保存由它推算的地区。
- **怎么关**：管理器「设置 → 通用 → 发送使用统计」。关掉以后，用命令行或 AUTO-MAS 开机也不再上报。只用命令行的，可以在 `%LOCALAPPDATA%\ModAVD\boot-count.json` 里写 `{"enabled":false}`。
- **已经上报的**：记录里没有能认出你的内容，所以我们也没法找出并单独删除某个人的记录，到期会自动删除。

## 我们还能看到什么

除了上面的使用统计，我们能看到的只有你自己在 Issues 里贴出来的内容和你发到反馈邮箱的问题包。

本站是 GitHub Pages 上的静态页面，不加统计脚本，不从别的网站取字体。GitHub 自己会记访问日志，见 GitHub 的隐私声明。
