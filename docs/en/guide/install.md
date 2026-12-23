# Install

This page takes you through creating a new-engine Android 17 instance on Windows. From 0.54.0, Windows only creates Android 17 instances. On 0.53.0, select “New engine (preview)” when creating it. There is no need to delete or recreate an Android 14 instance; see [Existing Android 14 instances](./next-engine#migrate).

You can install and use ModAVD with the bundled manager. Administrator rights are only needed to turn on the Windows feature.

## Check before you start

- Windows 10 / 11, 64-bit. The CPU is an Intel or AMD x86_64.
- The GPU supports Vulkan (a discrete GPU or a recent integrated GPU).
- Find an NTFS drive with plenty of space:
  - Downloading the components needs about 6.5 GB free. Once installed, the components and the emulator itself take about 5 GB together.
  - On each instance's first boot, the drive it sits on needs more than 10 GB free.
  - After that the instance grows with game data, usually tens of GB per game. Deleting a game or files does not make the instance files smaller, but new writes reuse the freed space.

## 1. Download and extract

Download `ModAVD-<version>-win-x64.zip` from the [latest release](https://github.com/ModAVD/ModAVD/releases/latest).

The zip has no outer folder. Right-click it and choose Extract All, or use 7-Zip to extract it to a folder named after the zip. Do not choose `Extract Here`, or the files end up loose in the folder that holds the zip.

Put it at a path that contains **only English letters and digits**. You can rename it, for example `D:\ModAVD`.

- With Chinese characters in the path the emulator cannot start, and **Download** (of the components) refuses to run.
- Do not put it in a directory that needs administrator rights, such as `C:\Program Files`.
- All instance data from now on is stored in the `avd\` folder here, so pick a drive with plenty of space.

The extracted folder contains:

| Path | Contents |
|---|---|
| `sdk\emulator\` | The emulator itself; `resources\modavd\` holds the arm64 execution bridge |
| `ModAVD.exe` | The manager. Downloading the components, exporting logs and copying the configuration info are done here too |
| `tools\` | The CLI `modavd.exe`, and `modavd-bridge.ps1` for installing the bridge |
| `components\` | The home screen app `com.modavd.applist_<version code>.apk`; the host IME `modavd-ime.apk`; the system installer `installerx-revived.apk` |
| `LICENSES\` | Licenses and third-party component notices |
| `modavd-manifest.json` | The size and SHA-256 of every file in the package |

`<version code>` in the home screen app's file name is its version code and changes with each new version; for example, the 0.51.1 package has `com.modavd.applist_3.apk`.

## 2. Download the components

<a id="_2-fetch-the-google-components"></a>

Android 17 uses the Google Play image, with the Play Store built in. adb and the system image download from the official sources on your computer. **From 0.54.0**, Windows stops downloading Android 14 images and the Play Store components extracted from them. Old instances can still use components already installed. Use either method below to download the Android 17 components:

- **In the manager**: double-click `ModAVD.exe`, open **Components** in the top bar and click **Download**. In 0.53.0, choose “New engine (preview)” in **Create instance** and follow the form's download prompt if the Android 17 image is missing.
- **On the command line**: type `cmd` in the folder's address bar, press Enter, and run `tools\modavd.exe components fetch`. Add `--engine next` on 0.53.0 so it does not fetch the classic image by default.

The steps below are the same for both ways. Only the interface differs.

1. Choose the download source: automatic (tries googledownloads_cn → tencent → google in order), only one of them, or a custom address.
   - In the manager, choose it on the **License agreement** page. The choice is saved when you click **Agree and download**.
   - On the command line: if no source has been saved yet and you run it in a console, it asks once with a numbered list; press Enter for automatic. It does not ask when its input comes from a pipe or a file, or with `--json` or `--accept-license`.
   - Once saved, the choice is reused and not asked again. To change it, click **Download** and choose the download source again on the page that opens (it is saved when you click **Agree and download**), or run `tools\modavd.exe components source [auto|googledownloads_cn|tencent|google]`. Without an argument it shows the current one.
2. It gets the full text of Google's Android Software Development Kit License Agreement from the chosen source and shows it. It also saves a copy to `downloads\android-sdk-license.txt`.
   - Manager: the full text is shown on the page. After reading it, click **Agree and download**. If you click **Disagree** or close the page, nothing is downloaded.
   - Command line: type `y` and press Enter to agree. If you just press Enter or type anything else, it exits without downloading anything.
3. After you agree, it downloads two things and installs them into `sdk\`:
   - Platform tools (adb). Version 0.53.0 uses 37.0.1, about 8 MB.
   - The Android 17 Google Play image, about 2.2 GB. The 0.53.0 classic engine still uses Android 14 (API 34) Google APIs x86_64 r14, about 1.5 GB and 4.2 GB after extraction. That is not the image the new engine needs.
4. With the automatic choice it tries the mirrors in order: googledownloads.cn → Tencent Cloud mirror → dl.google.com. If one is unreachable or fails the check, it moves on to the next.
5. After each file is downloaded, it checks the size and SHA-1 and extracts the file only if they match. If the download is interrupted, click **Resume download** in the manager or run the command again and it resumes.
6. Done. In the manager, the **Components** page shows the current step, percentage, size downloaded and time left, with a button to cancel, and the check runs again by itself when it finishes. The command line prints 完成，可以新建实例了；用 AUTO-MAS 的，也可以在 AUTO-MAS 里添加这个文件夹了。 (Done. You can now create instances; if you use AUTO-MAS, you can also add this folder there.)

Components that are already installed are skipped, so running it again has no side effects. The process is logged in `logs\fetch-components.log`.

<a id="if-fetching-the-components-fails"></a>If it fails, see [Common problems](./faq#components-failed).

## 3. Turn on virtualization

The emulator needs Windows Hypervisor Platform:

1. Press Win+R, type `optionalfeatures` and press Enter to open Turn Windows features on or off.
2. Check Windows Hypervisor Platform and click OK.
3. Restart the computer.

If it still does not work, CPU virtualization is most likely turned off in the BIOS. Enter the BIOS and turn on Intel VT-x or AMD SVM. See your motherboard manual for where to find it.

While virtualization is off, the manager's **Components** page lists these steps and can open Turn Windows features on or off; after restarting, click **Check again**.

## 4. Create and start an instance

Double-click `ModAVD.exe` in the extracted folder and click **Create instance**. From 0.54.0 on Windows, creating an instance already gives you Android 17. If you are still on **0.53.0**, select “New engine (preview)”. On the new card, enter a name, choose memory and processor, and click **Create**. When it is ready, click **Start** on its card. See [New engine](./next-engine#create) for commands and other creation entry points.

<a id="connect-auto-mas-optional"></a>To connect automation tools such as AUTO-MAS, see [Connecting automation tools](./automation).

## 5. First use

### Home screen and app grid {#home-screen}

From 0.50.0, the package comes with the app grid home screen (ModAVDLauncher). When the instance starts, it shows your apps in alphabetical order. Click an icon to open the app. The grid updates as you install or remove apps.

- Click **○** in the emulator title bar to return home. Click it again to scroll to the top of the grid.
- Press and hold an empty area of the home screen to open **Home screen background**. Choose **Change wallpaper…** and set a **home screen** wallpaper in Android. Changing just the lock screen leaves the home screen unchanged.
- Choose **Show current wallpaper** to use an existing Android wallpaper. To bring back the sunset, press and hold an empty area again and choose **Restore mountain backdrop**. Android keeps your wallpaper.
- Pressing and holding an app icon opens the app menu (app shortcuts, app info and uninstall), not the wallpaper menu. In 0.50.0 (home screen 1.1.0), pressing and holding an empty area or any icon opened **Home screen background**; from 0.50.1 (1.2.0), pressing and holding an icon opens the app menu instead.

![The Home screen background menu in Chinese, with options to change or show the current wallpaper](/images/home/launcher-background.png)

### Install a game {#install-game}

**From 0.54.0:** After a new-engine instance boots, eligible apps such as browsers and file managers can install APKs even without KernelSU. Existing settings you allowed or denied are kept. In 0.53.0, you may need to allow the app you downloaded with to install unknown apps in Android settings.

1. Open Chrome from the home screen. Download the Android installer from the game's official site and install it. If Android asks for permission, check the source of the installer before allowing Chrome to install apps.
2. Click **○** in the title bar, open the game from the home screen, sign in and download the initial game data. When you are done, shut down the instance in the manager or AUTO-MAS.

When an AUTO-MAS task starts an instance, its **静默模式** (Silent mode) setting controls whether the emulator window opens. For how to work with scripts such as MAA and M9A, follow the AUTO-MAS documentation.

## Uninstall

Shut down all instances. If you added ModAVD to AUTO-MAS, remove it under **管理模拟器** (Manage emulators). Then delete the ModAVD folder. Crash dumps (if any) are in `%TEMP%\AndroidEmulator\emu-crash-37.2.10-mas.db\` and can be deleted along with it. Entries in the same directory without `-mas` in their names belong to the official emulator, not to this project.
