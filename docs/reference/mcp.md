# MCP

`modavd mcp` 是一个 MCP 服务，让 AI 工具查看和操作一个 ModAVD 根目录下的实例：新建、改设置、开关机、装 APK、执行安卓命令、设应用代理、整理磁盘。

在 Claude Code 里注册（PowerShell 里 `--` 要加引号，否则会被吞掉）：

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

或者写进项目的 `.mcp.json`：

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

- 服务只能操作 `--root` 给的那个根目录。
- 删除实例的工具带「要用户确认」的标记，Claude Code 每次执行前都会先问你。别的客户端不一定认这个标记，用之前先在客户端里把这个工具设成手动批准。
- 设置的可选值和默认值与命令行相同，见[新建和改设置](./cli#create)。

每个工具的参数、返回和行为见 ModAVDManager 的 [MCP 服务](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/mcp.md)。
