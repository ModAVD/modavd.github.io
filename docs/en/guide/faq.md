# Common problems

## An instance does not start while a game with anti-cheat is open {#anti-cheat}

When Windows refuses to create the virtual machine (the emulator log says `WHPX: Failed to setup partition, hr=80070005`), the start error says why: most likely a game with kernel-level anti-cheat (such as one that uses EA AntiCheat) is open on the computer, or security software is blocking it.

- Quit that game, and close its anti-cheat background service too if it is still running, then start again. There is no need to restart the computer.
- If no such game is open, check whether security software is blocking virtualization.
- With `--json` on the command line, the error's `details.reason` is `hypervisor_access_denied`.

## Instances do not start after an update (Windows 10 with an AMD processor) {#windows-10-amd}

1. Follow [Setting an environment variable](#env) to set `ANDROID_EMU_WHPX_KEEP_XSAVE` to `0`, then start the instance again.
2. If that does not help, also set `ANDROID_EMU_WHPX_INVTSC` to `0`.
3. Please [report it](./feedback) and say which one helped.

## An ARM64 game does not open or keeps crashing {#arm64-game}

Choose another translator under **System → ARM64 translator** in the instance settings: if it is **Auto** or Digitalis, choose Google; if it is Google, choose Digitalis. Save, then shut the instance down and start it again. If that helps, please [tell us](./feedback) which game it is and which translator works.

## Corrupted picture, wrong textures or slow graphics {#graphics}

Update the graphics driver first. If that does not help, change only one of these at a time and compare after a shutdown and a start:

| What you see | What to change |
|---|---|
| A corrupted picture or colored noise when the screen changes | In `modavd.toml` in the instance folder, set `next_host_composer` under `[emulator]` to `"off"` |
| An OpenGL ES game stutters or looks wrong | Set the environment variable `ANDROID_EMU_ASG_AWAKE_SPIN_US` to `0`; see [Setting an environment variable](#env) |

If the problem goes away, please [tell us](./feedback) which one did it.

## Setting an environment variable {#env}

1. Shut down all instances, then right-click the tray icon and click **Exit** to close the manager. If you start instances with AUTO-MAS, close AUTO-MAS too.
2. In Windows, open “Edit environment variables for your account” and add a user variable with the name and the value.
3. Open the manager (or AUTO-MAS) again, then start the instance. Programs that are already running do not see the new value.

When you no longer need it, delete the variable and restart the manager and the instance.

## The computer is on a metered connection {#metered}

Android shows an unmetered Wi-Fi network, so the Play Store updates apps in the background. To save data, write this in `modavd.toml` in the instance folder:

```toml
[guest]
next_wifi = "off"
```

From the next start, Android has only mobile data.

## Disk space does not come back after deleting a game {#reclaim}

The files of an instance do not shrink by themselves. Click **Free up space** under **Storage** in the instance settings, and the space is back after a few minutes. A running instance is shut down first and started again the same way afterwards. On the command line it is `tools\modavd.exe disk <number> reclaim`, with `--yes` while the instance is running.

## The manager says an instance is from an early preview {#rebuild-051}

This is an Android 17 instance created with the 0.51.x preview. Later versions cannot start it, so create a new one. Before you delete the old one, you can back up its files with **Open folder** in the instance settings. For the background, see [ModAVD/ModAVD#614](https://github.com/ModAVD/ModAVD/issues/614).

## If downloading the components fails {#components-failed}

In the manager, a failure shows **Download not finished** and the reason on the **Components** page, with **Resume download** and **Change source**. The command line prints the same reason.

| Message | What to do |
|---|---|
| 这个文件夹的路径里有中文或其他非英文字符 (the path of this folder contains Chinese or other non-English characters) | Move the whole folder to a path with English characters only, then run it again |
| 这里没有 sdk\emulator\emulator.exe，不像是 ModAVD 的文件夹 (there is no sdk\emulator\emulator.exe here; this does not look like a ModAVD folder) | The package was not fully extracted, or the command was run in the wrong place. Extract it again and run it in the extracted folder |
| 磁盘空间不够 (not enough disk space) | Use a drive with more space |
| 取不到许可协议全文 / 所有镜像都没下成 (cannot get the license text / no mirror worked) | Check your network and try again. The parts already downloaded are kept. You can also choose another download source |
| 下载源这次给的许可协议和你在管理器里同意的那份不一样 (the source gave a license text different from the one you agreed to in the manager) | Nothing was downloaded. Click **Download** again, read the current text and agree again |

## Common problems on other pages {#elsewhere}

- [Common problems of the per-app proxy](./app-proxy#faq)
- [If it does not work (Connect MAA to ModAVD)](./maa#if-it-does-not-work)
- [What to do when antivirus software flags ModAVD](./false-positive)
- <a id="azur-lane-update"></a>[Android 14 instances: Azur Lane keeps asking to retry an update](../archive/#azur-lane-update)
