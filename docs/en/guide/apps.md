# Apps and games

## Importing games from an existing instance {#from-old-instance}

Use **Import games** to move games from a classic Android 14 instance to Android 17 in the same ModAVD root. It moves **app packages and readable game resources** (`Android/data` and `Android/obb`), **not sign-in state or app-private directories**. When you first open the game, it may still update or repair some resources, but you don't need to download the installation package again. Do not delete the old instance first.

1. Create and start an Android 17 instance. From 0.54.0, every new instance is Android 17; on 0.53.0, choose “New engine (preview)” when creating it.
2. Click **⋯** on the destination instance's card → **Import games**. Select the local classic instance under **Import from**, then the games to move. Keep the game closed on both sides during import.
3. Check the result. Sign in yourself in the new instance and verify the games and resources before deciding whether to remove the old one. Let the game download any missing resources.

- There is only one direction: existing type → new type.
- Both instances must be **running at the same time**: the manager starts the ones it needs and shuts down the one it started when it is done. So the computer needs enough memory for two instances at once, and the new instance's data disk and the computer's disk need enough room. If not, the manager stops and tells you how much is needed, how much you have and how much is missing.
- A game's resources are usually a dozen or more GB, and a move takes about a dozen minutes; you can cancel it. When you pick several games at once, one failure does not affect the others.
- When it is done it lists how much was moved for each game and whether any files were skipped. **From 0.54.0:** Source resource directories confirmed unreadable due to permissions are skipped. The APK and readable resources still move. The result says some files could not be read and were not imported. **History** in **Problem reports** and the CLI output list the skipped directories. The game may need to download those resources again. Other errors, such as a dropped transfer, still fail the import. Source permissions are not changed.
- CLI: `game-sources --target <new instance number>` lists the sources (without `--target` it lists only MuMu and LDPlayer, not the old instances on this computer), `game-apps modavd <old instance number> --target <new instance number>` shows the games that can be moved, and `import-game modavd <old instance number> <new instance number> <package>` moves one.

## Keep background apps

An instance's settings have a **Keep apps running** switch under **Running apps**. It takes effect at the next boot.

- Off (the default): when a third-party app has been out of the foreground for 60 seconds, ModAVD stops it; bringing the app back to the foreground before then cancels the timer. The launcher, the active keyboard, system apps and Google services are left alone.
- On: background apps stay. Turn it on if a game should keep downloading or running in the background.
- On the command line it is `set <i> --app-keepalive on|off`; MCP's `update_instance` takes `app_keepalive`.

## Opening an app at start

A start can carry an app's package name and open that app once the instance is ready. This suits a desktop shortcut that starts an instance straight into a game.

- Manager: `ModAVD.exe --start <index> --launch <package>` starts that instance with a window and opens the app when it is ready. If the manager is already running, the running one does it.
- CLI: `start <i> --launch <package>`.
- MCP: the `launch` parameter of `start_instance`.
- You can also write `package/Activity` to open that activity directly. If the app is not installed or does not open, the instance stays running and only the result reports it.
- The CLI's exit code is then not 0: 3 if the app is not installed (`app_not_installed`), 7 if it cannot be opened (no launcher entry, or `am start` fails; `app_launch_failed`), and 6 if it is not in the foreground within 30 seconds (`timeout`). With `--json` the envelope's `ok` is still `true`, and the app's result is in `data.app`: its `ok` is `false` and its `code` is one of the above. The exit code of `ModAVD.exe --start` does not reflect this; check the result of that start task in the manager.

## Importing games from MuMu or LDPlayer

Windows only.

1. Start the ModAVD instance you want to import into (create one first if needed).
2. Click **⋯** on that instance's card → **Import games** and pick a MuMu or LDPlayer source instance and the game. A source instance that is not running is started when needed.
3. Ticking a game copies its installer (with all split APKs) and its OBB files. To bring resources it has already downloaded, expand **Data to import** and tick resource files or folders; the `files` folder is ticked by default, and some games keep saves in it too.
4. Keep the game closed on both sides while importing. When it is done you can close the source instance yourself.

- The game may still have to download some resources; sign in again inside the game on ModAVD.
- From 0.54.0, when LDPlayer 14 and 9 are both installed, both are listed, with version and installation details to distinguish matching names or numbers. Resource browsing, time estimates and the actual import follow the installation you select. LDPlayer 9 resource listing and size estimates also work. In the CLI, use the `index@installation-id` from `game-sources`; a bare index still prefers 14. 0.53.0 reads only 14 when both are installed.
- CLI: `game-sources` lists MuMu and LDPlayer instances, `game-apps <type> <source>` and `game-files <type> <source> <package> [path]` show apps and resources, and `import-game <type> <source> <target> <package> [--data path]` imports. The type is `mumu` or `ldplayer`; `--data` can be given several times. For example, to import the downloaded *Arknights* resources from LDPlayer instance 1 into the running ModAVD instance 2: `modavd import-game ldplayer 1 2 com.hypergryph.arknights --data files/Bundles`.

## The system installer is replaced by InstallerX-Revived {#installerx}

Instances with the classic execution bridge replace Android's own package installer with [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived) (26.09, the unmodified upstream build; `components\installerx-revived.apk` in the package), installed in the bridge's writable system overlay. The stock installer showed only a class name and the default icon in its dialog after an app update; with the replacement this shows correctly.

- New instances get it in the same cold boot that installs the bridge, with no extra boot.
- Existing instances get it the first time the manager or the CLI starts them, with one extra cold boot; a bridge update, if needed, happens in that same boot.
- It is the only installer in the system, so its “Disable” button in Android's settings is greyed out: if it were disabled, Android would not start on the next cold boot.
- Instances without the bridge (`--no-bridge`) keep Android's own installer.