# The manager and CLI

**What you change**: the [ModAVDManager](https://github.com/ModAVD/ModAVDManager) repository, written in Go, with two programs:

- The manager `ModAVD.exe`: the interface for people. Its pages are in `internal/ui/web/`, in plain JS / CSS;
- The CLI `modavd.exe` and its MCP server: for scripts, AUTO-MAS and AI assistants.

To find something to do, pick from the [manager issues](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aarea%3Amanager). For an introduction for users, see [Components: the manager and CLI](../guide/manager); for its place in ModAVD as a whole, see [Overall architecture](./architecture).

| What you want to know | Where to look |
|---|---|
| Code structure, building, testing, CI | [Development guide](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/development.md) |
| The CLI's commands, machine-readable output and exit codes | [Command line](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/cli.md) |
| How to move a development root folder to other ports | [Advanced settings](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/advanced.md) |
| Interface text, the English translation, the glossary | [internal/i18n/README.md](https://github.com/ModAVD/ModAVDManager/blob/main/internal/i18n/README.md) |
| The engine and image used on Linux and macOS | [Engine and guest on each platform](./platforms) |

<a id="downloading-separately"></a>The manager can also be downloaded separately from [Releases](https://github.com/ModAVD/ModAVDManager/releases). It runs from any folder; point `--root` at the ModAVD root folder.

Test with a separate ModAVD root folder and newly created instances, on ports that do not overlap with the root folder you use every day. AUTO-MAS depends on the `--json` output and the error codes; before you change the meaning of a field or remove one, open an issue.
