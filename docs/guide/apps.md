# 应用和游戏

## 应用保活

0.44.0 起，实例「设置」里有「应用保活」开关，下次开机生效。

- 默认关：第三方应用离开前台满 60 秒，ModAVD 就把它结束；中途切回前台就取消计时。桌面、当前输入法、系统应用和谷歌服务不受影响。
- 打开：后台的应用一直留着。要让游戏在后台接着下载、接着跑，就打开它。
- 命令行是 `set <i> --app-keepalive on|off`，MCP 的 `update_instance` 用 `app_keepalive`。

## 开机时打开应用

0.44.0 起，开机可以带一个应用的包名，开完机就打开它，适合做「开机直接进游戏」的桌面快捷方式。

- 管理器：`ModAVD.exe --start <编号> --launch <包名>`，带窗口开这台实例，开好后打开应用。管理器已经开着时，交给开着的那个去做。
- 命令行：`start <i> --launch <包名>`。
- MCP：`start_instance` 的 `launch` 参数。
- 也可以写成 `包名/Activity`，直接打开那个 Activity。应用没装或打不开时，实例照常开着，只在结果里报出来。
- 命令行这时的退出码不是 0：没装是 3（`app_not_installed`），打不开（没有桌面启动入口、`am start` 报错）是 7（`app_launch_failed`），30 秒没到前台是 6（`timeout`）。`--json` 的信封里 `ok` 仍是 `true`，应用的结果在 `data.app`：`ok` 是 `false`，`code` 是上面那几个之一。`ModAVD.exe --start` 的退出码不反映这一项，只在管理器里那条开机任务的结果里看。

## 从 MuMu 或雷电导入游戏

0.44.0 起，只有 Windows。

1. 先把要导入到的 ModAVD 实例开机（没有就先新建一台）。
2. 在这台实例的「更多操作」里点「从模拟器导入游戏…」，选 MuMu 或雷电的源实例和游戏。源实例没开时会按需开起来。
3. 勾选游戏，会复制安装包（包括所有拆分 APK）和 OBB。要带上已经下好的资源，展开 Android/data，勾资源文件或目录；账号、存档和设置不要勾。
4. 导入期间两边都别开着这个游戏。做完可以自己关掉源实例。

- 游戏可能还要补下一部分资源；登录要在 ModAVD 里的游戏中重新登。
- 雷电同时装了 14 和 9 时，先读 14。
- 命令行：`game-sources` 列出 MuMu、雷电实例，`game-apps <类型> <源>`、`game-files <类型> <源> <包名> [路径]` 看应用和资源，`import-game <类型> <源> <目标> <包名> [--data 路径]` 导入。类型是 `mumu` 或 `ldplayer`，`--data` 可以写多次。比如把雷电 1 号实例里《明日方舟》下好的资源导入已开机的 ModAVD 2 号实例：`modavd import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles`。

## 系统安装器换成 InstallerX-Revived {#installerx}

0.44.0 起，有执行桥的实例把安卓自带的应用安装器换成 [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived)（26.09，上游原包，包里是 `components\installerx-revived.apk`），装在执行桥的可写系统覆盖层里。原来的安装器更新完应用时，弹窗只显示类名和默认图标；换了以后正常。

- 新建的实例在装桥那次冷启动里一起装上，不多开机。
- 已有的实例，升级到 0.44.0 后第一次由管理器或命令行开机时装上，多冷启动一次；桥要更新时也在同一次里做。
- 它是系统里唯一的安装器，安卓「设置」里它的「停用」按钮是灰的：停用了，下次冷启动安卓就起不来。
- 没有执行桥的实例（`--no-bridge`）照旧用安卓自带的安装器。