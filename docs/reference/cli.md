# 命令行

`tools\modavd.exe` 能做管理器里的大部分事，适合写脚本。这一页是常用命令；全部命令、选项、`--json` 输出和退出码见 ModAVDManager 的[命令行参考](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/cli.md)，也可以运行 `modavd help <命令>` 看你这一版支持的参数。

## 怎么用 {#usage}

在 ModAVD 根目录里打开终端运行，例如 `.\tools\modavd.exe list`。在别的目录里写完整路径也行，例如 `D:\ModAVD\tools\modavd.exe list`，它会自己找到所在的根目录。单独下载、没放在根目录里的 `modavd.exe`，用 `--root <根目录>` 或环境变量 `MODAVD_ROOT` 指定根目录。

- `<编号>` 是实例编号，写成 `3` 或 `mas_3`。可用的编号是 0–9，没有 5。
- 脚本里加 `--json`，标准输出只有一行 JSON，日志走标准错误。
- adb 用根目录自己的服务，不会启动默认的 5037。电脑上已经有 5037 的 adb 服务在运行时，开着的实例也会登记进去（名字像 `emulator-20010`），方便别的工具找到；不想要就在 `mas-avd.json` 里把 `shareDefaultAdbServer` 设成 `false`。实例的 adb 地址在 `list` 里看。

## 常用命令 {#common}

```powershell
.\tools\modavd.exe list                          # 全部实例的状态、adb 地址和设置
.\tools\modavd.exe info 1                        # 一台实例的详细信息
.\tools\modavd.exe start 1                       # 在后台开机，不开窗口
.\tools\modavd.exe start 1 --window              # 带窗口开机；已经在后台运行时直接打开窗口
.\tools\modavd.exe start 1 --launch com.example.game   # 开机后打开应用
.\tools\modavd.exe launch 1 com.example.game     # 在开着的实例里打开应用
.\tools\modavd.exe window 1 hide                 # 藏起窗口，show 再显示
.\tools\modavd.exe stop 1                        # 正常关机
.\tools\modavd.exe stop --all                    # 全部关机
.\tools\modavd.exe install 1 D:\game.apk         # 安装 APK
.\tools\modavd.exe shell 1 getprop ro.build.version.release   # 在安卓里执行命令
.\tools\modavd.exe clone 1 --title 小号           # 复制已关机的实例
.\tools\modavd.exe export 1 D:\backup.modavd     # 导出成备份文件，import 再导入
.\tools\modavd.exe delete 1 --yes                # 删除实例和里面的全部数据
```

- `start` 等安卓开完、开机设置做完才返回。没有 `restart`，要重启就先 `stop` 再 `start`。
- 带窗口运行的实例要换成后台运行，先 `stop` 再 `start`。
- `stop` 先让前台应用保存，再同步数据、让安卓正常关机。`--force` 跳过安卓的关机步骤，只在实例没有反应时用。

## 新建和改设置 {#create}

<a id="set"></a><a id="resolution"></a>

```powershell
.\tools\modavd.exe create --title 日常 --cpu 4 --memory 4G --fps 60 --resolution 720
.\tools\modavd.exe create --count 2 --title 小号     # 一次建两台
.\tools\modavd.exe set 1 --memory 6G --orientation portrait
```

| 选项 | 可以填 | 新建时的默认值 |
| --- | --- | --- |
| `--memory` | 1024–6144 MB，写成 `6144`、`6144M` 或 `6G` | 6144 MB |
| `--cpu` | 1–6 | 6 |
| `--fps` | 15、30、60、75、90、100、120、144、165、180、200、240、280、300、360、480、500 | 60 |
| `--resolution` | `1080`（1920×1080）或 `720`（1280×720） | `1080` |
| `--dpi` | `auto`，或 160、240、280、320、400、480 | `auto`：1080p 是 280，720p 是 240 |
| `--orientation` | `landscape`（横屏）或 `portrait`（竖屏） | `landscape` |
| `--data-gb` | `auto`（按实际写入增长，最多 256 GB），或 16–512 | `auto` |

`set` 改的设置下次开机生效，老板键马上生效。`set` 还能改声音（`--sound always|window|off`）、[应用保活](../guide/apps#应用保活)（`--app-keepalive on|off`）、[转译层](../guide/next-engine#translator)（`--next-translator auto|google|digitalis`）、机型（`--device-profile`）和[老板键](../guide/manager#老板键和托盘)（`--boss-key`）。

## 按应用走代理 {#proxy}

```powershell
.\tools\modavd.exe proxy 3                                          # 查看
.\tools\modavd.exe proxy 3 on --server auto --add com.example.game  # 打开，取这台电脑的代理设置
.\tools\modavd.exe proxy 3 --add com.google.android.gms             # 往名单里加
.\tools\modavd.exe proxy 3 test                                     # 在这台电脑上探测代理
.\tools\modavd.exe proxy 3 off                                      # 关掉，地址和名单留着
```

- `--server` 写 `socks5://127.0.0.1:7890` 这样的地址，或者 `auto`。第一次 `on` 没给地址时按 `auto`。
- `--add`、`--remove` 增删名单，`--apps` 整个换掉名单，都能用逗号隔开写多个。
- `test` 探测不到代理时退出码是 9。

各项设置的意思见[按应用走代理](../guide/app-proxy)。

## 导入游戏 {#import-game}

```powershell
.\tools\modavd.exe game-sources                  # 列出 MuMu、雷电的实例
.\tools\modavd.exe game-apps ldplayer 1          # 雷电 1 号实例里的应用
.\tools\modavd.exe game-files ldplayer 1 com.hypergryph.arknights files
.\tools\modavd.exe import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles
```

最后一条把雷电 1 号实例里的《明日方舟》和下好的资源，导入已开机的 ModAVD 2 号实例。来源类型是 `mumu`、`ldplayer` 或 `modavd`（本机的安卓 14 老实例，要给 `game-sources`、`game-apps` 和 `game-files` 加 `--target <新实例编号>`；导入时整个资源目录一起搬，不能加 `--data`）。来源是 MuMu、雷电时，`--data` 可以写多次。装了多套模拟器时，来源写成 `game-sources` 列出的 `编号@安装标识`。

## 磁盘空间 {#disk}

```powershell
.\tools\modavd.exe usage                         # 实例、组件、缓存和日志各占多少
.\tools\modavd.exe disk 1 info                   # 数据盘大小和实际占用
.\tools\modavd.exe disk 1 reclaim --yes          # 把已删除文件的空间还给电脑，需要时会关机
```

## 组件、更新和问题包 {#components}

```powershell
.\tools\modavd.exe check                         # 检查这台电脑能不能开机
.\tools\modavd.exe components fetch              # 下载 adb 和系统镜像
.\tools\modavd.exe update check                  # 检查新版本
.\tools\modavd.exe update install                # 更新整包，先关掉所有实例和管理器
.\tools\modavd.exe collect-info                  # 导出日志，生成问题包
.\tools\modavd.exe report-config                 # 复制配置信息
```

下载组件的步骤见[安装](../guide/install#_2-下载组件)，更新见[升级](../guide/upgrade#update)，问题包见[反馈问题](../guide/feedback)。
