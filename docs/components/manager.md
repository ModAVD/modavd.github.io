# 管理器和命令行

ModAVD 0.36.0 起包里带两个管理程序，源码在 [ModAVDManager](https://github.com/ModAVD/ModAVDManager)：

| 程序 | 位置 | 给谁用 |
|---|---|---|
| 管理器 `ModAVD.exe` | 包根 | 给人用：实例卡片、开关机、新建、设置、画面查看、日志 |
| 命令行 `modavd.exe` | `tools\` | 给脚本、AUTO-MAS 和 AI 助手用；`modavd mcp` 是 MCP 服务 |

实例文件和 `mas-avd.json` 的写法与 AUTO-MAS 一致，两边建的实例可以互相开。

## 管理器

双击包根的 `ModAVD.exe`：起一个只听 127.0.0.1 的本地服务，再用 Edge 的应用模式开一个窗口（Windows 10 / 11 自带 Edge）；找不到 Edge 时用默认浏览器。页面内嵌在程序里，不联网。

- 功能：实例卡片（在线时有画面缩略图）、开关机（带进度）、新建、设置、删除、画面查看（点击即点按，返回 / 主页 / 最近任务）、日志、安装 APK、打开目录；浅色 / 深色 / 跟随系统。顶栏有[「组件」「问题反馈」「设置」](#组件、问题反馈和设置)三个入口。管理器 0.4.0 起还有[按应用走代理](../guide/app-proxy)。
- 管理器开机一律带窗口。无头只从命令行开（`start <i>` 默认无头，MCP 的 `start_instance` 也是），给 AUTO-MAS 这类自动化用；管理器里不提供无头开机。无头运行的实例卡片上有无头标记（见下），也能在这里关机。
- **实例卡片**：只有名字一行和配置一行。
  - 名字右边的小标记，功能没开就不显示：猫头是[按应用走代理](../guide/app-proxy#mark)，「G」是装了 Google Play 商店，「K」是启用了 [KernelSU](#kernelsu)，带斜杠的显示器是无头运行。鼠标停在标记上能看到它的意思。
  - 配置行右端的「ADB」点一下，复制这台实例的 adb 地址。实例的编号写在名字的悬停提示里。
  - 开机失败、新建失败时，名字右边是红色的状态标签：鼠标停在上面看原因和建议，点它打开「问题反馈」里的那条任务。
- **开机画面**（0.44.0 起，只有 Windows）：带窗口开机时，模拟器窗口一出来就盖上一层开机画面，显示进度和正在做哪一步，开机后的设置做完才撤。这期间模拟器的画面和工具栏点不到，键盘也进不了；窗口照样能挪、能缩放、能用老板键藏起来。无头开机没有这层画面。
- **「运行中」**（0.44.0 起）：安卓开完、开机后的设置也做完，实例才算「运行中」，设置期间卡片上标「开机中」。卡片视图不标「运行中」和「已关机」，看画面和「开机」「关机」按钮就知道；列表视图的状态一栏照样写。设置最多等 60 秒，到点也算「运行中」，设置接着做完。命令行和 MCP 的状态也是这样（`online` / `starting`）。
- 装了 [Google Play 商店](../guide/playstore)的实例（0.44.0 起），卡片上名字右边有「G」标记，悬停显示「已装 Google Play 商店」；命令行 `list` 的「备注」一栏也写这一句。
- 实例默认关掉安卓的通知提示音（0.44.0 起），通知照常显示。每台实例只关一次，之后在安卓设置里改回的不会再被关掉。
- 一个根目录只开一个服务，再双击只是把窗口重新打开；日志在 `<根>\logs\modavd-ui.log`。
- 关掉窗口后，等正在跑的任务做完再退出。管理器 0.8.0 起的 Windows 版改成留在托盘，见下。

### 老板键和托盘

管理器 0.8.0 起，只有 Windows。

- **老板键**：每台带窗口运行的实例一个全局快捷键，按一下藏起这台的模拟器窗口，再按一下叫回来。
  - 藏着的时候照旧渲染、照旧能截图，自动化不受影响。任务栏上没有它的按钮。叫回来以后，位置、大小和藏之前一样。
  - 无头的实例本来就没有窗口，老板键管不到它。
- **默认键**：编号 0–9 是 Ctrl+Alt+Shift+编号，用主键盘那排数字，比如编号 1 的实例是 Ctrl+Alt+Shift+1；编号超过 9 的默认没有。
- **在哪改**：在实例的「设置」里改，和诊断模式在一处。
  - 点一下输入框，按想用的组合。至少带 Ctrl、Alt、Shift 中的一个，不收 Win 的组合。
  - 可以清空，这台就没有老板键了。
  - 改了马上生效，不用重开实例。
  - 命令行是 `set <i> --boss-key <组合>`（`none` 是不要），`info` 里能看到。
  - 存在 `mas-avd.json` 这台实例底下的 `bossKey`，没写就用默认值。
- **几台用同一个键**：不算冲突。按下时，这几台里只要有一台的窗口显示着，就全部藏起来；全都藏着，就全部显示。看的是窗口现在显不显示，所以 AUTO-MAS 或 `window <i> hide` 藏起来的窗口，按老板键也能叫回来。
- **键被别的程序占了**：设置页那一项旁边标一个警告图标，悬停会提示换一个键，不弹窗。同一台电脑上同时开着两个根目录的管理器时，默认键会撞上，后开的那边会标出来。
- **托盘**：
  - 管理器在托盘里放一个图标。关掉管理器窗口以后，管理器留在托盘，老板键照常能用。
  - 左键点图标，把藏着的窗口都叫回来。
  - 右键菜单有「打开管理器」「退出」。退出前先把藏着的窗口都显示出来，有任务在跑就等它做完。
  - 老板键由管理器注册，所以只用 AUTO-MAS、从来不开管理器的，没有老板键。开一次管理器，让它留在托盘就有了。

### 应用保活

0.44.0 起，实例「设置」里有「应用保活」开关，下次开机生效。

- 默认关：第三方应用离开前台满 60 秒，ModAVD 就把它结束；中途切回前台就取消计时。桌面、当前输入法、系统应用和谷歌服务不受影响。
- 打开：后台的应用一直留着。要让游戏在后台接着下载、接着跑，就打开它。
- 命令行是 `set <i> --app-keepalive on|off`，MCP 的 `update_instance` 用 `app_keepalive`。

### 开机时打开应用

0.44.0 起，开机可以带一个应用的包名，开完机就打开它，适合做「开机直接进游戏」的桌面快捷方式。

- 管理器：`ModAVD.exe --start <编号> --launch <包名>`，带窗口开这台实例，开好后打开应用。管理器已经开着时，交给开着的那个去做。
- 命令行：`start <i> --launch <包名>`。
- MCP：`start_instance` 的 `launch` 参数。
- 也可以写成 `包名/Activity`，直接打开那个 Activity。应用没装或打不开时，实例照常开着，只在结果里报出来。
- 命令行这时的退出码不是 0：没装是 3（`app_not_installed`），打不开（没有桌面启动入口、`am start` 报错）是 7（`app_launch_failed`），30 秒没到前台是 6（`timeout`）。`--json` 的信封里 `ok` 仍是 `true`，应用的结果在 `data.app`：`ok` 是 `false`，`code` 是上面那几个之一。`ModAVD.exe --start` 的退出码不反映这一项，只在管理器里那条开机任务的结果里看。

### 从 MuMu 或雷电导入游戏

0.44.0 起，只有 Windows。

1. 先把要导入到的 ModAVD 实例开机（没有就先新建一台）。
2. 在这台实例的「更多操作」里点「从模拟器导入游戏…」，选 MuMu 或雷电的源实例和游戏。源实例没开时会按需开起来。
3. 勾选游戏，会复制安装包（包括所有拆分 APK）和 OBB。要带上已经下好的资源，展开 Android/data，勾资源文件或目录；账号、存档和设置不要勾。
4. 导入期间两边都别开着这个游戏。做完可以自己关掉源实例。

- 游戏可能还要补下一部分资源；登录要在 ModAVD 里的游戏中重新登。
- 雷电同时装了 14 和 9 时，先读 14。
- 命令行：`game-sources` 列出 MuMu、雷电实例，`game-apps <类型> <源>`、`game-files <类型> <源> <包名> [路径]` 看应用和资源，`import-game <类型> <源> <目标> <包名> [--data 路径]` 导入。类型是 `mumu` 或 `ldplayer`，`--data` 可以写多次。比如把雷电 1 号实例里《明日方舟》下好的资源导入已开机的 ModAVD 2 号实例：`modavd import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles`。

### 开着带反作弊的游戏时开不了机

Windows 拒绝创建虚拟机时（模拟器日志里是 `WHPX: Failed to setup partition, hr=80070005`），0.44.0 起开机的报错会说明原因：多半是电脑上开着带内核级反作弊的游戏（比如用 EA AntiCheat 的），或者安全软件在拦。

- 先退出这个游戏，它的反作弊后台服务还在的话也关掉，再开机，不用重启电脑。
- 没开这类游戏的，看看安全软件有没有拦着虚拟化。
- 命令行 `--json` 的错误里，`details.reason` 是 `hypervisor_access_denied`。

## KernelSU（实验） {#kernelsu}

0.44.0 起。KernelSU 让安卓里的应用拿到 root，还能装 KernelSU 模块。ModAVD 只给你选的那一台实例启用：给它单独生成一份带 KernelSU 的启动镜像（ramdisk），不改全局的系统镜像，别的实例不受影响。只支持 Windows x86_64 上的 Android 14（API 34）镜像。

### 启用

1. 补全组件：点管理器顶栏的「组件」，在「可选组件」里点开「KernelSU 组件（实验）」，点「下载…」；或运行 `tools\modavd.exe components fetch --kernelsu`。组件还没齐时，在实例的「更多操作」里点「启用 KernelSU（实验）…」，管理器也会先带你到这一行。
   - 下的是五个文件：内核模块 `kernelsu.ko`，以及 `ksuinit`、`ksud`、`KernelSU.apk`、`meta-overlayfs.zip`，每个都按写死的大小和 SHA-256 核对，放在根目录的 `sdk\kernelsu\`。
   - 已经有这五个文件的，点同一行的「使用我自己的文件…」，或运行 `components import-ksu <文件或文件夹>…`。自己编的 `kernelsu.ko` 还要带 `--lkm-sha256 <SHA-256>`，并且要和内核版本完全对上。
2. 在实例的「更多操作」里点「启用 KernelSU（实验）…」。确认后管理器把这台实例冷启动两次，激活模块系统；第一次启用时可能先用原版镜像检查一次客体数据。实例原来关着的，做完再关上。命令行是 `ksu <i> install`，`ksu <i> status` 看状态。
3. 导入模块：在「更多操作」里点「导入 KernelSU 模块…」，可以一次选几个 `.zip`，按依赖顺序装好，冷启动一次生效。命令行是 `ksu <i> module install <zip>… [--no-reboot]`，`ksu <i> modules` 列出已装的，`ksu <i> module remove <id> [--no-reboot]` 移除。

### 风险

- 模块在安卓里以 root 运行，只用可信来源的。
- 启用以后，客体原有的 root 痕迹还在，还会多出 KernelSU 管理器应用、内核模块等痕迹。游戏和应用可能检测到，有的游戏会因此拒绝运行或处罚账号。

### 已知问题

- 启用的实例每次关机会多等几秒（安卓关机时 `/data` 卸载超时），下次开机会多做一遍磁盘检查。验证时没有看到丢数据，原因还在查，见 [ModAVD/ModAVD#309](https://github.com/ModAVD/ModAVD/issues/309)。
- 启用以后系统调用变慢（每次慢约 12–25%），这台实例的性能比不启用时低一些，对游戏帧率的影响还没量，见 [ModAVD/ModAVD#311](https://github.com/ModAVD/ModAVD/issues/311)。量性能、跑分时用没启用 KernelSU 的实例。

### 移除

- 在「更多操作」里点「移除 KernelSU…」，或运行 `ksu <i> uninstall`，恢复原版启动。默认留着客体里的应用和数据。
- 要连 KernelSU 专用的数据和应用一起清掉，勾上「同时清理管理器安装的 KernelSU 数据和应用（保留共享模块目录）」，或运行 `ksu <i> uninstall --purge --yes`。
- 启用后开不了机时，先关机，再照上面移除。

内核模块来自 [ModAVD/ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) 的正式发布，按 ModAVD 系统镜像的内核编译；另外四个文件取自 KernelSU 和 meta-overlayfs 的正式发布。这五个文件都不在整包里，用到时才下载。许可证见[许可证与源码](../guide/license#third-party-apps)。

## 组件、问题反馈和设置

版本号提醒：下面写的「管理器 0.3.0 起」是 ModAVDManager 自己的版本（管理器和命令行共用一个版本号），和 ModAVD 整包的版本（如 0.38.2）是两套编号；整包里带的是哪一版管理器，见整包的发布说明。

管理器顶栏从左到右有「组件」「问题反馈」「设置」三个入口，各打开一个对话框，命令行有对应的命令。

**「组件」**（拼图图标），上面是「电脑检查」，下面是「可选组件」：

| 在对话框里 | 命令行 | 做什么 |
| --- | --- | --- |
| 电脑检查 | `check` | 开机前的检查。没通过的和要留意的项各占一行，写着查到了什么、怎么处理；其余收成一行「其余 N 项已通过」，点开能看。最下面的「重新检查」再查一次 |
| 必需组件（「电脑检查」里的一行） | `components status` | 模拟器、adb 和系统镜像装没装，展开后一行一个。缺组件时这一行自动展开 |
| 补全组件（「必需组件」展开后的最后一行，缺组件时才有） | `components fetch` | 管理器 0.3.0 起。从官方渠道下载 adb 和系统镜像：选下载源、读 Google 许可协议、同意后才下载，有进度和「取消」 |
| 可选组件 | `components fetch --play-store`、`components fetch --kernelsu` 等 | 「Google Play 商店服务」「KernelSU 组件（实验）」各一行，点开是说明和「下载…」「使用我自己的文件…」两个按钮，见 [Google Play 商店](../guide/playstore)和 [KernelSU](#kernelsu) |

**「问题反馈」**（带感叹号的气泡图标），管理器 0.3.0 起，两块：

| 在对话框里 | 命令行 | 做什么 |
| --- | --- | --- |
| 导出日志 | `collect-info` | 按钮下面一行写着会带上哪几台实例（开着的和 7 天内开过的默认已勾上），点开这一行可以改勾选，列表里是实例的名字。点「导出日志」，把日志、配置和电脑信息打成一个 zip 放在桌面，做完显示路径和隐私提示（只读，不联网、不上传）。一台都不勾也会导出电脑和组件信息 |
| 复制配置信息（「导出日志」旁边的按钮） | `report-config` | 把电脑配置和开着的实例里装的游戏整理成一段文字，复制到剪贴板并显示（只读） |
| 最近任务和消息 | 无 | 正在做和刚做完的任务（新建、开机、关机、安装 APK、磁盘操作、补全组件、导出日志等），失败的写着原因和建议；下面是管理器的消息。关掉对话框再打开仍能看到 |

**「设置」**（齿轮图标），两块：

- 更新：更新源和更新，见[升级](../guide/upgrade)。
- 通用：界面语言，根目录的路径和「打开目录」。

**入口变红**：

- 这个根目录暂时不能开机时（有必需的检查没通过，包括缺必需组件），「组件」变红并闪烁，鼠标停在上面写着原因，点开直接到没通过的那一项。这时卡片上的「开机」不会开机：悬停提示先到顶栏「组件」里处理，点它打开「组件」。
- 有没看过的失败任务时，「问题反馈」变红并闪烁，鼠标停在上面写着哪些失败了。点开直接定位到那条失败，带原因和建议；看过以后恢复原样。

其他：

- 补全组件的完整步骤、下载源和出错处理见[安装](../guide/install#_2-补全组件)。
- 收集的内容、哪些能公开贴，见[反馈问题](../guide/feedback)和[隐私](../guide/privacy)。
- 0.38.1 及更早的整包里，补全组件、导出日志（当时叫收集问题信息）、复制配置信息是包根的三个 `.bat`；0.38.2 起没有了，由管理器和命令行做。

## 命令行

```
modavd [--root <目录>] [--json] [--quiet] [--verbose] <命令> [参数]
```

| 命令 | 说明 |
| --- | --- |
| `list` | 全部实例和状态 |
| `info <i>` / `status <i>` | 一台实例的详细信息 / 状态 |
| `create [--index N] [--title T] [--memory 6G] [--cpu N] [--data-gb N] [--fps 30\|60] [--resolution 1080\|720] [--no-bridge]` | 新建。默认带 arm64 执行桥，第一次开机时装上 |
| `set <i> [--title T] [--memory M] [--cpu N] [--fps F] [--resolution 1080\|720] [--data-gb N] [--app-keepalive on\|off] [--boss-key 组合\|none]` | 修改，下次开机生效。`--data-gb` 只能改大，游戏数据不动。`--app-keepalive`（0.44.0 起）是[应用保活](#应用保活)。`--boss-key` 是[老板键](#老板键和托盘)，马上生效 |
| `delete <i> --yes` | 删除已关机的实例，连同游戏数据 |
| `start <i> [--window \| --headless] [--timeout 300] [--no-bridge] [--launch 包名[/Activity]]` | 开机，默认无头；`--window` 带窗口，`--headless` 明确要求无头。等开完并做完开机后的设置。`--launch`（0.44.0 起）开好后[打开这个应用](#开机时打开应用) |
| `stop <i> [--force]`、`stop --all` | 关机：先让安卓正常关机，不成再 sync + kill；`--force` 是 sync + 强杀 |
| `bridge <i> install\|uninstall\|verify` | 装、卸、检查 arm64 执行桥 |
| `proxy <i> [on\|off\|test] [--server URL\|auto] [--add 包名] [--remove 包名] [--apps 包名]` | 管理器 0.4.0 起：[按应用走代理](../guide/app-proxy)，名单里的应用走代理，其余直连 |
| `check [--memory M]` | 开机前的电脑检查 |
| `components [status]`、`components source [auto\|googledownloads_cn\|tencent\|google]`、`components fetch [--accept-license] [--keep-downloads]` | 管理器 0.3.0 起：查看组件状态、选下载源、补全 Google 组件。`fetch` 先显示许可协议，输入 `y` 才下载；`--json` 时必须带 `--accept-license`。只有 Windows 有组件清单，其他系统返回 `unsupported` |
| `components fetch --kernelsu`、`components import-ksu <文件或文件夹>… [--lkm-sha256 S]` | 0.44.0 起：下载或导入 [KernelSU](#kernelsu) 的五个组件文件 |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`、`ksu <i> module install <zip>… [--no-reboot]`、`ksu <i> module remove <id> [--no-reboot]` | 0.44.0 起：给这台实例启用、移除、查看 [KernelSU](#kernelsu)，导入、移除模块 |
| `game-sources`、`game-apps <类型> <源>`、`game-files <类型> <源> <包名> [路径]`、`import-game <类型> <源> <目标> <包名> [--data 路径]` | 0.44.0 起：[从 MuMu 或雷电导入游戏](#从-mumu-或雷电导入游戏) |
| `collect-info [--out-dir D] [--no-explorer]` | 管理器 0.3.0 起：导出日志（收集问题信息），生成 zip，默认放桌面并在资源管理器里选中 |
| `report-config [--no-clipboard]` | 管理器 0.3.0 起：复制配置信息，默认复制到剪贴板 |
| `window <i> show\|hide` | 显示 / 隐藏带窗口开机的实例；无头实例没有窗口。管理器里用[老板键](#老板键和托盘) |
| `install <i> <apk>`、`shell <i> <命令>`、`adb <i> -- <参数>` | 装 APK、客体命令、adb 透传 |
| `servers`、`version`、`mcp`、`help [命令]` | |

- `<i>` 写成 `3` 或 `mas_3`（0–9，5 除外）；内存写成 `6144`、`6144M` 或 `6G`，只有 3 / 4 / 5 / 6 GB 四档，核数 2 / 4 / 6，帧率 30 / 60。
- 根目录：`--root`，没给就用环境变量 `MODAVD_ROOT`，再没有就用 `modavd.exe` 所在目录或它的上一级。
- 运行中不能切换带窗口 / 无头；先关机，再按需要的方式开机。`--window` 和 `--headless` 不能同时给。0.3.0 起没有 `restart` 命令，要重启就先 `stop` 再 `start`。
- adb 只走根目录的私有 server（`mas-avd.json` 的 `adbServerPort`），不碰默认的 5037。
- 关机先 sync 再关，不会弄出 0 字节的文件。

机读输出（`--json`）、退出码和完整的选项说明见 [ModAVDManager 的 README](https://github.com/ModAVD/ModAVDManager#命令行)。

分辨率在管理器的新建和实例设置中选择，CLI 用 `--resolution 1080|720`，MCP 的 `create_instance`、`update_instance` 用 `resolution`。新建默认 1080p（1920×1080 / DPI 280）；720p（1280×720 / DPI 240）更省资源。换档联动宽、高、DPI，保留横竖屏，下次开机生效。已有横屏或竖屏 1920×1080 配置保持 1080p；其余配置及缺字段的旧配置保持 720p，不会自动升级。DPI 不单独设置。自动化工具里的分辨率也要跟着改。

AUTO-MAS 的两档配套见 [AUTO-MAS#1837](https://github.com/AUTO-MAS-Project/AUTO-MAS/pull/1837)，覆盖新建、实例设置和没有包内 CLI 时的 Python 启动，重启保留所选档位。使用 1080p 前须更新 AUTO-MAS 及包内 CLI；不支持两档的旧 CLI 会在写盘前提示升级。旧版 AUTO-MAS 的 Python 回退仍会固定写回 720p。

## MCP

```
modavd mcp --root D:\ModAVD
```

工具：`list_instances`、`get_instance`、`check_host`、`create_instance`、`update_instance`、`delete_instance`、`start_instance`（带进度）、`stop_instance`、`set_window_visible`、`shell`、`install_apk`。管理器 0.4.0 起还有 `get_app_proxy`、`set_app_proxy`（[按应用走代理](../guide/app-proxy)）。0.44.0 起 `start_instance` 多了可选参数 `launch`（[开机时打开应用](#开机时打开应用)），`update_instance` 多了 `app_keepalive`（[应用保活](#应用保活)）。

在 Claude Code 里注册（PowerShell 里 `--` 要加引号，否则会被吞掉）：

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

或者项目的 `.mcp.json`：

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

## 单独下载

管理器有自己的版本号（从 v0.1.0 起），在 [ModAVDManager 的 Releases](https://github.com/ModAVD/ModAVDManager/releases) 单独发布。

- 平时用 ModAVD 整包里带的那份就行，整包升级时一起换。
- 单独下载的包可以放在任意目录，用 `--root` 或 `MODAVD_ROOT` 指向 ModAVD 根目录；不要把它解压到 ModAVD 根目录、覆盖整包里的文件。
- 下载后按 Release 里的 `SHA256SUMS.txt` 核对哈希。
