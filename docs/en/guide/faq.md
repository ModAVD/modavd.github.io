# Common problems

## An instance does not start while a game with anti-cheat is open {#anti-cheat}

When Windows refuses to create the virtual machine (the emulator log says `WHPX: Failed to setup partition, hr=80070005`), the start error says why: most likely a game with kernel-level anti-cheat (such as one that uses EA AntiCheat) is open on the computer, or security software is blocking it.

- Quit that game, and close its anti-cheat background service too if it is still running, then start again. There is no need to restart the computer.
- If no such game is open, check whether security software is blocking virtualization.
- With `--json` on the command line, the error's `details.reason` is `hypervisor_access_denied`.

## If downloading the components fails {#components-failed}

In the manager, a failure shows **Download not finished** and the reason on the **Components** page, with **Resume download** and **Change source**. The command line prints the same reason.

| Message | What to do |
|---|---|
| 路径里有中文或其他非英文字符 (the path contains Chinese or other non-English characters) | Move the whole folder to a path with English characters only, then run it again |
| 这里没有 sdk\emulator\emulator.exe (there is no sdk\emulator\emulator.exe here) | The Release zip was not fully extracted. Extract it again and run it in the extracted folder |
| 磁盘空间不够 (not enough disk space) | Use a drive with more space |
| 取不到许可协议全文 / 所有镜像都没下成 (cannot get the license text / no mirror worked) | Check your network and try again. The parts already downloaded are kept. You can also choose another download source |
| 下载源这次给的许可协议和你在管理器里同意的那份不一样 (the source gave a license text different from the one you agreed to in the manager) | Nothing was downloaded. Click **Download** again, read the current text and agree again |

**From 0.54.0**, Android 14 image downloads are no longer offered. If an existing classic instance's image is missing or damaged, **Download** does not download it again or replace it with Android 17. The Android 14 file below is for the classic engine in 0.53.0 only.

If downloads for the classic engine in 0.53.0 are too slow or keep failing, you can download the two files below by hand with a browser or a download tool, put them in the folder's `downloads\` **without renaming them**, and click **Fetch components** again (or run `tools\modavd.exe components fetch`). It still needs the network once to get the license text. It then checks the two files and uses them if they pass. After installing, it deletes these two zip files from `downloads\`.

| File | URL | SHA-1 |
|---|---|---|
| `platform-tools_r37.0.1-win.zip` | `https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip` | `e03e78b1d80b396f1c3358e31251cb31740e1110` |
| `x86_64-34_r14.zip` | `https://dl.google.com/android/repository/sys-img/google_apis/x86_64-34_r14.zip` | `e0f6c9a0691aa27bd597d0deb1bcfdc943ac8ca7` |

If you replace `dl.google.com/android/repository/` with `googledownloads.cn/android/repository/`, you get the same files.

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

## Common problems on other pages {#elsewhere}

- [Common problems of the per-app proxy](./app-proxy#faq)
- [If it does not work (Connect MAA to ModAVD)](./maa#if-it-does-not-work)
- [What to do when antivirus software flags ModAVD](./false-positive)