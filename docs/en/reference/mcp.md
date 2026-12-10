# MCP

```
modavd mcp --root D:\ModAVD
```

Tools: `list_instances`, `get_instance`, `check_host`, `create_instance`, `update_instance`, `delete_instance`, `start_instance` (with progress), `stop_instance`, `set_window_visible`, `shell`, `install_apk`. Since manager 0.4.0 also `get_app_proxy` and `set_app_proxy` (the [per-app proxy](../components/app-proxy)). From 0.44.0, `start_instance` has an optional `launch` parameter ([opening an app at start](../components/manager#opening-an-app-at-start)) and `update_instance` has `app_keepalive` ([Keep background apps](../components/manager#keep-background-apps)).

To register it in Claude Code (in PowerShell, `--` must be quoted, or it gets swallowed):

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

Or in a project's `.mcp.json`:

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

