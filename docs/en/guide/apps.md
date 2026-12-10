# Apps and games

## Keep background apps

From 0.44.0, an instance's settings have a “Keep background apps” switch. It takes effect at the next boot.

- Off (the default): when a third-party app has been out of the foreground for 60 seconds, ModAVD stops it; bringing the app back to the foreground before then cancels the timer. The launcher, the active keyboard, system apps and Google services are left alone.
- On: background apps stay. Turn it on if a game should keep downloading or running in the background.
- On the command line it is `set <i> --app-keepalive on|off`; MCP's `update_instance` takes `app_keepalive`.

## Opening an app at start

From 0.44.0, a start can carry an app's package name and open that app once the instance is ready. This suits a desktop shortcut that starts an instance straight into a game.

- Manager: `ModAVD.exe --start <index> --launch <package>` starts that instance with a window and opens the app when it is ready. If the manager is already running, the running one does it.
- CLI: `start <i> --launch <package>`.
- MCP: the `launch` parameter of `start_instance`.
- You can also write `package/Activity` to open that activity directly. If the app is not installed or does not open, the instance stays running and only the result reports it.
- The CLI's exit code is then not 0: 3 if the app is not installed (`app_not_installed`), 7 if it cannot be opened (no launcher entry, or `am start` fails; `app_launch_failed`), and 6 if it is not in the foreground within 30 seconds (`timeout`). With `--json` the envelope's `ok` is still `true`, and the app's result is in `data.app`: its `ok` is `false` and its `code` is one of the above. The exit code of `ModAVD.exe --start` does not reflect this; check the result of that start task in the manager.

## Importing games from MuMu or LDPlayer

From 0.44.0, Windows only.

1. Start the ModAVD instance you want to import into (create one first if needed).
2. In that instance's “More actions”, click “Import games from an emulator…” and pick a MuMu or LDPlayer source instance and the game. A source instance that is not running is started when needed.
3. Ticking a game copies its installer (with all split APKs) and its OBB files. To bring resources it has already downloaded, expand Android/data and tick resource files or folders; do not tick accounts, saves or settings.
4. Keep the game closed on both sides while importing. When it is done you can close the source instance yourself.

- The game may still have to download some resources; sign in again inside the game on ModAVD.
- When LDPlayer 14 and 9 are both installed, 14 is read first.
- CLI: `game-sources` lists MuMu and LDPlayer instances, `game-apps <type> <source>` and `game-files <type> <source> <package> [path]` show apps and resources, and `import-game <type> <source> <target> <package> [--data path]` imports. The type is `mumu` or `ldplayer`; `--data` can be given several times. For example, to import the downloaded *Arknights* resources from LDPlayer instance 1 into the running ModAVD instance 2: `modavd import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles`.

## The system installer is replaced by InstallerX-Revived {#installerx}

From 0.44.0, instances with the execution bridge replace Android's own package installer with [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived) (26.09, the unmodified upstream build; `components\installerx-revived.apk` in the package), installed in the bridge's writable system overlay. The stock installer showed only a class name and the default icon in its dialog after an app update; with the replacement this shows correctly.

- New instances get it in the same cold boot that installs the bridge, with no extra boot.
- Existing instances get it the first time the manager or the CLI starts them after the upgrade to 0.44.0, with one extra cold boot; a bridge update, if needed, happens in that same boot.
- It is the only installer in the system, so its “Disable” button in Android's settings is greyed out: if it were disabled, Android would not start on the next cold boot.
- Instances without the bridge (`--no-bridge`) keep Android's own installer.