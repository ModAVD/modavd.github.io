# The CLI

```
modavd [--root <dir>] [--json] [--quiet] [--verbose] <command> [args]
```

| Command | Description |
| --- | --- |
| `list` | All instances and their status |
| `info <i>` / `status <i>` | Detailed information / status of one instance |
| `create [--index N \| --count N] [--title T] [--memory 6G] [--cpu N] [--data-gb auto\|N] [--fps 15\|30\|60] [--resolution 1080\|720] [--dpi auto\|N] [--orientation landscape\|portrait] [--language host\|preserve\|language] [--timezone host\|preserve\|IANA] [--no-bridge] [--timeout 1200]`, `create --resume N` | Create an instance. It includes the arm64 execution bridge by default, installed on the first boot. `--count N` creates N instances at once; `--resume N` redoes the initialization of one whose creation failed (or was interrupted) |
| `set <i> [--title T] [--memory M] [--cpu N] [--fps 15\|30\|60] [--resolution 1080\|720] [--dpi auto\|N] [--orientation landscape\|portrait] [--data-gb auto\|N] [--language host\|preserve\|language] [--timezone host\|preserve\|IANA] [--diagnostics on\|off] [--sound always\|window\|off] [--app-keepalive on\|off] [--boss-key combination\|none]` | Change the instance settings, the diagnostic mode and the boss key: the diagnostic mode and the boss key apply at once, the other changes take effect on the next start. `--data-gb auto` (the default) is the automatic data disk: 256 GB from the start, growing with what is actually written; a given size is 16–512 GB, can only grow, game data untouched. `--sound` sets the sound: `always`, `window` (only in a boot with a window) or `off` (the default). `--app-keepalive` is [Keep background apps](../guide/apps#keep-background-apps). `--boss-key` is the [boss key](../guide/manager#boss-keys-and-the-tray) and applies at once |
| `regional <i>` | Show the instance's language and time zone (Windows): the manager setting, the host value and Android's current value |
| `delete <i> --yes` | Delete a shut-down instance together with its game data |
| `clone <i> [--title T]` | Copy a shut-down instance into a new one (games, sign-in state and settings included); the new instance takes the smallest free number and otherwise copies the source instance |
| `start <i> [--window \| --headless] [--timeout 300] [--no-bridge] [--launch package[/Activity]]` | Start headless by default; `--window` starts with a window and `--headless` explicitly requests headless mode. Wait until boot and post-boot setup are complete. `--launch` then [opens that app](../guide/apps#opening-an-app-at-start) |
| `stop <i> [--force] [--cancel-create]`, `stop --all [--force]` | Shut down: first ask Android for a clean shutdown; if that fails, sync + kill. `--force` is sync + force-kill. A creating instance refuses by default; add `--cancel-create` to interrupt it and then redo with `create --resume N`. `stop --all` shuts down every running instance and also interrupts any instance being created (no `--cancel-create` needed); to keep an instance that is being created, stop the others one by one by number |
| `bridge <i> install\|uninstall\|verify\|recover-installer\|keep-stock-installer` | Install, uninstall or check the arm64 execution bridge, and restore the app installer |
| `playstore <i> install\|uninstall\|status\|gsfid` | Install, uninstall or check the [Google Play Store](../guide/playstore), and get the GSF ID |
| `proxy <i> [on\|off\|test] [--server URL\|auto] [--add pkg] [--remove pkg] [--apps pkg]` | The [per-app proxy](../guide/app-proxy); the listed apps use the proxy, the others go direct |
| `check [--memory M]` | The System check before starting |
| `components [status]`, `components source [auto\|googledownloads_cn\|tencent\|google]`, `components fetch [--accept-license] [--keep-downloads]` | Show component status, choose the download source, fetch the Google components. `fetch` shows the license first and downloads only after you type `y`; with `--json` it requires `--accept-license`. Only Windows has a component list; other systems return `unsupported` |
| `components fetch --kernelsu`, `components import-ksu <file or folder>… [--lkm-sha256 S]` | Download or import the five component files of [KernelSU](../guide/kernelsu) |
| `components fetch --play-store`, `components import-playstore <file or folder>…` | Download or import the five component files of the [Google Play Store](../guide/playstore) |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`, `ksu <i> module install <zip>… [--no-reboot]`, `ksu <i> module remove <id> [--no-reboot]` | Enable, remove or check [KernelSU](../guide/kernelsu) on this instance, and import or remove modules |
| `gles32 <i> on\|off\|status` | Experimental: make the instance report GLES 3.2 (only the reported version changes) |
| `disk <i> trim\|info\|compact` | Disk reclamation: `trim` triggers one reclaim in the guest so the space held by deleted files goes back to the host (the instance must be running); `info` shows the data disk size; `compact` compacts the data disk while the instance is stopped |
| `game-sources`, `game-apps <type> <source>`, `game-files <type> <source> <package> [path]`, `import-game <type> <source> <target> <package> [--data path] [--overwrite]` | [Import games from MuMu or LDPlayer](../guide/apps#importing-games-from-mumu-or-ldplayer) |
| `collect-info [--instance N]… [--out-dir dir] [--stage-dir dir] [--keep-stage] [--no-explorer]` | Export logs (collect a problem report) as a zip, placed on the desktop and selected in File Explorer by default |
| `report-config [--no-clipboard]` | Copy the configuration info, to the clipboard by default |
| `window <i> show\|hide` | Show or hide the window of an instance started with one; headless instances have no window. In the manager, use the [boss key](../guide/manager#boss-keys-and-the-tray) |
| `install <i> <apk>`, `shell <i> <command>`, `adb <i> -- <args>` | Install an APK, guest command, adb passthrough |
| `update [status\|check\|prepare\|install\|recover]` | Update the ModAVD package of this root folder (emulator, components, scripts and manager); see [Upgrade](../guide/upgrade) |
| `servers`, `version`, `mcp`, `help [command]` | |

- Write `<i>` as `3` or `mas_3` (0–9, except 5). Write memory as `6144`, `6144M` or `6G`; the choices are 3 / 4 / 5 / 6 / 8 GB (default 6 GB). Cores are 2 / 4 / 6 (default 6); frame rate 15 / 30 / 60 (default 60), and another value goes to the nearest step below at the next boot (1–14 becomes 15, above 60 becomes 60).
- Root folder: `--root`; if it is not given, the environment variable `MODAVD_ROOT`; otherwise the folder containing `modavd.exe` or its parent.
- Windowed / headless mode cannot change while an instance is running; shut it down, then start it in the desired mode. `--window` and `--headless` are mutually exclusive. There is no `restart` command; use `stop` followed by `start`.
- adb uses only the root folder's private server (`adbServerPort` in `mas-avd.json`) and never touches the default 5037.
- A normal shutdown first presses HOME so the foreground app can save, then syncs, then lets Android shut down normally; when Android does not shut down in time, it syncs once more and ends the emulator directly, and whatever was written after that sync may be lost. `--force` skips the Android shutdown: sync, then end the emulator directly.

For machine-readable output (`--json`), exit codes and the full option reference, see [the ModAVDManager README](https://github.com/ModAVD/ModAVDManager/blob/main/README.en.md#command-line).

Choose the display preset in the manager’s create or instance settings form, with CLI `--resolution 1080|720`, or with MCP `resolution` in `create_instance` and `update_instance`. New instances default to 1080p (1920×1080 / DPI 280). 720p (1280×720 / DPI 240) uses fewer resources. Changing the preset updates width, height and DPI together, preserves orientation, and takes effect at the next boot. Existing landscape or portrait 1920×1080 configurations stay at 1080p; other configurations, including missing dimensions, stay at 720p. The DPI can also be chosen on its own: CLI `--dpi`, MCP `dpi`, with 160 / 240 / 280 / 320 / 400 / 480; left alone it follows the resolution (1080p 280, 720p 240). The orientation is landscape (the default) or portrait: CLI `--orientation landscape|portrait`, MCP `orientation`. Update your automation tool’s resolution as well.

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

