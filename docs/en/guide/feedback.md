# Report a problem

Open an issue in the [Issues](https://github.com/ModAVD/ModAVD/issues) of the ModAVD repository. Problems with the manager, the host IME and this site go there too; pick the component when you open the issue. Before you do, search for whether someone has already reported the same problem.

- For problems with AUTO-MAS's interface, tasks or scheduling, please go to [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS/issues).
- Do not post security problems publicly. Send an email to qiyinxi@foxmail.com.

## 1. Export the logs

1. **Do not shut down the emulator after something goes wrong.** If the instance is still running, the collection also records the screen and state at that moment.
2. Generate the report, in one of two ways:
   - In the manager: open `ModAVD.exe`, click **Problem reports** in the top bar. The **Instances included** line says how many instances will be included (running ones and those started in the last 7 days are ticked by default); if the instance with the problem is not among them, unfold that line and tick it. Then click **Export logs**. The report goes to your desktop. When it finishes, **Open folder** shows where it is, and **Contents and privacy** unfolds its path and a privacy note.
   - On the command line: run `tools\modavd.exe collect-info`. After about a minute, a `ModAVD-问题信息-<time>.zip` (问题信息 means "problem info") appears on the desktop and is selected in File Explorer automatically (add `--no-explorer` to skip that).

The collection only reads and does not write: it does not shut down or restart anything, and it uploads nothing. It collects:

| Content | Description |
|---|---|
| `summary.txt` | The versions of the package, the manager, the emulator, adb and the system image; the folder path and the free space on its drive; Windows, CPU, memory, GPU model and driver version; the state of the virtualization-related Windows features; the result of the acceleration check; the name of the antivirus software; the running emulator processes and their command lines; the names of the programs using the most CPU |
| `avd\` | The config files of each instance (`config.ini` and so on), and a list of the file names and sizes in each instance folder |
| `logs\` | Emulator logs and Android logs (logcat), the latest 8 for each instance and at most 300 MiB in all; shutdown records; the manager's logs and crash records; the log from downloading the components |
| `crash\` | Emulator crash dumps from the last 7 days, at most 3; Android crash records of running instances from the last 3 days; the full Android report when **Full system report** is on |
| `mas\` | The logs in AUTO-MAS's `debug` folder |
| `live\` | A running instance: a screenshot, the system properties (getprop), the current window, and the Android crash log |

If the report is too large for GitHub (attachments are limited to 25 MB), tick fewer instances under **Instances included** and export again.

It does **not** take: the instances' disk images (all the game data is in them), and AUTO-MAS's `config` and `data` folders (they hold encrypted account passwords).

## 2. What to post publicly and what to send privately

::: warning Issues are public
Anyone can download the attachments. Open the zip and look through it before you upload it.
:::

| Content | How to share it |
|---|---|
| `summary.txt`, `avd\`, `logs\`, `mas-avd.json` | Can be posted in a public issue. The paths in them may contain your Windows user name. If you mind, change it first (replace `C:\Users\<your user name>` with `%USERPROFILE%`) |
| `live\` (screenshot, system properties, current window, Android crash log), `mas\` (AUTO-MAS logs) | Can be posted, but take a look first: the screenshot may show a game nickname or account information, and the AUTO-MAS logs may contain the user name you entered in AUTO-MAS. Delete or blur what you do not want public, or send it privately instead |
| `crash\`, and `logs\mas_<number>-crashdumps\` of instances that had diagnostics mode on | **Do not upload them publicly.** Crash dumps contain the thread stacks of the emulator process, memory fragments and local paths (the paths contain the Windows user name) |

What to do:

1. In the issue, post the part without `crash\` (delete the `crash` folder from the zip before uploading, or post only the content of `summary.txt`), and write "there is a crash dump, sent by email".
2. Email the **complete problem report** (with `crash\`) to **qiyinxi@foxmail.com**, and put the issue number in the subject or the body. If the attachment is too large to send, say so in the issue.

## 3. Describe it clearly

- Roughly when it happened, and what task you were running (which script, which game);
- what you saw, with a screenshot if you have one;
- whether it can be reproduced, and how;
- the ModAVD version, shown under **Settings → Update** in the manager, and the AUTO-MAS version if you use it. With a problem report attached you can leave this out: `summary.txt` already has it.

When downloading the components fails, attaching `logs\fetch-components.log` is enough. It only records the download process (which mirror, which address, at which step it failed) and the folder path.

## Tell us when it works, too

If a game works on your computer (or a round of daily tasks runs through), click **Copy configuration info** under **Problem reports** in the manager, or run `tools\modavd.exe report-config`. The configuration info is copied to the clipboard and shown on screen. Open an issue in the ModAVD repository with the [Issue in English](https://github.com/ModAVD/ModAVD/issues/new?template=04-english.yml) form, choose **Game or app compatibility** and paste it under **Configuration info**. In the description, say what you tried and how well it ran. This output has no user name, computer name, full paths or game accounts, so you can post it publicly as it is. See [Testing on real games and compatibility reports](../develop/testing).

## Community

<span id="qq"></span>

Not sure whether it is a bug, or have a usage question? Ask in the community first:

- QQ user group **1075218579** (mostly in Chinese) for usage questions, release news and beta testing
- QQ developer group **333980661** (mostly in Chinese) for technical discussions and contributions
- Discord: <https://discord.gg/jauZQgGBH2>, in Chinese or English
- [GitHub Discussions](https://github.com/ModAVD/ModAVD/discussions)

Report confirmed bugs in Issues as described above; messages in the community are not tracked.