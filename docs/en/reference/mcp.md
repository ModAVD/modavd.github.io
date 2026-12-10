# MCP

```
modavd mcp --root D:\ModAVD
```

Tools: `list_instances`, `get_instance`, `check_host`, `create_instance`, `update_instance`, `delete_instance`, `start_instance` (with progress; optional `launch` for [opening an app at start](../guide/apps#opening-an-app-at-start)), `stop_instance` (optional `cancel_create` to interrupt a creation in progress), `set_window_visible`, `shell`, `install_apk`, `disk_info` (data disk size), `trim_disk` (reclaim data disk space while running), `compact_disk` (compact the data disk while stopped), `get_app_proxy`, `set_app_proxy` (the [per-app proxy](../guide/app-proxy)).

The options of `create_instance` and `update_instance` (`title`, `memory_mb`, `cpu`, `fps`, `resolution`, `dpi`, `orientation`, `data_partition_gb` and others) take the same levels and defaults as the CLI; when creating, leaving out `data_partition_gb` gives an automatic data disk. `update_instance` also has `data_disk_auto` (switch back to an automatic data disk; not together with `data_partition_gb`), `sound` and `app_keepalive` ([Keep background apps](../guide/apps#keep-background-apps)).

To register it in Claude Code (in PowerShell, `--` must be quoted, or it gets swallowed):

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

Or in a project's `.mcp.json`:

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

