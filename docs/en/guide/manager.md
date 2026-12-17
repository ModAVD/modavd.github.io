# The manager

The package includes two management programs. Their source is in [ModAVDManager](https://github.com/ModAVD/ModAVDManager):

| Program | Location | Who uses it |
|---|---|---|
| The manager `ModAVD.exe` | Package root | People: instance cards, start and stop, create, settings, screen view, logs |
| The CLI `modavd.exe` | `tools\` | Scripts, AUTO-MAS and AI assistants; `modavd mcp` is an MCP server |

Instance files and `mas-avd.json` are written the same way as in AUTO-MAS, so instances created by either one can be started by the other.

## The manager

Double-click `ModAVD.exe` in the package root. It starts a local server that listens only on 127.0.0.1, then opens a window in Edge app mode (Edge comes with Windows 10 / 11); if Edge is not found, it uses the default browser. The page is embedded in the program and does not use the network.

- Features: instance cards (with a screen thumbnail when the instance is online), start and stop (with progress), create, settings, delete, screen view (a click is a tap; Back / Home / Recents), logs, install APK, open folder; light / dark / follow system. The top bar has three entries: [Components, Problem reports and Settings](#components-problem-reports-and-settings). There is also the [per-app proxy](./app-proxy).
- The manager always starts instances with a window. Headless starts are only on the command line (`start <i>` is headless by default, and so is MCP's `start_instance`), for automation such as AUTO-MAS; the manager has no headless start. A headless instance has the headless mark on its card (see below) and can also be shut down here.
- **Create instance:** The next Windows release creates [Android 17](./next-engine) instances. In 0.53.0, the form defaults to Classic unless Android 17 is the only image installed. You can also choose “New engine (preview)” yourself. See [Existing Android 14 instances](./next-engine#migrate) to keep using a classic instance.
  - **Next release:** Each card for an instance being created shows one progress bar with an estimated time remaining. If that estimate runs out, the card just says “Creating”; the manager log lists the steps and their times.
  - **Next release:** If you do not specify a number, ModAVD tries the slots after the highest existing number first, so the new instance usually goes at the end. It fills an earlier gap only when no later slot is available. In 0.53.0 it takes the lowest free slot first.
  - The next release also lets you customize the new engine's [cores, memory and target refresh rate](./next-engine#resources).
- **Instance cards**: just a name line and a configuration line.
  - Small marks to the right of the name, shown only when the feature is on: a cat head is the [per-app proxy](./app-proxy#mark), “K” means [KernelSU](./kernelsu) is enabled, and a monitor with a slash means it runs headless. Hover over a mark to see what it means.
  - **The “G” mark in 0.53.0:** If the [Google Play Store](./playstore) is installed, a “G” appears to the right of the instance name on its card. Hovering over it shows “Google Play Store installed,” and `list` includes the same note. The **next release** will remove the mark from cards and lists and the note from `list`. The store install and uninstall actions for existing classic instances remain.
  - Click **ADB** at the right end of the configuration line to copy the instance's adb address. The instance's number is in the hover text of its name.
  - When a start or a creation failed, a red status label sits to the right of the name: hover over it for the reason and the advice, and click it to open that task in **Problem reports**.
  - **Bottom buttons in the next release:** “Start” or “Shut down” on the left is disabled while starting, stopping, creating or loading the bridge. “Display” on the right opens the same screen viewer as the button over the thumbnail. It is available for running instances that are not busy, including headless instances.
  - **Optional bridge in the next release:** Eligible new-engine instances can install the bridge on demand. After shutting one down normally, use “Disable the execution bridge” under “More actions”. If recovery is pending, the card offers “Restore and start”. See [New-engine bridge](./bridge#next-bridge).
- **Boot screen** (Windows only): on a start with a window, a boot screen covers the emulator window as soon as it appears. It shows the progress and the current step, and stays until the post-boot setup is done. Meanwhile the emulator's screen and toolbar cannot be clicked and keyboard input does not reach it; the window can still be moved, resized and hidden with the boss key. A headless start has no boot screen.
- **“Running”**: the instance counts as “Running” only once Android has booted and the post-boot setup is done; during the setup its card is marked “Starting”. The card view does not mark “Running” or “Shut down”, since the screen and the **Start** / **Shut down** button already say it; the status column of the list view still does. The setup is waited for at most 60 seconds; after that the instance counts as running and the setup carries on. The status in the CLI and MCP works the same way (`online` / `starting`).
- Instances have Android's notification sound off by default; notifications still show. It is turned off only once per instance, so if you turn it back on in Android's settings, it stays on.
- One server runs per root folder; double-clicking again only reopens the window. The log is at `<root>\logs\modavd-ui.log`.
- After you close the window, it waits for the running tasks to finish before it exits; the Windows manager stays in the tray instead; see below.

### Boss keys and the tray

Windows only.

- **Boss key**: each instance running with a window has a global hot key. Press it once to hide this instance's emulator window, and again to bring it back.
  - While hidden, the instance keeps rendering and screenshots keep working, so automation is not affected. It has no taskbar button. When it comes back, its position and size are the same as before.
  - A headless instance has no window, so its boss key does nothing.
- **Default key**: instances 0–9 use Ctrl+Alt+Shift+number, with the digit row of the main keyboard (for example, instance number 1 is Ctrl+Alt+Shift+1). Instances above 9 have no boss key by default.
- **Where to change it**: in the instance's settings, next to diagnostic mode.
  - Click the field and press the combination. It needs at least one of Ctrl, Alt and Shift; combinations with Win are refused.
  - It can be cleared, which leaves the instance without a boss key.
  - A change applies at once, without restarting the instance.
  - On the command line it is `set <i> --boss-key <combination>` (`none` for no key), and `info` shows it.
  - It is stored as `bossKey` under the instance in `mas-avd.json`; when it is not written, the default applies.
- **Several instances on one key**: this is not a conflict. A press hides them all if any of them shows its window, and shows them all if all are hidden. It looks at whether the windows show right now, so windows hidden by AUTO-MAS or `window <i> hide` come back too.
- **Key taken by another program**: the settings page shows a warning icon next to it, and hovering says to pick another key; no dialog pops up. With managers of two root folders open on one computer, their default keys collide, and the one opened later shows the warning.
- **Tray**:
  - The manager puts an icon in the tray. After you close the manager window, the manager stays in the tray and the boss keys keep working.
  - A left click on the icon brings every hidden window back.
  - The right-click menu has “Open manager” and “Exit”. Exiting first shows the hidden windows, and waits for running tasks to finish.
  - The manager registers the boss keys, so if you only use AUTO-MAS and never open the manager, there are no boss keys. Open the manager once and leave it in the tray to get them.

For keeping background apps, opening an app at start and importing games from MuMu or LDPlayer, see [Apps and games](./apps); if an instance does not start while a game with anti-cheat is open, see [Common problems](./faq#anti-cheat).

## Components, problem reports and settings

The manager's top bar has three entries, from left to right: **Components**, **Problem reports** and **Settings**. Each opens a dialog, and the CLI has matching commands.

**Components** (a puzzle-piece icon) has **System check** at the top and **Optional components** below:

| In the dialog | CLI | What it does |
| --- | --- | --- |
| **System check** | `check` | The check before starting. Each item that did not pass or needs a look has its own row, saying what was found and what to do; the rest are folded into one row, “The other N passed”, which you can unfold. **Check again** at the bottom runs it again |
| **Required components** (a row of System check) | `components status` | Whether the emulator, adb and the system image are installed, one row each when unfolded. The row unfolds by itself when components are missing |
| **Fetch components** (the last row of the unfolded **Required components**, only when components are missing) | `components fetch` | Downloads adb and the system image from the official source: pick a download source, read Google's license, and only after you agree does it download; shows progress and a Cancel button |
| **Optional components** | `components fetch --play-store`, `components fetch --kernelsu` and others | In 0.53.0 you can fetch the [Google Play Store](./playstore) and [KernelSU](./kernelsu) for classic instances separately. See below for the next release |

**Next release on Windows (not yet released):** With no classic instances, the panel will not show the separate Play Store service or KernelSU components. If the root contains a classic instance, the relevant components are marked “for Android 14 instances.” Already downloaded Play Store components can still be used, but the download will no longer be offered. Classic KernelSU components remain downloadable. The Android 14 image is only required when the root contains a classic instance; if the image is missing or damaged, the manager will report that it is no longer available to download. The Android 17 image includes the Play Store, and the package includes KernelSU for the new engine.

**System check in the next release:** If the root contains both types of instance, the check reports components and virtualization for each engine separately. If it contains only classic instances, a missing Android 17 image is a note about creating new instances, not a blocker for starting existing ones.

**Problem reports** (a speech bubble with an exclamation mark) has two blocks:

| In the dialog | CLI | What it does |
| --- | --- | --- |
| **Export logs** | `collect-info` | A line under the buttons says which instances will be included (running ones and those started in the last 7 days are ticked by default); unfold it to change the ticks. The list shows the instances' names. Click **Export logs** to pack logs, configuration and computer info into one zip on the desktop, then it shows the path and a privacy note (read-only; no network, no upload). With no instance ticked it still exports the computer and component info |
| **Copy configuration info** (the button next to **Export logs**) | `report-config` | Puts the computer's configuration and the games installed in running instances into one block of text, copies it to the clipboard and shows it (read-only) |
| **Recent tasks and messages** | none | Tasks that are running or just finished (creating, starting, shutting down, installing APKs, disk jobs, fetching components, exporting logs and so on); a failed one shows the reason and the advice. Below them are the manager's messages. They are still there when you close and reopen the dialog |

**Settings** (a gear icon) has two blocks:

- **Update**: the update source and the update itself; see [Upgrade](./upgrade).
- **General**: the interface language, the path of the root folder and **Open folder**.

**Entries that turn red**:

- While this root folder cannot start instances (a required check did not pass, including missing required components), **Components** turns red and pulses; hovering shows why, and opening it takes you straight to the item that did not pass. Meanwhile **Start** on a card does not start the instance: its hover text says to go to **Components** in the top bar first, and clicking it opens **Components**.
- While there is a failed task you have not seen, **Problem reports** turns red and pulses; hovering shows which ones failed. Opening it takes you straight to that failure, with the reason and the advice; once seen, the entry goes back to normal.

Also:

- For the full steps of fetching components, the download sources and error handling, see [Install](./install#_2-fetch-the-google-components).
- For what is collected and what is safe to post publicly, see [Reporting problems](./feedback) and [Privacy](./privacy).

## The CLI and MCP {#cli}

For scripts, use the [CLI](../reference/cli); for AI tools, use [MCP](../reference/mcp).
