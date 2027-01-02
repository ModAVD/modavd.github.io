# The CLI

`tools\modavd.exe` does most of what the manager does and suits scripts. This page shows the common commands. For every command and option, the `--json` output and the exit codes, see the [CLI reference](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/cli.md) in ModAVDManager, or run `modavd help <command>` to see what your version supports.

## How to use it {#usage}

Open a terminal in the ModAVD root folder and run, for example, `.\tools\modavd.exe list`. From another folder, use the full path, for example `D:\ModAVD\tools\modavd.exe list`; it finds the root folder it is in by itself. If you downloaded `modavd.exe` separately and it is not inside a root folder, name the root with `--root <folder>` or the environment variable `MODAVD_ROOT`.

- `<number>` is the instance number, written as `3` or `mas_3`. The numbers are 0–9, without 5.
- With `--json`, standard output is a single line of JSON and the log goes to standard error.
- adb uses the root folder's own server and never starts the default one on 5037. If an adb server is already running on 5037, running instances are registered there too (with names like `emulator-20010`) so that other tools can find them; to turn that off, set `shareDefaultAdbServer` to `false` in `mas-avd.json`. `list` shows each instance's adb address.
- On Windows, `ModAVD.exe` in the root folder runs these commands too, for example `ModAVD.exe --json list`, with the same output and exit codes. This is for programs that only know `ModAVD.exe`. `update install`, `update recover` and `mcp` are the exceptions. In a terminal, keep using `tools\modavd.exe`: the terminal does not wait for `ModAVD.exe` to finish.

### Differences on Linux {#linux}

In the Linux x64 package, the CLI is `./modavd` in the root folder, for example `./modavd list`. The examples on this page are written for Windows; replace `.\tools\modavd.exe` with `./modavd`. Instances are not registered with the adb server on 5037 by default; to register them, set `shareDefaultAdbServer` to `true`.

These do not work on Linux:

