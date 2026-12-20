# The CLI

```
modavd [--root <dir>] [--json] [--quiet] [--verbose] <command> [args]
```

Commands are grouped by what they do; for the full options, the `--json` output and exit codes see [the ModAVDManager README](https://github.com/ModAVD/ModAVDManager/blob/main/README.en.md#command-line).

## Global options and common conventions

- `--root <dir>`: Root folder. If it is not given, the environment variable `MODAVD_ROOT`; otherwise the folder containing `modavd.exe` or its parent.
- `--json`: machine-readable output; `--quiet` only prints warnings and error logs; `--verbose` prints debug logs and error causes.
- Write `<i>` as `3` or `mas_3` (0–9, except 5). Write memory as `6144`, `6144M` or `6G`; the choices are 3 / 4 / 5 / 6 / 8 GB (default 6 GB). Cores are 2 / 4 / 6 (default 6); frame rate 15 / 30 / 60 (default 60), and another value goes to the nearest step below at the next boot (1–14 becomes 15, above 60 becomes 60).
- Windowed / headless mode cannot change while an instance is running; shut it down, then start it in the desired mode. `--window` and `--headless` are mutually exclusive. There is no `restart` command; use `stop` followed by `start`.
- adb uses only the root folder's private server (`adbServerPort` in `mas-avd.json`) and never touches the default 5037.
- A normal shutdown first presses HOME so the foreground app can save, then syncs, then lets Android shut down normally; when Android does not shut down in time, it syncs once more and ends the emulator directly, and whatever was written after that sync may be lost. `--force` skips the Android shutdown: sync, then end the emulator directly.

## Resolution and DPI {#resolution}

Choose the display preset in the manager’s create or instance settings form, with CLI `--resolution 1080|720`, or with MCP `resolution` in `create_instance` and `update_instance`. New instances default to 1080p (1920×1080 / DPI 280). 720p (1280×720 / DPI 240) uses fewer resources. Changing the preset updates width, height and DPI together, preserves orientation, and takes effect at the next boot. Existing landscape or portrait 1920×1080 configurations stay at 1080p; other configurations, including missing dimensions, stay at 720p. The DPI can also be chosen on its own: CLI `--dpi`, MCP `dpi`, with 160 / 240 / 280 / 320 / 400 / 480; left alone it follows the resolution (1080p 280, 720p 240). The orientation is landscape (the default) or portrait: CLI `--orientation landscape|portrait`, MCP `orientation`. Update your automation tool’s resolution as well.

[AUTO-MAS#1837](https://github.com/AUTO-MAS-Project/AUTO-MAS/pull/1837) adds both presets to creation, instance settings and the Python launch path used when no packaged CLI is present. The selected preset survives restarts. Update AUTO-MAS and the packaged CLI before using 1080p; a CLI without preset support reports that an update is needed before it can change the configuration. Older AUTO-MAS versions still force 720p in the Python launch path.

## Instances

| Command | Description |
| --- | --- |
| `list` | All instances and their status |
| `info <i>` / `status <i>` | Detailed information / status of one instance |
| `regional <i>` | Show the instance's language and time zone (Windows): the manager setting, the host value and Android's current value |
| `delete <i> --yes` | Delete a shut-down instance together with its game data |
| `clone <i> [--title T]` | Copy a shut-down instance into a new one (games, sign-in state and settings included); in 0.53.0 it takes the lowest free number; the next release prefers a slot after the existing instances. Other settings copy from the source |

### create

**Next release on Windows (not yet released):** `modavd create` without `--engine` will create Android 17; `--engine next` remains accepted. `--engine classic` will return a usage error (exit code 2): “Creating Android 14 instances is no longer supported. Existing Android 14 instances still work.” HTTP and MCP creation will also be Android 17 only. `clone` will no longer clone classic instances; cloning new-engine instances is unchanged.

Create an instance. The classic engine supports installing the arm64 execution bridge by default. In the next release, [install the new-engine bridge separately](../guide/bridge#next-bridge). `--count N` creates N instances at once; `--resume N` redoes the initialization of one whose creation failed or was interrupted. When `--index` is omitted, the next release takes a free slot after the highest existing number if possible, otherwise it fills an earlier gap.

```
# --fps F: Classic: 15, 30 or 60 Hz; other positive integers round down, with a 15 Hz minimum
modavd create [--index N | --count N] [--title T] [--memory 6G] [--cpu N] [--data-gb auto|N] [--fps F] [--resolution 1080|720] [--dpi auto|N] [--orientation landscape|portrait] [--language host|preserve|language] [--timezone host|preserve|IANA] [--no-bridge] [--engine next] [--timeout 1200]
modavd create --resume N
```

| Option | Description |
| --- | --- |
| `--index N` / `--count N` | Create one with the given number / create N at once |
| `--title T` | Instance title |
| `--memory 6G` | Memory, 6 GB by default |
| `--cpu N` | Cores, 6 by default |
| `--data-gb auto\|N` | Data disk: `auto` sets automatic mode; `N` sets a size. The new engine has supported automatic growth since 0.53.0. The disk status shows how far the instance can actually grow |
| `--fps F` | Target refresh rate, 60 Hz by default. Classic uses 15, 30 or 60 Hz; other positive integers round down to a preset, with a minimum of 15 Hz. See below for the next new-engine presets |
| `--resolution 1080\|720` | Resolution, see [Resolution and DPI](#resolution) |
| `--dpi auto\|N` | DPI, see [Resolution and DPI](#resolution) |
| `--orientation landscape\|portrait` | Orientation, see [Resolution and DPI](#resolution) |
| `--language host\|preserve\|language` | Language |
| `--timezone host\|preserve\|IANA` | Time zone |
| `--no-bridge` | No arm64 execution bridge this time (classic engine; the new-engine bridge is not installed automatically) |
| `--engine next` | Create an instance of the new engine (preview); the classic engine is the default in 0.53.0. See [Android 17 (new engine)](../guide/next-engine) |
| `--timeout 1200` | How many seconds the whole thing may take, 1200 by default |
| `--resume N` | Redo the initialization of one whose creation failed (or was interrupted) |

**Windows new engine in the next release:** `create` and `set` accept 1–6 cores and 1024–6144 MB, for example `--cpu 3 --memory 1536`. For `--fps F`, choose 15, 30, 60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 360, 480 or 500 Hz. Existing valid values are not automatically changed, and the classic engine's settings are unchanged. This sets a target refresh rate, not a measured frame rate.

### set

Change the instance settings, the diagnostic mode and the boss key: the diagnostic mode and the boss key apply at once, the other changes take effect on the next start.

```
# --fps F: Classic: 15, 30 or 60 Hz; other positive integers round down, with a 15 Hz minimum
modavd set <i> [--title T] [--memory M] [--cpu N] [--fps F] [--resolution 1080|720] [--dpi auto|N] [--orientation landscape|portrait] [--data-gb auto|N] [--language host|preserve|language] [--timezone host|preserve|IANA] [--diagnostics on|off] [--sound always|window|off] [--app-keepalive on|off] [--boss-key combination|none]
```

| Option | Description |
| --- | --- |
| `--title T` | Instance title |
| `--memory M` | Memory |
| `--cpu N` | Cores |
| `--fps F` | Target refresh rate. Classic uses 15, 30 or 60 Hz; other positive integers round down to a preset, with a minimum of 15 Hz. The new engine uses the same presets as `create` |
| `--resolution 1080\|720` | Resolution, see [Resolution and DPI](#resolution) |
| `--dpi auto\|N` | DPI, see [Resolution and DPI](#resolution) |
| `--orientation landscape\|portrait` | Orientation, see [Resolution and DPI](#resolution) |
| `--data-gb auto\|N` | Data disk: `auto` (the default) is the automatic data disk, 256 GB from the start, growing with what is actually written; a given size is 16–512 GB, can only grow, game data untouched |
| `--language host\|preserve\|language` | Language |
| `--timezone host\|preserve\|IANA` | Time zone |
| `--diagnostics on\|off` | Diagnostic mode, applies at once |
| `--sound always\|window\|off` | Sound: `always`, `window` (only in a boot with a window) or `off` (the default) |
| `--app-keepalive on\|off` | [Keep background apps](../guide/apps#keep-background-apps) |
| `--boss-key combination\|none` | The [boss key](../guide/manager#boss-keys-and-the-tray), applies at once |

**Next release:** The disk growth precheck for new-engine Google Play instances credits only space from interrupted resize copies verified to belong to the instance. The precheck does not delete anything. Verified leftovers are removed at the next boot even if KernelSU is off; unverified files are left alone.

## Running

### start

Start, headless by default; `--window` starts with a window and `--headless` explicitly requests headless mode. Wait until boot and post-boot setup are complete.

```
modavd start <i> [--window | --headless] [--timeout 300] [--no-bridge] [--launch package[/Activity]]
```

- `--timeout 300`: how many seconds to wait at most, 300 by default.
- `--no-bridge`: do not install the execution bridge this time.
- `--launch`: after boot, [open that app](../guide/apps#opening-an-app-at-start).

### stop

Shut down: first ask Android for a clean shutdown; if that fails, sync + kill.

```
modavd stop <i> [--force] [--cancel-create]
modavd stop --all [--force]
```

- `--force`: sync + force-kill, skipping the Android shutdown.
- `--cancel-create`: a creating instance refuses by default; add this to interrupt it, then redo with `create --resume N`.
- `stop --all`: shuts down every running instance and also interrupts any instance being created (no `--cancel-create` needed); to keep an instance that is being created, stop the others one by one by number.

| Command | Description |
| --- | --- |
| `window <i> show\|hide` | Show or hide the window of an instance started with one; headless instances have no window. In the manager, use the [boss key](../guide/manager#boss-keys-and-the-tray) |
| `install <i> <apk>` | Install an APK |
| `shell <i> <command>` | Guest command |
| `adb <i> -- <args>` | adb passthrough |

## Instance features

| Command | Description |
| --- | --- |
| `bridge <i> install\|uninstall\|verify\|recover-installer\|keep-stock-installer` | Install, uninstall or check the arm64 execution bridge, and restore the app installer |
| `playstore <i> install\|uninstall\|status\|gsfid` | Install, uninstall or check the [Google Play Store](../guide/playstore), and get the GSF ID |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`, `ksu <i> module install <zip>… [--no-reboot]`, `ksu <i> module remove <id> [--no-reboot]` | Enable, remove or check [KernelSU](../guide/kernelsu) on this instance, and import or remove modules |
| `gles32 <i> on\|off\|status` | Experimental: make the instance report GLES 3.2 (only the reported version changes) |
| `disk <i> trim\|info\|compact` | Disk reclamation: `trim` triggers one reclaim in the guest so the space held by deleted files goes back to the host (the instance must be running); `info` shows the data disk size; `compact` compacts the data disk while the instance is stopped |

**Next release:** On eligible new-engine instances, `bridge <i> install`, `uninstall` and `restore` install or disable the bridge, or restore the stock translator. See the [new-engine bridge](../guide/bridge#next-bridge). Use `app-root <i> status` to check the manager app on demand; if it cannot be checked, the status is unknown.

### Per-app proxy {#proxy}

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

## Components and updates

`update [status|check|prepare|install|recover]` updates the ModAVD package of this root folder (emulator, components, scripts and manager); see [Upgrade](../guide/upgrade).

### components

**Next release on Windows:** `components fetch`, with or without `--engine next`, will no longer download Android 14 images or their Play Store components. `fetch --engine classic` will return a usage error. Existing classic instances can keep using downloaded images and store components, or import already available store files with `components import-playstore`. Classic KernelSU components will remain downloadable separately.

Show component status, choose the download source, fetch the Google components. Only Windows has a component list; other systems return `unsupported`.

```
modavd components [status]
modavd components source [auto|googledownloads_cn|tencent|google]
modavd components fetch [--accept-license] [--keep-downloads] [--engine next]
modavd components fetch --kernelsu
modavd components fetch --play-store
modavd components import-ksu <file or folder>… [--lkm-sha256 S]
modavd components import-playstore <file or folder>…
```

- `source` chooses the download source: `auto`, `googledownloads_cn`, `tencent` or `google`.
- `fetch` shows the license first and downloads only after you type `y`; with `--json` it requires `--accept-license`.
- `fetch --engine next` fetches the Android 17 system image the new engine needs; see [Android 17 (new engine)](../guide/next-engine).
- `fetch --kernelsu` downloads the five [KernelSU](../guide/kernelsu) files for classic instances, and `import-ksu` imports them from a file or folder. In 0.53.0, `fetch --play-store` and `import-playstore` do the same for the classic [Google Play Store](../guide/playstore).

## Importing games

| Command | Description |
| --- | --- |
| `game-sources`, `game-apps <type> <source>`, `game-files <type> <source> <package> [path]`, `import-game <type> <source> <target> <package> [--data path] [--overwrite]` | Import games from MuMu or LDPlayer; the type is `mumu` or `ldplayer`; see [Apps and games](../guide/apps) |
| `game-sources --target <new instance number>`, `game-apps modavd <old instance number> --target <new instance number>`, `game-files modavd <old instance number> <package> [path] --target <new instance number>`, `import-game modavd <old instance number> <new instance number> <package>` | Import from an existing instance on this computer into a new-engine instance; see [Apps and games](../guide/apps#from-old-instance). `game-sources` without `--target` does not list the old instances on this computer; `--data` cannot be used, because the whole `Android/data` and `Android/obb` are moved |

**Next release:** With LDPlayer 14 and 9 installed, select the source using the `index@installation-id` from `game-sources`. A bare index still prefers LDPlayer 14. For a local import, the CLI lists resource directories skipped due to permissions. See [Apps and games](../guide/apps#from-old-instance).

## Computer check, diagnostics and logs

| Command | Description |
| --- | --- |
| `check [--memory M]` | The system check before starting |
| `collect-info [--instance N]… [--out-dir dir] [--stage-dir dir] [--keep-stage] [--no-explorer]` | Export logs (collect a problem report) as a zip, placed on the desktop and selected in File Explorer by default |
| `report-config [--no-clipboard]` | Copy the configuration info, to the clipboard by default |

## Other

| Command | Description |
| --- | --- |
| `servers` | Make sure the private adb server and the adb server used by scripts are running |
| `version` | The modavd version and protocol version |
| `mcp` | Serve MCP over stdin / stdout; see [MCP](./mcp) |
| `help [command]` | Show help |
