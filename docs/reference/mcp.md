# MCP

```
modavd mcp --root D:\ModAVD
```

工具：`list_instances`、`get_instance`、`check_host`、`create_instance`、`update_instance`、`delete_instance`、`start_instance`（带进度；可选参数 `launch` [开机时打开应用](../guide/apps#开机时打开应用)）、`stop_instance`（可选参数 `cancel_create` 打断新建中的初始化）、`set_window_visible`、`shell`、`install_apk`、`disk_info`（数据盘大小）、`trim_disk`（开机态回收数据盘空间）、`compact_disk`（关机态整理数据盘）、`get_app_proxy`、`set_app_proxy`（[按应用走代理](../guide/app-proxy)）。

`create_instance`、`update_instance` 的选项（`title`、`memory_mb`、`cpu`、`fps`、`resolution`、`dpi`、`orientation`、`data_partition_gb` 等）和命令行的档位、默认值相同；新建时不给 `data_partition_gb` 就是自动扩盘。`update_instance` 还有 `data_disk_auto`（改回自动扩盘，不能和 `data_partition_gb` 一起给）、`sound` 和 `app_keepalive`（[应用保活](../guide/apps#应用保活)）。

在 Claude Code 里注册（PowerShell 里 `--` 要加引号，否则会被吞掉）：

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

或者项目的 `.mcp.json`：

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

