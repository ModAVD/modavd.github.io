# Archive: Android 14 instances

Android 14 instances run on the classic engine, which is frozen at 0.53.0 and gets no more updates. Windows has only created Android 17 instances since 0.54.0, and packages from 0.56.1 no longer contain the classic engine. Android 14 instances you already have keep working. This section holds the instructions they still need and the development records of the classic engine.

## Keep using them {#keep}

- Starting, shutting down and changing settings work as before, with the images and components already installed. On Windows you can no longer create or copy Android 14 instances or download their image.
- **Upgrade only with Update in the manager.** It keeps the classic engine on your computer. Do not extract a new package over the root folder, and do not extract it to a new folder and move the instances there: new packages have no classic engine, so Android 14 instances would not start.
- On 0.53.0 or earlier, first switch to the full [0.56.0](https://github.com/ModAVD/ModAVD/releases/tag/v0.56.0) package by hand, then update in the manager. The steps are in [Upgrade](../guide/upgrade#manual).
- If the classic engine is damaged or was deleted, restore it from the 0.56.0 package.
- The manager suggests moving to Android 17 once when you start an Android 14 instance. Close the message; startup is not affected.
- Instances created before 0.50.0 switch to the [app grid](../guide/install#home-screen) the next time they are shut down and started. If you picked another Home app yourself, it stays.

## Move to Android 17 {#migrate}

1. Create an Android 17 instance in the same ModAVD root folder and start it.
2. Click **⋯** on its card → **Import games**, then pick the local Android 14 instance and the games to move. See [Import games from an existing local instance](../guide/apps#from-old-instance).
3. Sign in on the new instance and check the games and their resources before you decide whether to delete the old one.

Import moves app packages and the game resources it can read. It does not move sign-in state or saves in app-private storage. The two instances keep separate data; the old one does not turn into Android 17.

## The system installer is replaced by InstallerX-Revived {#installerx}

Instances with the classic execution bridge replace Android's own package installer with [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived) (26.09, the unmodified upstream build; `components\installerx-revived.apk` in the package), installed in the bridge's writable system overlay. The stock installer showed only a class name and the default icon in its dialog after an app update; with the replacement this shows correctly.

- New instances get it in the same cold boot that installs the bridge, with no extra boot.
- Existing instances get it the first time the manager or the CLI starts them, with one extra cold boot; a bridge update, if needed, happens in that same boot.
- It is the only installer in the system, so its “Disable” button in Android's settings is greyed out: if it were disabled, Android would not start on the next cold boot.
- Instances without the bridge (`--no-bridge`) keep Android's own installer.

## Azur Lane keeps asking to retry an update {#azur-lane-update}

If the game checks its version but immediately says some files failed to download after you confirm, check Android's **default network** first. Having Wi-Fi enabled does not mean it is connected. A connection to `AndroidWifi` does not mean Android has validated internet access, either.

Open PowerShell in the ModAVD folder. Replace the example instance number `1` with yours:

```powershell
.\tools\modavd.exe shell 1 dumpsys connectivity
.\tools\modavd.exe shell 1 logcat -d -v threadtime | Select-String '\bNetworkMonitor/[0-9]+\s*:.*\bPROBE_(HTTP|HTTPS)\b'
.\tools\modavd.exe shell 1 settings get global captive_portal_https_url
```

In `dumpsys connectivity`, note the number after `Active default network`. For example, if it says `Active default network: 103`, look only at the latest probe results tagged `NetworkMonitor/103`. If it says `none`, connect Android to a network and check again. On a classic Android 14 instance, if that network shows `PARTIAL_CONNECTIVITY` and its HTTP probe succeeds but its default HTTPS probe fails, reconnecting Wi-Fi or retrying the download alone may not help. If the last command returns `null` (no custom URL), try [the HTTPS probe URL Android 14 uses for MCC 460](https://android.googlesource.com/platform/packages/modules/NetworkStack/+/refs/heads/android14-release/res/values-mcc460/config.xml):

```powershell
.\tools\modavd.exe shell 1 settings put global captive_portal_https_url https://connectivitycheck.gstatic.cn/generate_204
```

In Android Settings, disconnect from and reconnect to `AndroidWifi`. Run the first two diagnostic commands again and match the current default network ID, which may have changed. Before retrying in the game, check that this network's new HTTPS probe returns 204 and the network shows `VALIDATED`. This got the download past the immediate failure on one classic Android 14 instance running ModAVD 0.47.1 and Azur Lane's vivo build. It changes only that instance's probe URL and does not turn off HTTPS validation. It does not cover every download failure, and has not been verified with the new engine.

If it does not help, remove the override and reconnect to the network:

```powershell
.\tools\modavd.exe shell 1 settings delete global captive_portal_https_url
```

## Downloading the Android 14 image by hand (0.53.0) {#manual-image}

If downloads for the classic engine in 0.53.0 are too slow or keep failing, you can download the two files below by hand with a browser or a download tool, put them in the folder's `downloads\` **without renaming them**, and click **Fetch components** again (or run `tools\modavd.exe components fetch`). It still needs the network once to get the license text. It then checks the two files and uses them if they pass. After installing, it deletes these two zip files from `downloads\`.

| File | URL | SHA-1 |
|---|---|---|
| `platform-tools_r37.0.1-win.zip` | `https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip` | `e03e78b1d80b396f1c3358e31251cb31740e1110` |
| `x86_64-34_r14.zip` | `https://dl.google.com/android/repository/sys-img/google_apis/x86_64-34_r14.zip` | `e0f6c9a0691aa27bd597d0deb1bcfdc943ac8ca7` |

If you replace `dl.google.com/android/repository/` with `googledownloads.cn/android/repository/`, you get the same files.

## Other pages in this section {#pages}

| Page | What it covers |
|---|---|
| [Google Play Store](./playstore) | Installing and removing the Play Store on Android 14 instances |
| [KernelSU](./kernelsu) | Turning on KernelSU and installing modules on Android 14 instances |
| [The arm64 execution bridge](./bridge) | Which games use it and how to install or remove it; no longer developed |
| [The classic engine](./classic-engine) | Patches, threads, crash handling and how to reproduce it from source |
| [New engine migration record](./next-migration) | The December 2026 research and design for moving from the classic engine |
| [Old test results](./test-results) | Regression data up to 0.53.0 and the games tested on Android 14 |
