# 命令行

```
modavd [--root <目录>] [--json] [--quiet] [--verbose] <命令> [参数]
```

命令按用途分组；完整选项、`--json` 输出和退出码见 [ModAVDManager 的 README](https://github.com/ModAVD/ModAVDManager#命令行)。

## 全局选项和通用约定

- `--root <目录>`：根目录。没给就用环境变量 `MODAVD_ROOT`，再没有就用 `modavd.exe` 所在目录或它的上一级。
- `--json`：机读输出；`--quiet` 只输出警告和错误日志；`--verbose` 输出调试日志和错误原因。
- `<i>` 写成 `3` 或 `mas_3`（0–9，5 除外）；内存写成 `6144`、`6144M` 或 `6G`，只能选 3 / 4 / 5 / 6 / 8 GB（默认 6 GB），核数 2 / 4 / 6（默认 6），帧率 15 / 30 / 60（默认 60），别的值开机时落到往下最近的一档（1–14 取 15，高于 60 取 60）。
- 运行中不能切换带窗口 / 无头；先关机，再按需要的方式开机。`--window` 和 `--headless` 不能同时给。没有 `restart` 命令，要重启就先 `stop` 再 `start`。
- adb 只走根目录的私有 server（`mas-avd.json` 的 `adbServerPort`），不碰默认的 5037。
- 正常关机是：先按 HOME 让前台应用保存，再 sync，然后让安卓正常关机；安卓没按时关掉时，再 sync 一次后直接结束，这时 sync 之后写的可能丢。`--force` 跳过安卓正常关机，sync 后直接结束。

## 分辨率和 DPI {#resolution}

分辨率在管理器的新建和实例设置中选择，CLI 用 `--resolution 1080|720`，MCP 的 `create_instance`、`update_instance` 用 `resolution`。新建默认 1080p（1920×1080 / DPI 280）；720p（1280×720 / DPI 240）更省资源。换档联动宽、高、DPI，保留横竖屏，下次开机生效。已有横屏或竖屏 1920×1080 配置保持 1080p；其余配置及缺字段的旧配置保持 720p，不会自动升级。DPI 也可以单独选：CLI 用 `--dpi`、MCP 用 `dpi`，可选 160 / 240 / 280 / 320 / 400 / 480；不选就跟分辨率走（1080p 280、720p 240）。方向分横屏（landscape，默认）和竖屏（portrait）：CLI 用 `--orientation landscape|portrait`、MCP 用 `orientation`。自动化工具里的分辨率也要跟着改。

AUTO-MAS 的两档配套见 [AUTO-MAS#1837](https://github.com/AUTO-MAS-Project/AUTO-MAS/pull/1837)，覆盖新建、实例设置和没有包内 CLI 时的 Python 启动，重启保留所选档位。使用 1080p 前须更新 AUTO-MAS 及包内 CLI；不支持两档的旧 CLI 会在写盘前提示升级。旧版 AUTO-MAS 的 Python 回退仍会固定写回 720p。

## 实例

| 命令 | 说明 |
| --- | --- |
| `list` | 全部实例和状态 |
| `info <i>` / `status <i>` | 一台实例的详细信息 / 状态 |
| `regional <i>` | 查看实例语言和时区（Windows）：分别显示管理器设置、宿主值和安卓当前值 |
| `delete <i> --yes` | 删除已关机的实例，连同游戏数据 |
| `clone <i> [--title T]` | 把一台已关机的实例复制成一台新实例（连同游戏、登录状态和设置）；0.54.0 起优先排在现有实例之后，0.53.0 用最小空闲编号；其余设置照源实例 |

### create

**0.54.0 起的 Windows**：`modavd create` 不带 `--engine` 时新建 Android 17，`--engine next` 仍有效。`--engine classic` 会报用法错误（退出码 2）：「不再支持新建安卓 14 实例，已有的安卓 14 实例照常能用」。HTTP 和 MCP 的新建接口也只支持 Android 17。`clone` 不再复制经典实例，复制新引擎实例不变。

新建实例。经典引擎支持默认装 arm64 执行桥；0.54.0 起新引擎的桥须[单独装](../archive/bridge#next-bridge)。`--count N` 一次建 N 台；`--resume N` 重做新建失败（或被打断）那台的初始化。不带 `--index` 时，0.54.0 起优先用最大现有编号之后的空位，没有才回头补空位。

```
# --fps F: 经典引擎：15、30 或 60 Hz；其余正整数向下取档，最低 15 Hz
modavd create [--index N | --count N] [--title T] [--memory 6G] [--cpu N] [--data-gb auto|N] [--fps F] [--resolution 1080|720] [--dpi auto|N] [--orientation landscape|portrait] [--language host|preserve|语言] [--timezone host|preserve|IANA] [--no-bridge] [--engine next] [--timeout 1200]
modavd create --resume N
```

| 选项 | 说明 |
| --- | --- |
| `--index N` / `--count N` | 用指定编号建一台 / 一次建 N 台 |
| `--title T` | 实例标题 |
| `--memory 6G` | 内存，默认 6 GB |
| `--cpu N` | 核数，默认 6 |
| `--data-gb auto\|N` | 数据盘：`auto` 是自动模式，`N` 指定大小。新引擎从 0.53.0 起支持自动扩盘；实际可扩的大小以实例的磁盘状态为准 |
| `--fps F` | 目标刷新率，默认 60 Hz。经典引擎：15、30 或 60 Hz；其余正整数向下取档，最低 15 Hz。0.54.0 起新引擎的档位见下 |
| `--resolution 1080\|720` | 分辨率，见[分辨率和 DPI](#resolution) |
| `--dpi auto\|N` | DPI，见[分辨率和 DPI](#resolution) |
| `--orientation landscape\|portrait` | 方向，见[分辨率和 DPI](#resolution) |
| `--language host\|preserve\|语言` | 语言 |
| `--timezone host\|preserve\|IANA` | 时区 |
| `--no-bridge` | 这次不带 arm64 执行桥（经典引擎；新引擎不会自动装） |
| `--engine next` | 建新引擎（预览）的实例；0.53.0 默认是经典引擎，见[Android 17（新引擎）](../guide/next-engine) |
| `--timeout 1200` | 整个过程最多等多少秒，默认 1200 |
| `--resume N` | 重做新建失败（或被打断）那台的初始化 |

**0.54.0 起的 Windows 新引擎**：`create` 和 `set` 可填 1–6 核与 1024–6144 MB，例如 `--cpu 3 --memory 1536`。`--fps F` 从 15、30、60、75、90、100、120、144、165、180、200、240、280、300、360、480、500 Hz 中选。旧实例已有的合法值不会自动改；经典引擎的设置规则不变。档位是目标刷新率，不是实测帧率。

### set

修改实例设置、诊断模式和老板键：诊断模式和老板键立即生效，其它改动下次开机生效。

```
# --fps F: 经典引擎：15、30 或 60 Hz；其余正整数向下取档，最低 15 Hz
modavd set <i> [--title T] [--memory M] [--cpu N] [--fps F] [--resolution 1080|720] [--dpi auto|N] [--orientation landscape|portrait] [--data-gb auto|N] [--language host|preserve|语言] [--timezone host|preserve|IANA] [--diagnostics on|off] [--sound always|window|off] [--app-keepalive on|off] [--boss-key 组合|none]
```

| 选项 | 说明 |
| --- | --- |
| `--title T` | 实例标题 |
| `--memory M` | 内存 |
| `--cpu N` | 核数 |
| `--fps F` | 目标刷新率。经典引擎：15、30 或 60 Hz；其余正整数向下取档，最低 15 Hz。新引擎与 `create` 使用相同档位 |
| `--resolution 1080\|720` | 分辨率，见[分辨率和 DPI](#resolution) |
| `--dpi auto\|N` | DPI，见[分辨率和 DPI](#resolution) |
| `--orientation landscape\|portrait` | 方向，见[分辨率和 DPI](#resolution) |
| `--data-gb auto\|N` | 数据盘：`auto`（默认）自动扩盘，一开始就是 256 GB、按实际写入增长；指定大小是 16–512 GB，只能改大，游戏数据不动 |
| `--language host\|preserve\|语言` | 语言 |
| `--timezone host\|preserve\|IANA` | 时区 |
| `--diagnostics on\|off` | 诊断模式，立即生效 |
| `--sound always\|window\|off` | 声音：`always` 一直开启、`window` 只在带窗口时开启、`off` 不开启（默认） |
| `--app-keepalive on\|off` | [应用保活](../guide/apps#应用保活) |
| `--boss-key 组合\|none` | [老板键](../guide/manager#老板键和托盘)，马上生效 |

**0.54.0 起**：新引擎 Google Play 实例的扩容预检只抵扣已确认属于本实例的中断扩容副本占用。预检不删文件；可安全清理的副本在下次开机时清理，KernelSU 关闭也能清理。归属不明的文件保持原样。

## 运行

### start

开机，默认无头；`--window` 带窗口，`--headless` 明确要求无头。等开完并做完开机后的设置。

```
modavd start <i> [--window | --headless] [--timeout 300] [--no-bridge] [--launch 包名[/Activity]]
```

- `--timeout 300`：最多等多少秒，默认 300。
- `--no-bridge`：这次不装执行桥。
- `--launch`：开好后[打开这个应用](../guide/apps#开机时打开应用)。

### stop

关机：先让安卓正常关机，不成再 sync + kill。

```
modavd stop <i> [--force] [--cancel-create]
modavd stop --all [--force]
```

- `--force`：sync + 强杀，跳过安卓正常关机。
- `--cancel-create`：新建中的实例默认拒绝关机；确实要打断时加这个，之后用 `create --resume N` 重做。
- `stop --all`：同时关掉所有运行中的实例，正在新建的也一并打断（不用加 `--cancel-create`）；想留着正在建的实例，就按编号一台台关。

| 命令 | 说明 |
| --- | --- |
| `window <i> show\|hide` | 显示 / 隐藏带窗口开机的实例；无头实例没有窗口。管理器里用[老板键](../guide/manager#老板键和托盘) |
| `install <i> <apk>` | 装 APK |
| `shell <i> <命令>` | 客体命令 |
| `adb <i> -- <参数>` | adb 透传 |

## 实例功能

| 命令 | 说明 |
| --- | --- |
| `bridge <i> install\|uninstall\|verify\|recover-installer\|keep-stock-installer` | 装、卸、检查 arm64 执行桥，恢复应用安装器 |
| `playstore <i> install\|uninstall\|status\|gsfid` | 装、卸、查看 [Google Play 商店](../archive/playstore)，取 GSF ID |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`、`ksu <i> module install <zip>… [--no-reboot]`、`ksu <i> module remove <id> [--no-reboot]` | 给这台实例启用、移除、查看 [KernelSU](../archive/kernelsu)，导入、移除模块 |
| `gles32 <i> on\|off\|status` | 实验功能：让实例报告 GLES 3.2（只改报的版本） |
| `disk <i> trim\|info\|compact` | 磁盘回收：`trim` 在客体里触发一次回收，把已删文件占的空间还给宿主（实例要开着）；`info` 看数据盘大小；`compact` 在关机状态下整理数据盘 |

**0.54.0 起**：符合条件的新引擎实例可用 `bridge <i> install`、`uninstall` 和 `restore` 安装、停用或恢复原厂转译，见[新引擎执行桥](../archive/bridge#next-bridge)。`app-root <i> status` 按需查询管理应用状态，核不到时返回未知。

### 按应用走代理 {#proxy}

```powershell
tools\modavd.exe proxy 3                                          # 查看
tools\modavd.exe proxy 3 on --server auto --add com.example.game  # 打开，取这台电脑的代理设置
tools\modavd.exe proxy 3 --add com.google.android.gms             # 往名单里加
tools\modavd.exe proxy 3 test                                     # 在这台电脑上探测代理
tools\modavd.exe proxy 3 off                                      # 关掉，地址和名单留着
```

- 不带别的参数是查看：开关、地址、名单；实例开着时附上实例里的实际状态（规则在不在、代理连没连上、名单里哪些还没装）。
- `on` 打开、`off` 关掉；`--server` 改地址，`--add` / `--remove` 增删，`--apps` 整个换掉名单。这几个都能写多次或用逗号隔开，`--apps ""` 清空名单。可以和 `on` 一起给。
- `--server` 的写法和对话框一样；`auto` 是取这台电脑的代理设置。第一次 `on` 没给地址时也按 `auto`。
- `test` 在这台电脑上探测设好的代理：是什么协议、经它的 UDP 能不能用。探测不到是退出码 9（`proxy_unavailable`）。
- 设置存在 `mas-avd.json` 的 `instances.<i>.appProxy` 里，删除实例时一起删掉。
- MCP 里是 `get_app_proxy`、`set_app_proxy` 两个工具。

完整的选项和 `--json` 输出见 [ModAVDManager 的 README](https://github.com/ModAVD/ModAVDManager#命令行)。

## 组件和更新

`update [status|check|prepare|install|recover]` 更新这个根目录的 ModAVD 包（模拟器、组件、脚本和管理器），见[升级](../guide/upgrade)。

### components

**0.54.0 起的 Windows**：`components fetch`（可带 `--engine next`）不再下载 Android 14 镜像或它的商店组件；`fetch --engine classic` 会报用法错误。已有经典实例仍能使用已经下载的镜像和商店组件，也可用 `components import-playstore` 导入已有文件；经典 KernelSU 仍能单独下载。

查看组件状态、选下载源、补全 Google 组件。只有 Windows 有组件清单，其他系统返回 `unsupported`。

```
modavd components [status]
modavd components source [auto|googledownloads_cn|tencent|google]
modavd components fetch [--accept-license] [--keep-downloads] [--engine next]
modavd components fetch --kernelsu
modavd components fetch --play-store
modavd components import-ksu <文件或文件夹>… [--lkm-sha256 S]
modavd components import-playstore <文件或文件夹>…
```

- `source` 选下载源：`auto`、`googledownloads_cn`、`tencent` 或 `google`。
- `fetch` 先显示许可协议，输入 `y` 才下载；`--json` 时必须带 `--accept-license`。
- `fetch --engine next` 补新引擎要的 Android 17 系统镜像，见[Android 17（新引擎）](../guide/next-engine)。
- `fetch --kernelsu` 下载经典实例的 [KernelSU](../archive/kernelsu) 的五个组件文件，`import-ksu` 从文件或文件夹导入。0.53.0 的 `fetch --play-store` 和 `import-playstore` 同理，对象是经典实例的 [Google Play 商店](../archive/playstore)。

## 游戏导入

| 命令 | 说明 |
| --- | --- |
| `game-sources`、`game-apps <类型> <源>`、`game-files <类型> <源> <包名> [路径]`、`import-game <类型> <源> <目标> <包名> [--data 路径] [--overwrite]` | 从 MuMu 或雷电导入游戏，类型是 `mumu` 或 `ldplayer`，见[应用和游戏](../guide/apps) |
| `game-sources --target <新实例编号>`、`game-apps modavd <老实例编号> --target <新实例编号>`、`game-files modavd <老实例编号> <包名> [路径] --target <新实例编号>`、`import-game modavd <老实例编号> <新实例编号> <包名>` | 从本机老实例导入到新引擎实例，见[应用和游戏](../guide/apps#from-old-instance)。`game-sources` 不带 `--target` 不列本机老实例；`--data` 不能用，搬的是整个 `Android/data` 和 `Android/obb` |

**0.54.0 起**：雷电 14 和 9 同时安装时，使用 `game-sources` 给出的 `编号@安装标识` 选源。只传编号继续优先用雷电 14。本机导入若跳过无权读取的资源目录，CLI 会列出这些目录，见[应用和游戏](../guide/apps#from-old-instance)。

## 电脑检查、诊断和日志

| 命令 | 说明 |
| --- | --- |
| `check [--memory M]` | 开机前的电脑检查 |
| `collect-info [--instance N]… [--out-dir 目录] [--stage-dir 目录] [--keep-stage] [--no-explorer]` | 导出日志（收集问题信息），生成 zip，默认放桌面并在资源管理器里选中 |
| `report-config [--no-clipboard]` | 复制配置信息，默认复制到剪贴板 |

## 其他

| 命令 | 说明 |
| --- | --- |
| `servers` | 确保私有 adb server 和脚本用的 adb server 在运行 |
| `version` | modavd 的版本和协议版本 |
| `mcp` | 在 stdin / stdout 上提供 MCP 服务，见 [MCP](./mcp) |
| `help [命令]` | 显示帮助 |
