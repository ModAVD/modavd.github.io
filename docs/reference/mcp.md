# MCP

```
modavd mcp --root D:\ModAVD
```

工具：`list_instances`、`get_instance`、`check_host`、`create_instance`、`update_instance`、`delete_instance`、`start_instance`（带进度）、`stop_instance`、`set_window_visible`、`shell`、`install_apk`。管理器 0.4.0 起还有 `get_app_proxy`、`set_app_proxy`（[按应用走代理](../components/app-proxy)）。0.44.0 起 `start_instance` 多了可选参数 `launch`（[开机时打开应用](../components/manager#开机时打开应用)），`update_instance` 多了 `app_keepalive`（[应用保活](../components/manager#应用保活)）。

在 Claude Code 里注册（PowerShell 里 `--` 要加引号，否则会被吞掉）：

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

或者项目的 `.mcp.json`：

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

