# 管理器和命令行

**改什么**：[ModAVDManager](https://github.com/ModAVD/ModAVDManager) 仓库，Go 写的，两个程序：

- 管理器 `ModAVD.exe`：给人用的界面。页面在 `internal/ui/web/`，原生 JS / CSS；
- 命令行 `modavd.exe` 和它的 MCP 服务：给脚本、AUTO-MAS、AI 助手用。

`ModAVD.exe` 后面带命令时也走命令行那份 `internal/cli`，只运行命令、不打开界面，例如 `ModAVD.exe list`。`update install`、`update recover` 和 `mcp` 只能用 `tools\modavd.exe`。新加的命令两个程序里都能用；不能在 `ModAVD.exe` 里跑的，写进 `internal/cli/manager_exe.go` 的 `managerRefusal`。

想找活干，从[管理器的 issue](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aarea%3Amanager) 里挑。使用者看的介绍见[组件：管理器和命令行](../guide/manager)，它在整个 ModAVD 里的位置见[整体架构](./architecture)。

| 想知道 | 看哪里 |
|---|---|
| 代码结构、构建、测试、CI | [开发指南](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/development.md) |
| 命令行的命令、机读输出和退出码 | [命令行](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/cli.md) |
| 开发用的根目录怎么换一段端口 | [高级设置](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/advanced.md) |
| 界面文字怎么写 | [界面文案规范](https://github.com/ModAVD/ModAVDManager/blob/main/docs/ui-text.md) |
| 英文翻译、术语表 | [翻译指南](https://github.com/ModAVD/ModAVDManager/blob/main/docs/i18n.md) |
| Linux 和 macOS 上用的引擎和镜像 | [各平台的引擎和客体](./platforms) |

<a id="单独下载"></a>管理器也能在 [Releases](https://github.com/ModAVD/ModAVDManager/releases) 单独下载，放在哪个目录都行，用 `--root` 指到 ModAVD 根目录。

实测时用单独的 ModAVD 根目录和新建的实例，根目录的端口和日常在用的那个错开。`--json` 输出和错误码是 AUTO-MAS 依赖的，要改含义或删字段，先开 issue。
