# The manager and CLI

Since ModAVD 0.36.0 the package includes two management programs. Their source is in [ModAVDManager](https://github.com/ModAVD/ModAVDManager):

| Program | Location | Who uses it |
|---|---|---|
| The manager `ModAVD.exe` | Package root | People: instance cards, start and stop, create, settings, screen view, logs |
| The CLI `modavd.exe` | `tools\` | Scripts, AUTO-MAS and AI assistants; `modavd mcp` is an MCP server |

Instance files and `mas-avd.json` are written the same way as in AUTO-MAS, so instances created by either one can be started by the other.

## The manager

Double-click `ModAVD.exe` in the package root. It starts a local server that listens only on 127.0.0.1, then opens a window in Edge app mode (Edge comes with Windows 10 / 11); if Edge is not found, it uses the default browser. The page is embedded in the program and does not use the network.

- Features: instance cards (with a screen thumbnail when the instance is online), start and stop (with progress), create, settings, delete, screen view (a click is a tap; Back / Home / Recents), logs, install APK, open folder; light / dark / follow system. The top bar has three entries: [Components, Problem reports and Settings](#components-problem-reports-and-settings). Since manager 0.4.0 there is also the [per-app proxy](../guide/app-proxy).
- The manager always starts instances with a window. Headless starts are only on the command line (`start <i>` is headless by default, and so is MCP's `start_instance`), for automation such as AUTO-MAS; the manager has no headless start. A headless instance has the headless mark on its card (see below) and can also be shut down here.
- **Instance cards**: just a name line and a configuration line.
  - Small marks to the right of the name, shown only when the feature is on: a cat head is the [per-app proxy](../guide/app-proxy#mark), “G” means the Google Play Store is installed, “K” means [KernelSU](#kernelsu) is enabled, and a monitor with a slash means it runs headless. Hover over a mark to see what it means.
  - Click **ADB** at the right end of the configuration line to copy the instance's adb address. The instance's number is in the hover text of its name.
  - When a start or a creation failed, a red status label sits to the right of the name: hover over it for the reason and the advice, and click it to open that task in **Problem reports**.
- **Boot screen** (from 0.44.0, Windows only): on a start with a window, a boot screen covers the emulator window as soon as it appears. It shows the progress and the current step, and stays until the post-boot setup is done. Meanwhile the emulator's screen and toolbar cannot be clicked and keyboard input does not reach it; the window can still be moved, resized and hidden with the boss key. A headless start has no boot screen.
- **“Running”** (from 0.44.0): the instance counts as “Running” only once Android has booted and the post-boot setup is done; during the setup its card is marked “Starting”. The card view does not mark “Running” or “Shut down”, since the screen and the **Start** / **Shut down** button already say it; the status column of the list view still does. The setup is waited for at most 60 seconds; after that the instance counts as running and the setup carries on. The status in the CLI and MCP works the same way (`online` / `starting`).
- An instance with the [Google Play Store](../guide/playstore) installed (from 0.44.0) has a “G” mark to the right of its name on the card; hovering shows “Google Play Store installed”. The “Notes” column of `list` on the command line says the same.
- Instances have Android's notification sound off by default (from 0.44.0); notifications still show. It is turned off only once per instance, so if you turn it back on in Android's settings, it stays on.
- One server runs per root folder; double-clicking again only reopens the window. The log is at `<root>\logs\modavd-ui.log`.
- After you close the window, it waits for the running tasks to finish before it exits. Since manager 0.8.0 the Windows manager stays in the tray instead; see below.

### Boss keys and the tray

Since manager 0.8.0, Windows only.

- **Boss key**: each instance running with a window has a global hot key. Press it once to hide this instance's emulator window, and again to bring it back.
  - While hidden, the instance keeps rendering and screenshots keep working, so automation is not affected. It has no taskbar button. When it comes back, its position and size are the same as before.
  - A headless instance has no window, so its boss key does nothing.
- **Default key**: instances 0–9 use Ctrl+Alt+Shift+number, with the digit row of the main keyboard (for example, instance number 1 is Ctrl+Alt+Shift+1). Instances above 9 have no boss key by default.
- **Where to change it**: in the instance's settings, next to diagnostic mode.
  - Click the field and press the combination. It needs at least one of Ctrl, Alt and Shift; combinations with Win are refused.
  - It can be cleared, which leaves the instance without a boss key.
  - A change applies at once, without restarting the instance.
  - On the command line it is `set <i> --boss-key <combination>` (`none` for no key), and `info` shows it.
  - It is stored as `bossKey` under the instance in `mas-avd.json`; when it is not written, the default applies.
- **Several instances on one key**: this is not a conflict. A press hides them all if any of them shows its window, and shows them all if all are hidden. It looks at whether the windows show right now, so windows hidden by AUTO-MAS or `window <i> hide` come back too.
- **Key taken by another program**: the settings page shows a warning icon next to it, and hovering says to pick another key; no dialog pops up. With managers of two root folders open on one computer, their default keys collide, and the one opened later shows the warning.
- **Tray**:
  - The manager puts an icon in the tray. After you close the manager window, the manager stays in the tray and the boss keys keep working.
  - A left click on the icon brings every hidden window back.
  - The right-click menu has “Open manager” and “Exit”. Exiting first shows the hidden windows, and waits for running tasks to finish.
  - The manager registers the boss keys, so if you only use AUTO-MAS and never open the manager, there are no boss keys. Open the manager once and leave it in the tray to get them.

### Keep background apps

From 0.44.0, an instance's settings have a “Keep background apps” switch. It takes effect at the next boot.

- Off (the default): when a third-party app has been out of the foreground for 60 seconds, ModAVD stops it; bringing the app back to the foreground before then cancels the timer. The launcher, the active keyboard, system apps and Google services are left alone.
- On: background apps stay. Turn it on if a game should keep downloading or running in the background.
- On the command line it is `set <i> --app-keepalive on|off`; MCP's `update_instance` takes `app_keepalive`.

### Opening an app at start

From 0.44.0, a start can carry an app's package name and open that app once the instance is ready. This suits a desktop shortcut that starts an instance straight into a game.

- Manager: `ModAVD.exe --start <index> --launch <package>` starts that instance with a window and opens the app when it is ready. If the manager is already running, the running one does it.
- CLI: `start <i> --launch <package>`.
- MCP: the `launch` parameter of `start_instance`.
- You can also write `package/Activity` to open that activity directly. If the app is not installed or does not open, the instance stays running and only the result reports it.
- The CLI's exit code is then not 0: 3 if the app is not installed (`app_not_installed`), 7 if it cannot be opened (no launcher entry, or `am start` fails; `app_launch_failed`), and 6 if it is not in the foreground within 30 seconds (`timeout`). With `--json` the envelope's `ok` is still `true`, and the app's result is in `data.app`: its `ok` is `false` and its `code` is one of the above. The exit code of `ModAVD.exe --start` does not reflect this; check the result of that start task in the manager.

### Importing games from MuMu or LDPlayer

From 0.44.0, Windows only.

1. Start the ModAVD instance you want to import into (create one first if needed).
2. In that instance's “More actions”, click “Import games from an emulator…” and pick a MuMu or LDPlayer source instance and the game. A source instance that is not running is started when needed.
3. Ticking a game copies its installer (with all split APKs) and its OBB files. To bring resources it has already downloaded, expand Android/data and tick resource files or folders; do not tick accounts, saves or settings.
4. Keep the game closed on both sides while importing. When it is done you can close the source instance yourself.

- The game may still have to download some resources; sign in again inside the game on ModAVD.
- When LDPlayer 14 and 9 are both installed, 14 is read first.
- CLI: `game-sources` lists MuMu and LDPlayer instances, `game-apps <type> <source>` and `game-files <type> <source> <package> [path]` show apps and resources, and `import-game <type> <source> <target> <package> [--data path]` imports. The type is `mumu` or `ldplayer`; `--data` can be given several times. For example, to import the downloaded *Arknights* resources from LDPlayer instance 1 into the running ModAVD instance 2: `modavd import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles`.

### An instance does not start while a game with anti-cheat is open

When Windows refuses to create the virtual machine (the emulator log says `WHPX: Failed to setup partition, hr=80070005`), from 0.44.0 the start error says why: most likely a game with kernel-level anti-cheat (such as one that uses EA AntiCheat) is open on the computer, or security software is blocking it.

- Quit that game, and close its anti-cheat background service too if it is still running, then start again. There is no need to restart the computer.
- If no such game is open, check whether security software is blocking virtualization.
- With `--json` on the command line, the error's `details.reason` is `hypervisor_access_denied`.

## KernelSU (experimental) {#kernelsu}

From 0.44.0. KernelSU gives apps in Android root access and can install KernelSU modules. ModAVD enables it only on the instance you choose: it builds a separate boot image (ramdisk) with KernelSU for that instance and leaves the shared system image alone, so other instances are not affected. Only the Android 14 (API 34) image on Windows x86_64 is supported.

### Enabling it

1. Get the components: click “Components” in the manager's top bar, unfold “KernelSU components (experimental)” under “Optional components” and click “Download…”; or run `tools\modavd.exe components fetch --kernelsu`. If the components are not all there when you click “Enable KernelSU (experimental)…” in an instance's “More actions”, the manager takes you to this row first as well.
   - It downloads five files: the kernel module `kernelsu.ko`, plus `ksuinit`, `ksud`, `KernelSU.apk` and `meta-overlayfs.zip`. Each one is checked against a built-in size and SHA-256, and they go into `sdk\kernelsu\` in the root folder.
   - If you already have the five files, click “Use my own files…” in the same row, or run `components import-ksu <file or folder>…`. A `kernelsu.ko` you built yourself also needs `--lkm-sha256 <SHA-256>` and must match the full kernel version.
2. In the instance's “More actions”, click “Enable KernelSU (experimental)…”. After you confirm, the manager cold-boots the instance twice to activate the module system; the first time it may first check the guest data with the stock image. An instance that was shut down is shut down again afterwards. On the command line it is `ksu <i> install`, and `ksu <i> status` shows the state.
3. Import modules: in “More actions”, click “Import KernelSU modules…”. You can pick several `.zip` files at once; they are installed in dependency order and take effect after one cold boot. On the command line, `ksu <i> module install <zip>… [--no-reboot]` installs, `ksu <i> modules` lists the installed ones, and `ksu <i> module remove <id> [--no-reboot]` removes one.

### Risks

- Modules run as root in Android. Only use modules from sources you trust.
- With it enabled, the guest's existing root traces are still there, and there are more: the KernelSU manager app, the kernel module and so on. Games and apps may detect them, and some games refuse to run or penalize the account because of it.

### Known issues

- An instance with it enabled takes a few extra seconds to shut down each time (unmounting `/data` times out during Android's shutdown), and runs an extra disk check at its next start. No data loss was seen in testing; the cause is still being investigated, see [ModAVD/ModAVD#309](https://github.com/ModAVD/ModAVD/issues/309).
- With it enabled, system calls are slower (each about 12–25% slower), so the instance performs somewhat worse than without it. The effect on game frame rates has not been measured yet, see [ModAVD/ModAVD#311](https://github.com/ModAVD/ModAVD/issues/311). For performance measurements and benchmarks, use an instance without KernelSU.

### Removing it

- In “More actions”, click “Remove KernelSU…”, or run `ksu <i> uninstall`, to go back to the stock boot. The apps and data in the guest are kept by default.
- To also clear the KernelSU data and app, tick “Remove the KernelSU data and app installed by Manager (keep the shared module directory)”, or run `ksu <i> uninstall --purge --yes`.
- If the instance no longer starts after enabling it, shut it down, then remove it as above.

The kernel module comes from the official releases of [ModAVD/ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases), built for the kernel of ModAVD's system image; the other four files come from the official releases of KernelSU and meta-overlayfs. None of the five files is in the package; they are downloaded only when you use the feature. For licenses, see [Licenses and source code](../guide/license#third-party-apps).

## Components, problem reports and settings

A note on version numbers: "since manager 0.3.0" below is the version of ModAVDManager itself (the manager and the CLI share one version number). It is a different numbering from the ModAVD package version (such as 0.38.2); the package's release notes say which manager version it contains.

The manager's top bar has three entries, from left to right: **Components**, **Problem reports** and **Settings**. Each opens a dialog, and the CLI has matching commands.

**Components** (a puzzle-piece icon) has **System check** at the top and **Optional components** below:

| In the dialog | CLI | What it does |
| --- | --- | --- |
| **System check** | `check` | The check before starting. Each item that did not pass or needs a look has its own row, saying what was found and what to do; the rest are folded into one row, “The other N passed”, which you can unfold. **Check again** at the bottom runs it again |
| **Required components** (a row of System check) | `components status` | Whether the emulator, adb and the system image are installed, one row each when unfolded. The row unfolds by itself when components are missing |
| **Fetch components** (the last row of the unfolded **Required components**, only when components are missing) | `components fetch` | Since manager 0.3.0. Downloads adb and the system image from the official source: pick a download source, read Google's license, and only after you agree does it download; shows progress and a Cancel button |
| **Optional components** | `components fetch --play-store`, `components fetch --kernelsu` and others | One row each for **Google Play Store service** and **KernelSU components (experimental)**. Unfolded, a row explains it and has two buttons, **Download…** and **Use my own files…**; see [Google Play Store](../guide/playstore) and [KernelSU](#kernelsu) |

**Problem reports** (a speech bubble with an exclamation mark), since manager 0.3.0, has two blocks:

| In the dialog | CLI | What it does |
| --- | --- | --- |
| **Export logs** | `collect-info` | A line under the buttons says which instances will be included (running ones and those started in the last 7 days are ticked by default); unfold it to change the ticks. The list shows the instances' names. Click **Export logs** to pack logs, configuration and computer info into one zip on the desktop, then it shows the path and a privacy note (read-only; no network, no upload). With no instance ticked it still exports the computer and component info |
| **Copy configuration info** (the button next to **Export logs**) | `report-config` | Puts the computer's configuration and the games installed in running instances into one block of text, copies it to the clipboard and shows it (read-only) |
| **Recent tasks and messages** | none | Tasks that are running or just finished (creating, starting, shutting down, installing APKs, disk jobs, fetching components, exporting logs and so on); a failed one shows the reason and the advice. Below them are the manager's messages. They are still there when you close and reopen the dialog |

**Settings** (a gear icon) has two blocks:

- **Update**: the update source and the update itself; see [Upgrade](../guide/upgrade).
- **General**: the interface language, the path of the root folder and **Open folder**.

**Entries that turn red**:

- While this root folder cannot start instances (a required check did not pass, including missing required components), **Components** turns red and pulses; hovering shows why, and opening it takes you straight to the item that did not pass. Meanwhile **Start** on a card does not start the instance: its hover text says to go to **Components** in the top bar first, and clicking it opens **Components**.
- While there is a failed task you have not seen, **Problem reports** turns red and pulses; hovering shows which ones failed. Opening it takes you straight to that failure, with the reason and the advice; once seen, the entry goes back to normal.

Also:

- For the full steps of fetching components, the download sources and error handling, see [Install](../guide/install#_2-fetch-the-google-components).
- For what is collected and what is safe to post publicly, see [Reporting problems](../guide/feedback) and [Privacy](../guide/privacy).
- In packages 0.38.1 and earlier, fetching components, exporting logs (then called collecting problem info) and copying the configuration info were three `.bat` files in the package root; from 0.38.2 they are gone and the manager and CLI do them.

## The CLI

```
modavd [--root <dir>] [--json] [--quiet] [--verbose] <command> [args]
```

| Command | Description |
| --- | --- |
| `list` | All instances and their status |
| `info <i>` / `status <i>` | Detailed information / status of one instance |
| `create [--index N] [--title T] [--memory 6G] [--cpu N] [--data-gb N] [--fps 30\|60] [--resolution 1080\|720] [--no-bridge]` | Create an instance. It includes the arm64 execution bridge by default, installed on the first boot |
| `set <i> [--title T] [--memory M] [--cpu N] [--fps F] [--resolution 1080\|720] [--data-gb N] [--app-keepalive on\|off] [--boss-key combination\|none]` | Change settings; they take effect on the next start. `--data-gb` can only grow the disk; game data is untouched. `--app-keepalive` (from 0.44.0) is [Keep background apps](#keep-background-apps). `--boss-key` is the [boss key](#boss-keys-and-the-tray) and applies at once |
| `delete <i> --yes` | Delete a shut-down instance together with its game data |
| `start <i> [--window \| --headless] [--timeout 300] [--no-bridge] [--launch package[/Activity]]` | Start headless by default; `--window` starts with a window and `--headless` explicitly requests headless mode. Wait until boot and post-boot setup are complete. `--launch` (from 0.44.0) then [opens that app](#opening-an-app-at-start) |
| `stop <i> [--force]`, `stop --all` | Shut down: first ask Android for a clean shutdown; if that fails, sync + kill. `--force` is sync + force-kill |
| `bridge <i> install\|uninstall\|verify` | Install, uninstall or check the arm64 execution bridge |
| `proxy <i> [on\|off\|test] [--server URL\|auto] [--add pkg] [--remove pkg] [--apps pkg]` | Since manager 0.4.0: the [per-app proxy](../guide/app-proxy); the listed apps use the proxy, the others go direct |
| `check [--memory M]` | The System check before starting |
| `components [status]`, `components source [auto\|googledownloads_cn\|tencent\|google]`, `components fetch [--accept-license] [--keep-downloads]` | Since manager 0.3.0: show component status, choose the download source, fetch the Google components. `fetch` shows the license first and downloads only after you type `y`; with `--json` it requires `--accept-license`. Only Windows has a component list; other systems return `unsupported` |
| `components fetch --kernelsu`, `components import-ksu <file or folder>… [--lkm-sha256 S]` | From 0.44.0: download or import the five component files of [KernelSU](#kernelsu) |
| `ksu <i> install\|uninstall [--purge --yes]\|status\|modules`, `ksu <i> module install <zip>… [--no-reboot]`, `ksu <i> module remove <id> [--no-reboot]` | From 0.44.0: enable, remove or check [KernelSU](#kernelsu) on this instance, and import or remove modules |
| `game-sources`, `game-apps <type> <source>`, `game-files <type> <source> <package> [path]`, `import-game <type> <source> <target> <package> [--data path]` | From 0.44.0: [import games from MuMu or LDPlayer](#importing-games-from-mumu-or-ldplayer) |
| `collect-info [--out-dir D] [--no-explorer]` | Since manager 0.3.0: export logs (collect a problem report) as a zip, placed on the desktop and selected in File Explorer by default |
| `report-config [--no-clipboard]` | Since manager 0.3.0: copy the configuration info, to the clipboard by default |
| `window <i> show\|hide` | Show or hide the window of an instance started with one; headless instances have no window. In the manager, use the [boss key](#boss-keys-and-the-tray) |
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

## MCP

```
modavd mcp --root D:\ModAVD
```

Tools: `list_instances`, `get_instance`, `check_host`, `create_instance`, `update_instance`, `delete_instance`, `start_instance` (with progress), `stop_instance`, `set_window_visible`, `shell`, `install_apk`. Since manager 0.4.0 also `get_app_proxy` and `set_app_proxy` (the [per-app proxy](../guide/app-proxy)). From 0.44.0, `start_instance` has an optional `launch` parameter ([opening an app at start](#opening-an-app-at-start)) and `update_instance` has `app_keepalive` ([Keep background apps](#keep-background-apps)).

To register it in Claude Code (in PowerShell, `--` must be quoted, or it gets swallowed):

```powershell
claude mcp add --transport stdio --scope user modavd '--' D:\ModAVD\tools\modavd.exe mcp --root D:\ModAVD
```

Or in a project's `.mcp.json`:

```json
{"mcpServers": {"modavd": {"command": "D:\\ModAVD\\tools\\modavd.exe", "args": ["mcp", "--root", "D:\\ModAVD"]}}}
```

## Downloading separately

The manager has its own version number (from v0.1.0) and is released separately on [ModAVDManager Releases](https://github.com/ModAVD/ModAVDManager/releases).

- Normally just use the copy that comes in the ModAVD package; it is replaced together with the package when you upgrade.
- A separately downloaded package can go in any folder; point it at the ModAVD root folder with `--root` or `MODAVD_ROOT`. Do not extract it into the ModAVD root folder and overwrite the files from the package.
- After downloading, check the hash against `SHA256SUMS.txt` in the release.
