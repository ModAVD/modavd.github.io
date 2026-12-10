# 命令行

```
modavd [--root <目录>] [--json] [--quiet] [--verbose] <命令> [参数]
```

| 命令 | 说明 |
| --- | --- |
| `list` | 全部实例和状态 |
| `info <i>` / `status <i>` | 一台实例的详细信息 / 状态 |
| `create [--index N] [--title T] [--memory 6G] [--cpu N] [--data-gb N] [--fps 30\|60] [--resolution 1080\|720] [--no-bridge]` | 新建。默认带 arm64 执行桥，第一次开机时装上 |
| `set <i> [--title T] [--memory M] [--cpu N] [--fps F] [--resolution 1080\|720] [--data-gb N] [--app-keepalive on\|off] [--boss-key 组合\|none]` | 修改，下次开机生效。`--data-gb` 只能改大，游戏数据不动。`--app-keepalive`（0.44.0 起）是[应用保活](../components/manager#应用保活)。`--boss-key` 是[老板键](../components/manager#老板键和托盘)，马上生效 |
| `delete <i> --yes` | 删除已关机的实例，连同游戏数据 |
| `start <i> [--window \| --headless] [--timeout 300] [--no-bridge] [--launch 包名[/Activity]]` | 开机，默认无头；`--window` 带窗口，`--headless` 明确要求无头。等开完并做完开机后的设置。`--launch`（0.44.0 起）开好后[打开这个应用](../components/manager#开机时打开应用) |
| `stop <i> [--force]`、`stop --all` | 关机：先让安卓正常关机，不成再 sync + kill；`--force` 是 sync + 强杀 |
| `bridge <i> install\|uninstall\|verify` | 装、卸、检查 arm64 执行桥 |
| `proxy <i> [on\|off\|test] [--server URL\|auto] [--add 包名] [--remove 包名] [--apps 包名]` | 管理器 0.4.0 起：[按应用走代理](../components/app-proxy)，名单里的应用走代理，其余直连 |
| `check [--memory M]` | 开机前的电脑检查 |
| `components [status]`、`components source [auto\|googledownloads_cn\|tencent\|google]`、`components fetch [--accept-license] [--keep-downloads]` | 管理器 0.3.0 起：查看组件状态、选下载源、补全 Google 组件。`fetch` 先显示许可协议，输入 `y` 才下载；`--json` 时必须带 `--accept-license`。只有 Windows 有组件清单，其他系统返回 `unsupported` |
| `components fetch --kernelsu`、`components import-ksu <文件或文件夹>… [--lkm-sha256 S]` | 0.44.0 起：下载或导入 [KernelSU](../components/manager#kernelsu) 的五个组件文件 |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`、`ksu <i> module install <zip>… [--no-reboot]`、`ksu <i> module remove <id> [--no-reboot]` | 0.44.0 起：给这台实例启用、移除、查看 [KernelSU](../components/manager#kernelsu)，导入、移除模块 |
| `game-sources`、`game-apps <类型> <源>`、`game-files <类型> <源> <包名> [路径]`、`import-game <类型> <源> <目标> <包名> [--data 路径]` | 0.44.0 起：[从 MuMu 或雷电导入游戏](../components/manager#从-mumu-或雷电导入游戏) |
| `collect-info [--out-dir D] [--no-explorer]` | 管理器 0.3.0 起：导出日志（收集问题信息），生成 zip，默认放桌面并在资源管理器里选中 |
| `report-config [--no-clipboard]` | 管理器 0.3.0 起：复制配置信息，默认复制到剪贴板 |
| `window <i> show\|hide` | 显示 / 隐藏带窗口开机的实例；无头实例没有窗口。管理器里用[老板键](../components/manager#老板键和托盘) |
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

## 按应用走代理 {#proxy}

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

