# Upgrade

::: warning From 0.56.1: update in the manager
From 0.56.1, the Windows package no longer includes the classic engine, which only Android 14 instances use. If your root folder has Android 14 instances, update in the manager: it keeps the classic engine you already have, and those instances still start. **Do not overwrite by hand, and do not extract to a new folder and move the old instances there**, or they will not start. Without Android 14 instances, either way works; by hand, delete the old `sdk\emulator\` first.
:::

To update in the manager, open **Settings** in the top bar and click **Update** under **Update**. Versions from 0.54.0 can update straight to 0.56.1 in the manager. 0.53.0 and earlier cannot: first switch to the full [0.56.0](https://github.com/ModAVD/ModAVD/releases/tag/v0.56.0) package by hand with the steps below (it still includes the classic engine), then update in the manager. If the classic engine is damaged or was deleted by mistake, restore it from the 0.56.0 package too.

To upgrade by hand, shut down all instances, then extract the whole new Release package into the old root folder (for example `D:\ModAVD`), overwriting files with the same names. Instances, games and login state are all in `avd\`. The new package does not contain that folder, so it is not touched, and you do not need to add anything again in AUTO-MAS.

The package root has `ModAVD.exe` (the manager), and `tools\` has `modavd.exe` (the CLI) and `modavd-bridge.ps1`; `components\` has the host IME `modavd-ime.apk` and more. If you replace only `sdk\emulator\`, you miss them.

## What is replaced and what is left alone

| Path | On upgrade |
|---|---|
| `sdk\emulator\` | The emulator itself. Overwrite it with the one in the new package. Overwriting does not delete files that the new version dropped. To clear those too, delete the old folder before extracting (see step 3) |
| `ModAVD.exe` (the manager) | Overwrite with the one in the new package |
| `tools\`: `modavd.exe` (the CLI) and `modavd-bridge.ps1` (installs, uninstalls and checks the arm64 execution bridge) | Overwrite with the ones in the new package. If the old `tools\` still has `fetch-components.ps1`, `collect-info.ps1` and `report-config.ps1` (leftovers from older packages), upgrading with `modavd update` deletes them, while overwriting by hand leaves them in place, which does no harm, and you can delete them yourself |
| `components\`: `com.modavd.applist_<version code>.apk` (home screen), `modavd-ime.apk` (the host IME) and `installerx-revived.apk` (the system installer, see [the arm64 execution bridge](./apps#installerx)) | Overwrite with the ones in the new package |
| `LICENSES\`, `modavd-manifest.json` | Overwrite with the ones in the new package |
| `说明.txt` (if the old package root still has it, a leftover from an older package) | The new package does not have it; the manager and this site cover how to use ModAVD. Upgrading with `modavd update` deletes it, while overwriting by hand leaves it in place, and you can delete it yourself |
| `补全组件.bat`, `收集问题信息.bat`, `复制配置信息.bat` (if the old package root still has them, leftovers from an older package) | The new package does not have them. The three jobs are done in the manager and on the command line (see [Install](./install) and [Report a problem](./feedback)). Upgrading with `modavd update` deletes these three files, while overwriting by hand leaves them in place, which does no harm, and you can delete them yourself |
| `avd\` | **Left alone**, the new package does not have this folder. Instances, games and login state are all here |
| `sdk\platform-tools\`, `sdk\system-images\` | Left alone, the new package does not have them either. If the versions the new release requires change, the Release notes say so, and you click **Download** under **Components** in the manager then, or run `tools\modavd.exe components fetch` |
| `mas-avd.json`, `logs\` | Left alone. These are written by AUTO-MAS and the emulator itself |

## Steps

From 0.54.0, Windows creates Android 17 instances only. If you have classic instances, do not delete them or fetch the old image again just to upgrade. To keep them or to move games, see [Existing Android 14 instances](./next-engine#migrate) and check [update compatibility](#update-guards) below first.

1. Shut down all instances: the ones started in AUTO-MAS and the ones started in the manager `ModAVD.exe`. If the manager is running, right-click its tray icon and choose “Exit” (closing the window leaves it in the tray). Wait half a minute, because the emulator's helper processes take over ten seconds to exit. Check in Task Manager that there is no `qemu-system-x86_64` process.
2. Download the new Release package. The zip has no outer folder, so `sdk\`, `tools\` and the rest sit directly at the root of the zip.
3. (Optional) To clear old files that the new version dropped, first delete `sdk\emulator\` in the old root folder. Delete only that one folder. Do not touch `avd\` or the other folders under `sdk\`.
4. Extract the whole new package into the old root folder and replace every file with the same name. Extract All creates a new folder named like the zip by default, so change the destination to the old root folder. In 7-Zip, also choose the old root folder as the destination, and do not use `Extract to <package name>\`. If overwriting reports that a file is in use, the emulator's helper processes have not exited yet. Wait a little and try again.
5. Open `sdk\emulator\source.properties` and check that `Pkg.BuildId` is the new version (for example `0.44.0`).
6. You do not need to download the components again or add anything again in AUTO-MAS. Start the instances as usual.

## Compatibility checks for updates {#update-guards}

The 0.53.0 updater expects the original package layout. The updater from **0.54.0** also recognizes a package with its window program in a separate `window/` directory. The old layout still works. Use the matching full package when upgrading, rather than replacing just the window program.

- If a release specifies a minimum updater version newer than yours, the updater from 0.54.0 stops and points you to the required full package. Upgrade to that version first, then update to the target release.
- On Windows, when the root still has classic (Android 14) instances, the 0.54.0 updater keeps the classic engine that is already installed while updating to a new-engine-only package, shows its progress, and the old instances still start. The 0.53.0 updater refuses such a package, so first move to the required version as described in the previous item. Do not manually copy a new-engine-only package (every package from 0.56.1) over a root that has classic instances.
- Updating with a compatible package does not delete existing instances, installed Android 14 images or downloaded Play Store components.

## Home screen after an upgrade {#home-screen}

From 0.50.0, when you shut down an existing instance and start it again, the manager switches to the [app grid](./install#home-screen) if its records and Android's default Home app still point to the same µLauncher or Pixel Launcher. If you chose a different Home app, that choice stays in place. Connecting to a running instance leaves its home screen as it is.

## Upgrading from a beta package

A beta package (for example `ModAVD-37.2.10-mas25`) comes with adb and the system image, the same versions that downloading components gets, so:

- Follow the steps above and extract the whole new package into the beta package's root folder. Files that the beta package does not have (for example `LICENSES\` and `ModAVD.exe`) are put in along with the rest.
- You do not need to fetch the components again. It does no harm to run `tools\modavd.exe components fetch` on the command line: it reports that both components are already complete and skips them.

Old instances from the beta package can be started with the new version directly.

## Going back to an older version

::: warning Uninstall the bridge first
Before going back to a version earlier than 0.36.0, run `tools\modavd.exe bridge <number> uninstall` once on each instance, and swap the package only when the result says 没装 (not installed).

If you go back without uninstalling first, that instance may end up with a system property pointing to a library that no longer exists. Then every app that only has an arm64 build fails to run, and nothing in the interface shows why.
:::

If you have [Android 17 (new engine)](./next-engine#downgrade) instances, shut them down normally and install the older version in a different folder, keeping the current root: an older manager does not know the new type. If you really must go back in the same root, first back up the whole running root and check that it can be restored; see the link above.

## When the version is too old

AUTO-MAS checks the emulator's version number (`Pkg.BuildId`). If it is too old, AUTO-MAS refuses to start the emulator and tells you to update. Follow the steps above to switch to the new version.

## How to read the version number

The version number is written as `0.<Y>.<Z>`:

- 0 means it is still in the beta stage;
- the middle number Y goes up only when the emulator is rebuilt;
- the last number Z goes up when only components such as the manager or the capture library change and the emulator is not rebuilt;
- `Pkg.BuildId` holds the version of the emulator rebuild, `0.<Y>.0`: for example it is `0.44.0` in 0.44.0, and stays `0.44.0` in later `0.44.x` releases that only change components.
