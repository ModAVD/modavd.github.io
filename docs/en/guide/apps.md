# Apps and games

## Which games run {#compatibility}

These are the games the maintainer has actually run on Android 17 instances:

| Game | Result | Last tested |
|---|---|---|
| *Arknights* | Playable; MAA completed a round of dailies | 0.58.0 |
| *Reverse: 1999* | Starts; dailies not run | 0.52.0 |

*Arknights: Endfield* starts and reaches the agreement page, but has not been tested after sign-in. *Honkai: Star Rail*, *Onmyoji* and *Ruyuan* have not been tested on Android 17 yet. For the instance settings and frame rates, see [Tested games](../develop/testing#tested-games). A user reports that *Houkai Gakuen 2* is playable; see [Games reported by users](../develop/testing#reported-games). [Tell us](./feedback#tell-us-when-it-works-too) whether your game runs.

If a game that only exists for ARM64 does not open, try [the other translator](./faq#arm64-game) first.

## Importing games from MuMu, LDPlayer or another Android device {#from-other-emulators}

<a id="importing-games-from-mumu-or-ldplayer"></a>Windows only. The import copies app packages (including split APKs), OBB files and the resources you tick. Sign-in state and saves in app-private storage are not imported, so sign in again in ModAVD.

1. Start the ModAVD instance you want to import into (create one first if needed).
2. Click **⋯** on that instance's card → **Import games**, and choose a MuMu or LDPlayer instance under **Import from**. A source that is off is started for you.
3. Tick the games. To bring resources they have already downloaded, expand **Data to import** and tick files or folders; the `files` folder is ticked by default, and some games keep saves in it too.
4. Exit the game on both sides, then click **Import**. You can leave the page during the import; the progress is shown at the top of the window.

- **The source is not listed**: click **Choose folder** and select the installation folder of MuMu or LDPlayer. When instances in different folders share a name and number, a short ID at the end of the name (such as `#9b43e2f1`) tells them apart. The choice lasts until the manager exits.
- **Other Android devices or emulators**: start the device and turn on ADB debugging, enter its debugging port on this computer under **Connect via ADB** and click **Connect**. For example, if the source shows `127.0.0.1:58526`, enter `58526`. Only this computer can be reached, and `5037` cannot be used.
- **The game is already installed**: the import stops when the packages or files differ. To use those from the source, turn on **Overwrite installed games**. Files with the same name are replaced, saves included, so back them up first.
- The game may still have to download some resources. Clean up the source only after you have checked that the game works in the new instance.

For the command line, see [Importing games](../reference/cli#import-game).

## Importing games from an existing instance on this computer {#from-old-instance}

This moves games from an Android 14 instance to Android 17 in the same root folder. It moves the app packages and the readable resources in the whole `Android/data` and `Android/obb` folders, not sign-in state or app-private storage.

1. Create an Android 17 instance and start it.
2. Click **⋯** on its card → **Import games**, choose the old instance on this computer under **Import from**, then the games to move. Keep the games closed on both sides during the import.
3. Sign in on the new instance and check the games and their resources before you decide whether to delete the old one.

- Both instances have to run at the same time. The manager starts the one it needs and shuts it down again afterwards. When memory or disk space is short, it stops and tells you how much is missing.
- A game's resources are usually a dozen or more GB, and a move takes about a dozen minutes; you can cancel it. When you pick several games, one failure does not affect the others.
- Resource folders that cannot be read because of permissions are skipped, and you are told at the end. Which ones they were is listed under **History** in **Problem reports**. The game downloads missing resources again.

## Keep background apps

An instance's settings have a **Keep apps running** switch under **Running apps**. It takes effect at the next boot.

- Off (the default): when a third-party app has been out of the foreground for 60 seconds, ModAVD stops it; bringing the app back to the foreground before then cancels the timer. The launcher, the active keyboard, system apps and Google services are left alone.
- On: background apps stay. Turn it on if a game should keep downloading or running in the background.

## Opening an app at start

A start can carry an app's package name and open that app once the instance is ready. This suits a desktop shortcut that starts an instance straight into a game.

- Manager: use `ModAVD.exe --start <number> --launch <package>` as the target of the shortcut. It starts that instance with a window and opens the app when it is ready. If the manager is already running, the running one does it.
- CLI: `tools\modavd.exe start <number> --launch <package>`. To open an app in an instance that is already running, use `launch <number> <package>`.
- You can also write `package/Activity` to open that activity directly. If the app is not installed or does not open, the instance stays running and only the result reports it.

## Faster games {#game-tweaks}

These are on by default and need no setup:

- **Download disk**: the download folders of *Arknights* and *Arknights: Endfield* are on a separate disk, which makes downloads and updates much faster. Force-killing the emulator loses at most the last 3 seconds of a download.
- **Launch prefetch**: remembers which files a game reads when it starts and reads them ahead after the next boot.
- **Boot prefetch**: reads the beginning of the instance's data disk into the Windows file cache at boot.

To turn one off, set `download_disk` or `launch_prefetch` under `[guest]`, or `data_prefetch` under `[host]`, to `false` in `modavd.toml` in the instance folder. It takes effect at the next start.

<a id="installerx"></a>The InstallerX-Revived system installer is only used on Android 14 instances with the execution bridge; see [the archive](../archive/#installerx).
