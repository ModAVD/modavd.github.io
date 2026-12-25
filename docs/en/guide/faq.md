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

## Common problems on other pages {#elsewhere}

- [Common problems of the per-app proxy](./app-proxy#faq)
- [If it does not work (Connect MAA to ModAVD)](./maa#if-it-does-not-work)
- [What to do when antivirus software flags ModAVD](./false-positive)
- <a id="azur-lane-update"></a>[Android 14 instances: Azur Lane keeps asking to retry an update](../archive/#azur-lane-update)
