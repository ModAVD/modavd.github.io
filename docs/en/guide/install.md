# Install

This page takes you through installing ModAVD on Windows and creating an Android 17 instance. Administrator rights are only needed to turn on the Windows feature. For Linux x64, see [Engine and guest on each platform](../develop/platforms#linux).

## Check before you start

- Windows 10 / 11, 64-bit. The CPU is an Intel or AMD x86_64.
- The GPU supports Vulkan (a discrete GPU or a recent integrated GPU).
- Find an NTFS drive with plenty of space:
  - Downloading the components needs about 5.5 GB free. Once installed, the emulator and the components take about 3.5 GB together. The first start also makes a copy of the system image, about 2.5 GB, which all unencrypted instances share.
  - Every start needs at least 8 GB free on the drive that holds the instance. With less, the manager does not start it.
  - After that the instance grows with game data, usually tens of GB per game. After you delete a game, [free up space](./faq#reclaim) to give the space back to the computer.

## 1. Download and extract

Download one package from the [latest release](https://github.com/ModAVD/ModAVD/releases/latest):

| File | When to choose it |
|---|---|
| `ModAVD-<version>-win-x64.zip` (the standard package) | For most people. Its manager is the official `ModAVD.exe` |
| `ModAVD-<version>-win-x64-full.zip` (the `-full` package) | If you want the manager interfaces maintained by the community. It is the standard package plus two community interfaces; everything else is the same |

You can also install the standard package now and [add the community interfaces later](./upgrade#community-ui). 0.59.0 and earlier have a single package, `ModAVD-<version>-win-x64.zip`, with the community interfaces in it.

The zip has no outer folder. Right-click it and choose Extract All, or use 7-Zip to extract it to a folder named after the zip. Do not choose `Extract Here`, or the files end up loose in the folder that holds the zip.

Put it at a path that contains **only English letters and digits**. You can rename it, for example `D:\ModAVD`.

- With Chinese characters in the path the emulator cannot start, and **Download** (of the components) refuses to run.
- Do not put it in a directory that needs administrator rights, such as `C:\Program Files`.
- All instance data from now on is stored in the `avd\` folder here, so pick a drive with plenty of space.

These are the ones you will use:

| Path | Contents |
|---|---|
| `ModAVD.exe` | The manager: creating instances, downloading the components, exporting logs |
| `tools\modavd.exe` | The CLI |
| `extras\`, `mumu-shim\` | The capture library and the MuMu compatibility shell, for tools such as [MAA](./maa) |
| `avd\` | Instances and game data; it appears once you create the first instance |

The `-full` package also has two programs with `(beta)` in their names. They are manager interfaces maintained by the community, not official ones. For the other files, see [What is in the package and where it comes from](../develop/architecture#package).

## 2. Download the components

<a id="_2-fetch-the-google-components"></a>

Android 17 uses the Google Play image, with the Play Store built in. adb and the system image download from the official sources on your computer. Use either method below to download them:

- **In the manager**: double-click `ModAVD.exe`, open **Components** in the top bar and click **Download**.
- **On the command line**: type `cmd` in the folder's address bar, press Enter, and run `tools\modavd.exe components fetch`.

The steps below are the same for both ways. Only the interface differs.

1. Choose the download source: automatic, only one of them, or a custom address. Automatic tries googledownloads_cn → tencent → google in order; the manager calls them Google China, Tencent and Google.
   - In the manager, choose it on the **License agreement** page. The choice is saved when you click **Agree and download**.
   - On the command line: if no source has been saved yet and you run it in a console, it asks once with a numbered list; press Enter for automatic. It does not ask when its input comes from a pipe or a file, or with `--json` or `--accept-license`.
   - Once saved, the choice is reused and not asked again. To change it, click **Download** and choose the download source again on the page that opens (it is saved when you click **Agree and download**), or run `tools\modavd.exe components source [auto|googledownloads_cn|tencent|google]`. Without an argument it shows the current one.
2. It gets the full text of Google's Android Software Development Kit License Agreement from the chosen source and shows it. It also saves a copy to `downloads\android-sdk-license.txt`.
   - Manager: the full text is shown on the page. After reading it, click **Agree and download**. If you click **Disagree** or close the page, nothing is downloaded.
   - Command line: type `y` and press Enter to agree. If you just press Enter or type anything else, it exits without downloading anything.
3. After you agree, it downloads two things and installs them into `sdk\`:
   - Platform tools (adb), about 8 MB.
   - The Android 17 Google Play image, about 2.2 GB.
4. With the automatic choice it tries the mirrors in order: googledownloads.cn → Tencent Cloud mirror → dl.google.com. If one is unreachable or fails the check, it moves on to the next.
5. After each file is downloaded, it checks the size and SHA-1 and extracts the file only if they match. If the download is interrupted, click **Resume download** in the manager or run the command again and it resumes.
6. Done. In the manager, the **Components** page shows the current step, percentage, size downloaded and time left, with a button to cancel, and the check runs again by itself when it finishes. The command line prints "Done. You can create new-type instances now." New-type instances are Android 17 instances.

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

Double-click `ModAVD.exe` in the extracted folder and click the plus button in the middle of the window (**Create the first instance**), or **Create instance** at the top right if you already have one. On the new card, enter a name, choose processor and memory, and click **Create**. When it is ready, click **Start** on its card. For the command line, see [Creating one](./next-engine#create).

<a id="connect-auto-mas-optional"></a>To connect automation tools such as AUTO-MAS, see [Connecting automation tools](./automation).

## 5. First use

### Home screen and app grid {#home-screen}

The home screen shows your apps in a grid, in alphabetical order at first. Click an icon to open the app. The grid updates as you install or remove apps.

- Click **○** in the emulator title bar to return home. Click it again to scroll to the top of the grid.
- Press and hold an app icon to open the app menu, with app shortcuts, app info and uninstall. Hold an icon and drag it to change the order.
- Press and hold an empty area of the home screen to open **Home screen background**. Choose **Change wallpaper…** and set a **home screen** wallpaper in Android. Changing just the lock screen leaves the home screen unchanged.
- Choose **Show current wallpaper** to use an existing Android wallpaper. To bring back the sunset, press and hold an empty area again and choose **Restore mountain backdrop**. Android keeps your wallpaper.

![The Home screen background menu in Chinese, with options to change or show the current wallpaper](/images/home/launcher-background.png)

### Install a game {#install-game}

Any of these works:

- Open the Play Store, sign in, then search for the game and install it.
- Open Chrome from the home screen, download the installer from the game's official site and open it. Chrome and file managers may install apps by default, so there is nothing to allow first.
- Drag an APK from the computer onto [the emulator window](./window#drop) or onto the instance's card in the manager.
- [Import it from MuMu or LDPlayer](./apps#from-other-emulators).

Then open the game from the home screen, sign in and download the initial game data. When you are done, shut down the instance in the manager or AUTO-MAS.

When an AUTO-MAS task starts an instance, its **静默模式** (Silent mode) setting controls whether the emulator window opens.

## Uninstall

1. Shut down all instances, then right-click the tray icon and click **Exit** to close the manager.
2. If you added ModAVD to AUTO-MAS, remove it under **管理模拟器** (Manage emulators).
3. Delete the ModAVD folder. Instances, game data and crash dumps are in it and go with it.
4. Delete `%LOCALAPPDATA%\ModAVD\`, which holds the manager's settings, update credentials and phone pairings. If there is another ModAVD folder on the computer, keep it: they share this one.
