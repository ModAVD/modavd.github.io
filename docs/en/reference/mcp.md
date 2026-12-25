# MCP

`modavd mcp` is an MCP server that lets AI tools view and operate the instances in one ModAVD root folder: creating them, changing settings, starting and shutting down, installing APKs, running Android commands, setting the per-app proxy and tidying up the disk.

To register it in Claude Code (in PowerShell, `--` must be quoted, or it gets swallowed):

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

Or put it in a project's `.mcp.json`:

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

- The server can only operate the root folder given with `--root`.
- The tool that deletes an instance is marked as needing your confirmation, and Claude Code asks you every time before it runs. Other clients may ignore the mark, so set this tool to manual approval in the client first.
- The values and defaults of the settings are the same as on the command line; see [Creating and changing settings](./cli#create).

For the parameters, results and behavior of each tool, see [MCP server](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/mcp.md) in ModAVDManager.
