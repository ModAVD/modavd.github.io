# Common problems

## An instance does not start while a game with anti-cheat is open {#anti-cheat}

When Windows refuses to create the virtual machine (the emulator log says `WHPX: Failed to setup partition, hr=80070005`), from 0.44.0 the start error says why: most likely a game with kernel-level anti-cheat (such as one that uses EA AntiCheat) is open on the computer, or security software is blocking it.

- Quit that game, and close its anti-cheat background service too if it is still running, then start again. There is no need to restart the computer.
- If no such game is open, check whether security software is blocking virtualization.
- With `--json` on the command line, the error's `details.reason` is `hypervisor_access_denied`.

## If fetching the components fails {#components-failed}

In the manager, a failure shows the reason under the item, and the button becomes **Retry** (Retry). The command line prints the same reason.

| Message | What to do |
|---|---|
| 路径里有中文或其他非英文字符 (the path contains Chinese or other non-English characters) | Move the whole folder to a path with English characters only, then run it again |
| 这里没有 sdk\emulator\emulator.exe (there is no sdk\emulator\emulator.exe here) | The Release zip was not fully extracted. Extract it again and run it in the extracted folder |
| 磁盘空间不够 (not enough disk space) | Use a drive with more space |
| 取不到许可协议全文 / 所有镜像都没下成 (cannot get the license text / no mirror worked) | Check your network and try again. The parts already downloaded are kept. You can also choose another download source |
| 下载源这次给的许可协议和你在管理器里同意的那份不一样 (the source gave a license text different from the one you agreed to in the manager) | Nothing was downloaded. Click **Fetch components** again, read the current text and agree again |
| 解压后的关键文件或版本校验失败 (the key files or version check failed after extraction) for the system image, with a 0.37.0–0.38.0 package | `补全组件.bat` in these versions has a bug and always fails on the system image. Type `cmd` in the folder's address bar and press Enter, run `tools\modavd.exe components fetch`, and type `y` after reading the license agreement; the zip already downloaded is used as it is |

If downloads are too slow or keep failing, you can download the two files below by hand with a browser or a download tool, put them in the folder's `downloads\` **without renaming them**, and click **Fetch components** again (or run `tools\modavd.exe components fetch`). It still needs the network once to get the license text. It then checks the two files and uses them if they pass. After installing, it deletes these two zip files from `downloads\`.

| File | URL | SHA-1 |
|---|---|---|
| `platform-tools_r37.0.1-win.zip` | `https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip` | `e03e78b1d80b396f1c3358e31251cb31740e1110` |
| `x86_64-34_r14.zip` | `https://dl.google.com/android/repository/sys-img/google_apis/x86_64-34_r14.zip` | `e0f6c9a0691aa27bd597d0deb1bcfdc943ac8ca7` |

If you replace `dl.google.com/android/repository/` with `googledownloads.cn/android/repository/`, you get the same files.

## Common problems on other pages {#elsewhere}

- [Common problems of the per-app proxy](../components/app-proxy#faq)
- [If it does not work (Connect MAA to ModAVD)](./maa#if-it-does-not-work)
- [What to do when antivirus software flags ModAVD](./false-positive)