- Copies and backups: `clone`, `export`, `import`
- The app proxy and game import: `proxy`, `game-sources`, `game-apps`, `game-files`, `import-game`
- Disk and window: everything in `disk` except `info`, and `hide` in `window`
- Components and updates: `components fetch`, `update install`, `update recover` (to update the package, see [Upgrade](../guide/upgrade#linux))
- Options of `set`: `--data-gb`, `--app-keepalive`, `--next-installer`, `--boss-key`

## Common commands {#common}

```powershell
.\tools\modavd.exe list                          # status, adb address and settings of all instances
.\tools\modavd.exe info 1                        # details of one instance
.\tools\modavd.exe start 1                       # start in the background, without a window
.\tools\modavd.exe start 1 --window              # start with a window; opens one if it already runs in the background
.\tools\modavd.exe start 1 --launch com.example.game   # open an app once it has started
.\tools\modavd.exe launch 1 com.example.game     # open an app in a running instance
.\tools\modavd.exe window 1 hide                 # hide the window; show brings it back
.\tools\modavd.exe stop 1                        # shut down normally
.\tools\modavd.exe stop --all                    # shut down all of them
.\tools\modavd.exe install 1 D:\game.apk         # install an APK
.\tools\modavd.exe shell 1 getprop ro.build.version.release   # run a command in Android
.\tools\modavd.exe clone 1 --title Second        # copy an instance that is off
.\tools\modavd.exe export 1 D:\backup.modavd     # export to a backup file; import reads it back
.\tools\modavd.exe delete 1 --yes                # delete the instance and all data in it
```

- `start` returns once Android has booted and the boot settings are done. There is no `restart`; use `stop`, then `start`.
- On Linux, add `--wait` when you open a game with a window, and the command returns once the game has exited: `./modavd start 1 --window --launch com.example.game --wait`. Windows does not support `--wait`: the command fails with exit code 4 and does not start the instance.
- To move an instance from a window to the background, use `stop`, then `start`.
- `stop` lets the app in the foreground save, syncs the data and has Android shut down normally. `--force` skips Android's shutdown; use it only when the instance does not respond.

## Creating and changing settings {#create}

<a id="set"></a><a id="resolution"></a>

```powershell
.\tools\modavd.exe create --title Daily --cpu 4 --memory 4G --fps 60 --resolution 720
.\tools\modavd.exe create --count 2 --title Second   # create two at once
.\tools\modavd.exe set 1 --memory 6G --orientation portrait
```

| Option | Values | Default for a new instance |
| --- | --- | --- |
| `--memory` | 1024–8192 MB, written as `6144`, `6144M` or `6G` | 6144 MB |
| `--cpu` | 1–6 | 6 |
| `--fps` | 15, 30, 60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 360, 480, 500 | 60 |
| `--resolution` | `1080` (1920×1080), `720` (1280×720), or your own size such as `1600x900`, or `720x1280` for portrait (even numbers from 160 to 4096) | `1080` |
| `--dpi` | `auto`, or 160, 240, 280, 320, 400, 480 | `auto`: 280 at 1080p, 240 at 720p |
| `--orientation` | `landscape` or `portrait`, which swaps width and height. Not needed with a tall size | `landscape` |
| `--data-gb` | `auto` (grows with what is written, up to 256 GB), or 16–512 | `auto` |

Changes made with `set` take effect at the next start; the boss key changes at once. `set` also changes the sound (`--sound always|window|off`), [keeping background apps](../guide/apps#keep-background-apps) (`--app-keepalive on|off`), the [translator](../guide/next-engine#translator) (`--next-translator auto|google|digitalis`), the [package installer](../guide/apps#installerx) (`--next-installer installerx|stock`), the device profile (`--device-profile`) and the [boss key](../guide/manager#boss-keys-and-the-tray) (`--boss-key`).

On Windows, new instances come with InstallerX by default. To use Android's own installer, add `--stock-installer` to `create`.

## Per-app proxy {#proxy}

```powershell
.\tools\modavd.exe proxy 3                                          # show the setting
.\tools\modavd.exe proxy 3 on --server auto --add com.example.game  # turn on, with this computer's proxy setting
.\tools\modavd.exe proxy 3 --add com.google.android.gms             # add to the list
.\tools\modavd.exe proxy 3 test                                     # probe the proxy from this computer
.\tools\modavd.exe proxy 3 off                                      # turn off; the address and the list are kept
```

- `--server` takes an address such as `socks5://127.0.0.1:7890`, or `auto`. The first `on` without an address uses `auto`.
- `--add` and `--remove` change the list and `--apps` replaces it. All of them take several names separated by commas.
- `test` exits with code 9 when it cannot reach the proxy.

For what each setting means, see [Per-app proxy](../guide/app-proxy).

## Importing games {#import-game}

```powershell
.\tools\modavd.exe game-sources                  # list the MuMu and LDPlayer instances
.\tools\modavd.exe game-apps ldplayer 1          # apps in LDPlayer instance 1
.\tools\modavd.exe game-files ldplayer 1 com.hypergryph.arknights files
.\tools\modavd.exe import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles
```

The last command imports *Arknights* and its downloaded resources from LDPlayer instance 1 into the running ModAVD instance 2. The source type is `mumu`, `ldplayer` or `modavd` (Android 14 instances on this computer; add `--target <new instance number>` to `game-sources`, `game-apps` and `game-files`; the import moves the whole resource folder, so `--data` cannot be used). With MuMu or LDPlayer as the source, `--data` can be given several times. With several emulator installations, write the source as the `index@installation` that `game-sources` shows.

## Disk space {#disk}

```powershell
.\tools\modavd.exe usage                         # what instances, components, cache and logs take
.\tools\modavd.exe disk 1 info                   # size and actual usage of the data disk
.\tools\modavd.exe disk 1 reclaim --yes          # give the space of deleted files back; shuts down when needed
```

## Components, updates and problem reports {#components}

```powershell
.\tools\modavd.exe check                         # check whether this computer can start instances
.\tools\modavd.exe components fetch              # download adb and the system image
.\tools\modavd.exe update check                  # check for a new version
.\tools\modavd.exe update install                # update the package; shut down all instances and the manager first
.\tools\modavd.exe collect-info                  # export logs as a problem report
.\tools\modavd.exe report-config                 # copy the configuration info
```

For the steps of downloading components, see [Install](../guide/install#_2-download-the-components); for updates, [Upgrade](../guide/upgrade#update); for problem reports, [Report a problem](../guide/feedback).
