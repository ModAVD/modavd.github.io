# The CLI

```
modavd [--root <dir>] [--json] [--quiet] [--verbose] <command> [args]
```

| Command | Description |
| --- | --- |
| `list` | All instances and their status |
| `info <i>` / `status <i>` | Detailed information / status of one instance |
| `create [--index N] [--title T] [--memory 6G] [--cpu N] [--data-gb N] [--fps 30\|60] [--resolution 1080\|720] [--no-bridge]` | Create an instance. It includes the arm64 execution bridge by default, installed on the first boot |
| `set <i> [--title T] [--memory M] [--cpu N] [--fps F] [--resolution 1080\|720] [--data-gb N] [--app-keepalive on\|off] [--boss-key combination\|none]` | Change settings; they take effect on the next start. `--data-gb` can only grow the disk; game data is untouched. `--app-keepalive` (from 0.44.0) is [Keep background apps](../components/manager#keep-background-apps). `--boss-key` is the [boss key](../components/manager#boss-keys-and-the-tray) and applies at once |
| `delete <i> --yes` | Delete a shut-down instance together with its game data |
| `start <i> [--window \| --headless] [--timeout 300] [--no-bridge] [--launch package[/Activity]]` | Start headless by default; `--window` starts with a window and `--headless` explicitly requests headless mode. Wait until boot and post-boot setup are complete. `--launch` (from 0.44.0) then [opens that app](../components/manager#opening-an-app-at-start) |
| `stop <i> [--force]`, `stop --all` | Shut down: first ask Android for a clean shutdown; if that fails, sync + kill. `--force` is sync + force-kill |
| `bridge <i> install\|uninstall\|verify` | Install, uninstall or check the arm64 execution bridge |
| `proxy <i> [on\|off\|test] [--server URL\|auto] [--add pkg] [--remove pkg] [--apps pkg]` | Since manager 0.4.0: the [per-app proxy](../components/app-proxy); the listed apps use the proxy, the others go direct |
| `check [--memory M]` | The System check before starting |
| `components [status]`, `components source [auto\|googledownloads_cn\|tencent\|google]`, `components fetch [--accept-license] [--keep-downloads]` | Since manager 0.3.0: show component status, choose the download source, fetch the Google components. `fetch` shows the license first and downloads only after you type `y`; with `--json` it requires `--accept-license`. Only Windows has a component list; other systems return `unsupported` |
| `components fetch --kernelsu`, `components import-ksu <file or folder>… [--lkm-sha256 S]` | From 0.44.0: download or import the five component files of [KernelSU](../components/manager#kernelsu) |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`, `ksu <i> module install <zip>… [--no-reboot]`, `ksu <i> module remove <id> [--no-reboot]` | From 0.44.0: enable, remove or check [KernelSU](../components/manager#kernelsu) on this instance, and import or remove modules |
| `game-sources`, `game-apps <type> <source>`, `game-files <type> <source> <package> [path]`, `import-game <type> <source> <target> <package> [--data path]` | From 0.44.0: [import games from MuMu or LDPlayer](../components/manager#importing-games-from-mumu-or-ldplayer) |
| `collect-info [--out-dir D] [--no-explorer]` | Since manager 0.3.0: export logs (collect a problem report) as a zip, placed on the desktop and selected in File Explorer by default |
| `report-config [--no-clipboard]` | Since manager 0.3.0: copy the configuration info, to the clipboard by default |
| `window <i> show\|hide` | Show or hide the window of an instance started with one; headless instances have no window. In the manager, use the [boss key](../components/manager#boss-keys-and-the-tray) |
| `install <i> <apk>`, `shell <i> <command>`, `adb <i> -- <args>` | Install an APK, guest command, adb passthrough |
| `servers`, `version`, `mcp`, `help [command]` | |

- Write `<i>` as `3` or `mas_3` (0–9, except 5). Write memory as `6144`, `6144M` or `6G`; there are only four levels: 3 / 4 / 5 / 6 GB. Cores are 2 / 4 / 6, frame rate 30 / 60.
- Root folder: `--root`; if it is not given, the environment variable `MODAVD_ROOT`; otherwise the folder containing `modavd.exe` or its parent.
- Windowed / headless mode cannot change while an instance is running; shut it down, then start it in the desired mode. `--window` and `--headless` are mutually exclusive. Since 0.3.0 there is no `restart` command; use `stop` followed by `start`.
- adb uses only the root folder's private server (`adbServerPort` in `mas-avd.json`) and never touches the default 5037.
- Shutdown syncs first and then stops, so it does not leave 0-byte files behind.

For machine-readable output (`--json`), exit codes and the full option reference, see [the ModAVDManager README](https://github.com/ModAVD/ModAVDManager/blob/main/README.en.md#command-line).

Choose the display preset in the manager’s create or instance settings form, with CLI `--resolution 1080|720`, or with MCP `resolution` in `create_instance` and `update_instance`. New instances default to 1080p (1920×1080 / DPI 280). 720p (1280×720 / DPI 240) uses fewer resources. Changing the preset updates width, height and DPI together, preserves orientation, and takes effect at the next boot. Existing landscape or portrait 1920×1080 configurations stay at 1080p; other configurations, including missing dimensions, stay at 720p. DPI is not a separate option. Update your automation tool’s resolution as well.

[AUTO-MAS#1837](https://github.com/AUTO-MAS-Project/AUTO-MAS/pull/1837) adds both presets to creation, instance settings and the Python launch path used when no packaged CLI is present. The selected preset survives restarts. Update AUTO-MAS and the packaged CLI before using 1080p; a CLI without preset support reports that an update is needed before it can change the configuration. Older AUTO-MAS versions still force 720p in the Python launch path.

## Per-app proxy {#proxy}

```powershell
tools\modavd.exe proxy 3                                          # show
tools\modavd.exe proxy 3 on --server auto --add com.example.game  # turn on with this computer's proxy setting
tools\modavd.exe proxy 3 --add com.google.android.gms             # add to the list
tools\modavd.exe proxy 3 test                                     # probe the proxy from this computer
tools\modavd.exe proxy 3 off                                      # turn off; the address and the list are kept
```

- Without other arguments it shows the switch, the address and the list; while the instance runs, it adds the state in the instance (whether the rules are in place, whether the proxy answers, which listed apps are not installed yet).
- `on` turns it on, `off` turns it off; `--server` changes the address, `--add` / `--remove` edit the list, `--apps` replaces it. Each can be given several times or comma-separated; `--apps ""` empties the list. They can be combined with `on`.
- `--server` takes the same addresses as the dialog; `auto` takes this computer's proxy setting. The first `on` without an address also means `auto`.
- `test` probes the configured proxy from this computer: which protocol it speaks and whether UDP works through it. A proxy that cannot be reached is exit code 9 (`proxy_unavailable`).
- The setting is stored in `mas-avd.json` under `instances.<i>.appProxy` and goes away with the instance.
- In MCP, the tools are `get_app_proxy` and `set_app_proxy`.

For every option and the `--json` output, see [the ModAVDManager README](https://github.com/ModAVD/ModAVDManager/blob/main/README.en.md#command-line).

