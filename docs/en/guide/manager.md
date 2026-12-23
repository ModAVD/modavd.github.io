# The manager

The package includes two management programs. Their source is in [ModAVDManager](https://github.com/ModAVD/ModAVDManager):

| Program | Location | Who uses it |
|---|---|---|
| The manager `ModAVD.exe` | Package root | People: instance cards, start and stop, create, settings, screen view, logs |
| The CLI `modavd.exe` | `tools\` | Scripts, AUTO-MAS and AI assistants; `modavd mcp` is an MCP server |

Instance files and `mas-avd.json` are written the same way as in AUTO-MAS, so instances created by either one can be started by the other.

## The manager

Double-click `ModAVD.exe` in the package root. It starts a local server that listens only on 127.0.0.1, then opens a window: a native window first (requires WebView2 runtime 131.0.2903.40 or newer), otherwise Edge app mode (Edge comes with Windows 10 / 11), otherwise the default browser. The page is embedded in the program, so opening it needs no network. Once [phone access](#phone) is on, paired phones in the same local network can connect too.

- The top bar has [**Components**, **Problem reports** and **Settings**](#components-problem-reports-and-settings), **Phone access**, and the light / dark / follow system switch.
- **Start** on a card shows the emulator window. **Start hidden**, in the settings of an instance and in the bar of **Select**, shows no window, like `start --headless` on the CLI; the CLI's `start <i>` and MCP's `start_instance` open no window by default. An instance running in the background has a [mark](#cards) on its card and can still be shut down in the manager.
- **Boot screen** (Windows only): on a start with a window, a boot screen covers the emulator window as soon as it appears. It shows the progress and the current step, and stays until the post-boot setup is done. Meanwhile the emulator's screen and toolbar cannot be clicked and keyboard input does not reach it; the window can still be moved, resized and hidden with the boss key. A hidden start has no boot screen.
- **“Running”**: the instance counts as “Running” only once Android has booted and the post-boot setup is done; during the setup its card still shows the start progress. The setup is waited for at most 60 seconds; after that the instance counts as running and the setup carries on. The status in the CLI and MCP works the same way (`online` / `starting`).
- Instances have Android's notification sound off by default; notifications still show. It is turned off only once per instance, so if you turn it back on in Android's settings, it stays on.
- One server runs per root folder; double-clicking again only reopens the window. The log is at `<root>\logs\modavd-ui.log`.
- After you close the window, the Windows manager stays in the [tray](#boss-keys-and-the-tray); on other systems it waits for the running tasks to finish before it exits.

### Instance cards {#cards}

A card shows a thumbnail of the live screen, the status, and the current step, percentage and time left of creations, boots and other tasks. The line under the name gives cores, memory and frame rate.

- Small marks to the right of the name are shown only where they apply. Hover over one to see what it means:

  | Mark | Meaning |
  |---|---|
  | Cat head | [App proxy](./app-proxy#mark); click it to open the setting |
  | “14” | An Android 14 instance |
  | Question mark | The system version of this instance is not recognized |
  | “K” | [KernelSU](./kernelsu) is enabled |
  | Monitor with a slash | Running in the background without a window |
  | “A” | Click to copy the ADB address of this instance |

- **The “G” mark in 0.53.0:** If the [Google Play Store](./playstore) is installed, a “G” appears to the right of the instance name on its card. Hovering over it shows “Google Play Store installed,” and `list` includes the same note. From **0.54.0** the mark is removed from cards and lists and the note from `list`. The store install and uninstall actions for existing classic instances remain.
- Three buttons sit at the bottom of a card: on the left **Start**, **Shut down** or **Cancel**, depending on the state; in the middle **View**; on the right **⋯**, which opens the [instance settings](#settings). After a failed start they are **Start again** and **Export logs**; while components are missing or the computer cannot start instances, the left one is **Download** or **Get help**.
- When a start failed or a creation was interrupted, the card says so with **See why**; click it to open that record in **Problem reports**.
- Extra large cards, and large ones with room for it, have a row of apps at the bottom: a click opens one in that instance, starting it first when it is off. The apps you installed are shown until you choose others under **Add**.
- A shutdown started with **Shut down** can be canceled for 3 seconds. The manager's service keeps the time, so the instance is shut down even if you close the window meanwhile. **Force stop** and the CLI do not wait. When several instances are shut down together, the status line shows them as one item: one **Cancel** takes all of them back, or unfold it to take back just one.
- One root folder holds at most 9 instances.

### Creating an instance {#create}

Click **Create instance** and an empty card appears among the others: enter a name, choose memory and processor, and click **Create**.

- **All options** opens the rest on the right side of the window: number, frame rate, resolution, display size (DPI), orientation, storage size and data encryption. A storage limit can only be raised afterwards, and encryption cannot be changed. Several instances are created one after another, with a number after the name.
- When several instances are being created, the status line shows them as one item, and its **Cancel** cancels the whole batch: completed instances are kept, the setup under way is stopped safely, and queued ones are not started. Unfold it to cancel just one.
- While components are missing or virtualization is off, the button says **Download** or **Get help** instead of **Create**.
- Closing the manager window does not stop the creation. If it is interrupted during the first start, you can **Resume** it or delete the instance.
- From 0.54.0, Windows creates [Android 17](./next-engine) instances. In 0.53.0, the form defaults to Classic unless Android 17 is the only image installed. You can also choose “New engine (preview)” yourself. See [Existing Android 14 instances](./next-engine#migrate) to keep using a classic instance.
- **From 0.54.0:** If you do not specify a number, ModAVD tries the slots after the highest existing number first, so the new instance usually goes at the end. It fills an earlier gap only when no later slot is available. In 0.53.0 it takes the lowest free slot first.
- From 0.54.0 you can also customize the new engine's [cores, memory and target refresh rate](./next-engine#resources).

### Instance settings {#settings}

Click **⋯** on a card. The settings open on the right side of the window and the cards make room. Click **⋯** again, the close icon at the top right, or press `Esc` to close them; **⋯** of another instance switches to it. What an instance does not support is not shown.

- **At the top**: **Apps**, **Import games**, **Logs** and **Open folder**. Click the name in the title to rename the instance.
- **Apps**: install an APK, open installed and system apps, or open one by package name (or `package/Activity`); the pin chooses whether an app is shown on the card. If the instance is off, opening an app starts it first.
- **In the middle**: card size, **Performance**, **Display**, **Sound** and **Running apps** (keep apps running, smart memory optimization, show frame rate, diagnostics mode). Changes to performance, display, sound and running apps take effect after **Save**; one that waits for the next start or for the window to reopen is marked next to its name. Unsaved changes are kept when you switch to another instance or close the settings, and are lost when the manager window closes. Diagnostics mode and the card size change at once.
- **More** and **System**: key mapping, [app proxy](./app-proxy), storage, boss key, device profile, copying, root access for apps or KernelSU, [Play Store](./playstore), OpenGL ES version, ARM64 translator, [execution bridge](./bridge) and instance info. The instance's number and ADB address are under **Instance info**.
- **At the bottom**: **Start hidden** while the instance is off, **Force stop** while it runs (you are asked first); next to it **Delete**, which needs the instance to be shut down and deletes it once confirmed.

Some of the pages:

- **Storage**: see how much disk space the instance takes on this computer and set a storage limit. The limit of an Android 17 instance can only be changed while it is off. **Free up space** starts at once while the instance is off; while it runs you are asked first, it is shut down, and it is started again the same way afterwards.
- **Copy instance**: the instance has to be off; the page has a button to shut it down. It cannot be copied when the drive has too little space or there are 9 instances already.
- **Key mapping** (Windows only): switch, turn off, create, rename, copy, replace, export and delete profiles, or import one from a file, LDPlayer or another instance (MuMu profiles can only be viewed). Changes are saved at once and can be undone. Key positions are set in the emulator window: **Set keys in the window** switches to it. Android 17 instances also have macros; changing macros needs the emulator window to be open.
- **Logs**: the end of the newest emulator log or logcat. With **Auto-scroll** on, new lines are read every 3 seconds; scrolling up pauses that. Lines of logcat show the time, level, tag and message only; the full lines are in the log folder.
- **System pages**: what needs a restart asks first; its progress, or the reason it failed, is on the same page, and leaving the page does not stop it.

### Viewing the screen {#view}

Click a card's picture or **View**: the instance becomes large in place and the others become small pictures beside it; a click on one switches to it. **Close** or `Esc` brings the layout back.

- A click on the large picture is a tap in Android. Below it are Back, Home, Recents, Screenshot and Open window.
- Screenshots are saved at full size to the current user's Pictures folder.
- **Open window** brings the emulator window to the front (Windows only). An Android 17 instance running in the background gets its window first, without a restart; an Android 14 instance running in the background does not have this icon.

### Layout and selecting several {#layout}

- **Layout** in the title row switches between automatic, custom and list, or gives all cards one size. Cards are small, medium, large or extra large: drag the lower right corner to resize one, drag its name to move it; with the focus on a card, `+` and `-` resize it too. This is saved per Windows user and root folder in `%LOCALAPPDATA%\ModAVD\page-state.json`.
- Click **Select**, then the cards, and start, start hidden, shut down or delete them together from the bar at the bottom. Instances that are not shut down or are busy with another task are skipped and never deleted.
- **Batch settings** changes performance, display, sound and running apps for all selected instances at once and saves only what you changed; with both Android versions selected, only the values both support are offered. Running instances use the changes after their next start, or click **Restart now** after saving; smart memory optimization applies as soon as it is saved. Keep the manager window open until they have restarted: the window shuts them down and starts them again, so if it is closed in between an instance may stay off.

### Status line {#status}

What is going on is shown right after the title **Instances**. In this order: a task that failed or an instance that cannot start, something to look after (such as a drive that is nearly full), a shutdown that can still be canceled, what has just finished, and what is in progress; with nothing going on, how many instances run and the memory in use. Hover or click to open it: the reason, the steps, everything else, and the buttons for each. A failure stays until a retry succeeds, its details were viewed or **Got it** is clicked.

For keeping background apps, opening an app at start and importing games from MuMu or LDPlayer, see [Apps and games](./apps); if an instance does not start while a game with anti-cheat is open, see [Common problems](./faq#anti-cheat).

### Boss keys and the tray

Windows only.

- **Boss key**: each instance running with a window has a global hot key. Press it once to hide this instance's emulator window, and again to bring it back.
  - While hidden, the instance keeps rendering and screenshots keep working, so automation is not affected. It has no taskbar button. When it comes back, its position and size are the same as before.
  - An instance running in the background has no window, so its boss key does nothing.
- **Default key**: instances 0–9 use Ctrl+Alt+Shift+number, with the digit row of the main keyboard (for example, instance number 1 is Ctrl+Alt+Shift+1). Instances above 9 have no boss key by default.
- **Where to change it**: **Boss key** in the instance's settings.
  - Click the shortcut on the page and press the combination. It needs at least one of Ctrl, Alt and Shift; combinations with Win are refused.
  - **Clear** leaves the instance without a boss key, and can be undone.
  - A change applies at once, without restarting the instance.
  - On the command line it is `set <i> --boss-key <combination>` (`none` for no key), and `info` shows it.
  - It is stored as `bossKey` under the instance in `mas-avd.json`; when it is not written, the default applies.
- **Several instances on one key**: this is not a conflict. A press hides them all if any of them shows its window, and shows them all if all are hidden. It looks at whether the windows show right now, so windows hidden by AUTO-MAS or `window <i> hide` come back too.
- **Key taken by another program**: the **Boss key** page asks for another one. The setting is saved all the same and works once that program exits.
- **Tray**:
  - The manager puts an icon in the tray. After you close the manager window, the manager stays in the tray.
  - A left click on the icon shows the manager after the system's double-click interval, or opens a new window if there is none. To bring back hidden instance windows, use their boss keys.
  - A double click hides or shows the manager window.
  - The right-click menu has “Open manager” and “Exit”. Exiting waits for running tasks to finish, then closes the manager window and shows all hidden instance windows.
  - The manager registers the boss keys, so if you only use AUTO-MAS and never open the manager, there are no boss keys. Open the manager once and leave it in the tray to get them.

## Components, problem reports and settings

**Components**, **Problem reports** and **Settings** in the top bar each open a page on the right side of the window; another click closes it. The CLI has matching commands for most of it.

### Components {#components}

| On the page | CLI | What it does |
| --- | --- | --- |
| The first line | `check` | Whether instances can start: the components are ready, or they cannot start right now and why |
| **How to fix it** (when virtualization is off) | none | Lists the steps and can open “Turn Windows features on or off” |
| **Download** (when required components are missing) | `components fetch` | Downloads adb and the system image from the official source: pick a download source, read Google's license, and nothing is downloaded until you click **Agree and download**; the progress is on the same page, and an interrupted download can be continued |
| Check results | `check` | The checks that passed are folded into one line that you can unfold; each one that did not pass is listed with its reason and advice |
| **Required components** | `components status` | Unfold it to see whether the emulator, the ADB tools and the system image are installed |
| **Optional components** | `components fetch --play-store`, `components fetch --kernelsu` and others | The light home screen and computer keyboard input, plus the [Play Store](./playstore) and [KernelSU](./kernelsu) for Android 14 instances; see below |
| **Files that can be removed** | none | Files left by the early preview that no instance uses any more; **Clean up** deletes them |
| **Check again** | `check` | Runs the checks again |

**Windows from 0.54.0:** With no classic instances, the Play Store and KernelSU rows are not shown. If the root contains a classic instance, they are shown, marked “For Android 14 instances only”. Already downloaded Play Store components can still be used; the download is no longer offered, but you can import your own files with **Choose files…**. Classic KernelSU components remain downloadable. The Android 14 image is only required when the root contains a classic instance; if the image is missing or damaged, the manager reports that it is no longer available to download. The Android 17 image includes the Play Store, and the package includes KernelSU for the new engine.

**System check from 0.54.0:** If the root contains both types of instance, the check reports components and virtualization for each engine separately. If it contains only classic instances, a missing Android 17 image is a note about creating new instances, not a blocker for starting existing ones.

While instances cannot start (a required check did not pass, including missing required components), **Components** in the top bar flashes red and hovering shows why; **Start** on a card turns into **Download** or **Get help**.

For the full steps of downloading components, the download sources and error handling, see [Install](./install#_2-download-the-components).

### Problem reports {#feedback}

| On the page | CLI | What it does |
| --- | --- | --- |
| **Export logs** | `collect-info` | Packs logs, configuration and computer info into one zip on the desktop (read-only; no network, no upload). Then **Open folder** shows it, and **Contents and privacy** unfolds its path and a privacy note |
| **Instances included** | none | Running ones and those started in the last 7 days are ticked by default; unfold it to change that. With no instance ticked it still exports the computer and component info. With a running instance ticked you can also turn on **Full system report** |
| **Copy configuration info** | `report-config` | Puts the computer's configuration and the games installed in running instances into one block of text and copies it to the clipboard (read-only) |
| **History** | none | What is running, done and failed. A failure says why and what to do next, with buttons to start again, resume or delete the instance; unfold a line for details |
| **Messages** | none | The manager's messages |

**View details** on the status line opens this page at the failed task. For what is collected and what is safe to post publicly, see [Reporting problems](./feedback) and [Privacy](./privacy).

### Settings {#manager-settings}

- **Update**: checks once when the page is opened, or click **Check for updates**. The update source is GitHub or MirrorChyan; of a saved CDK or GitHub token only the last four characters are shown. When there is a new version, **Update available** appears next to the version number in the top bar. See [Upgrade](./upgrade).
- **Color**: change the interface color (presets, more colors, a color code, or a color picked from the screen), saved per Windows user. Emulator title bars follow light and dark only.
- **General**: the interface language, the installation folder (with a button to open it), and [Send usage statistics](./privacy#usage-count).
- **Storage**: **View usage** shows how much disk space instances, programs and components, downloads and cache, and logs take.

## Phone access {#phone}

Windows only, off by default. Once it is on, a phone in the same local network as the computer can view and control the instances, type, start them and shut them down in its browser, with no app to install. It cannot create, delete or update instances, or change settings.

- **Connecting a phone**: click **Phone access** in the top bar, turn on **Allow phones to connect** and scan the QR code, or enter the address in the phone's browser and then the 6-digit pairing code. When the computer is on several networks, choose the one the phone is on above the QR code. The QR code and the pairing code change every 2 minutes and work once; after 5 wrong tries they stop working until you click **New code**. No phone can be paired after the page is closed.
- **A phone that asks**: when a phone opens the address, the status line on the computer shows **A phone wants to connect** and the pairing code; the **Phone access** page need not be open. Click **Decline** if the phone is not yours: no new request appears for 5 minutes.
- **Paired phones**: up to 20, each **View** or **Control**. Changing that or removing a phone takes effect at once; a removal can be undone on the status line. A phone not used for 30 days has to be paired again.
- **A phone in use**: while a phone watches an instance, the status line shows **In use by a phone** and the name of the instance. Unfold it to disconnect the phone, which stays paired.
- **Networks**: a phone connects to the computer directly, within the same local network only, on the LAN addresses of physical network cards (also one given to an external Hyper-V virtual switch).
- **A public network has to be allowed first**: while Windows has the current network as **Public**, no connection is accepted. If it is your home network, change it to **Private** in the network settings of Windows, or click **Allow this network** in **Phone access** and confirm. That holds for this one network; in another one you have to choose again. **Stop allowing** takes it back.
- **No usable network**: without the Windows service “Network List Service” the kind of a network is not known and the LAN cannot be used. With a network bridge, a team of network cards, or a Hyper-V virtual switch whose MAC address differs from the network card's, it is not certain which network the virtual adapter is in, and it cannot be used either. Connect the network card directly.
- **Port**: `20080` by default. When another program has it, the page offers a free one: click **Use this port**.
- **The phone cannot open the page**: check that the phone and the computer are on the same network and turn off mobile data on the phone. Then unfold **The phone cannot open the page**, click **Open** to get to the list of apps allowed through Windows Firewall, click **Change settings** and tick **ModAVD manager**.
- **On the phone**: one card per instance; running ones show their picture. Hold a card, or tap **Layout**, to move and resize the cards; this is kept on that phone only. Tap, hold or swipe on the picture; a gesture is sent once, when the finger is lifted. Gestures with several fingers and dragging while holding are not supported. The picture quality can be Auto, Smooth, Standard or Sharp. There is no sound.
- **Full screen**: an Android browser goes full screen by itself while the phone is held sideways, and leaves it when the phone is upright again; or tap **Full screen**. After you leave it sideways, it does not come back by itself until the phone has been upright. Browsers on the iPhone have no full screen for web pages: add the page to the Home Screen and open it from there; the page says so the first time you turn the phone sideways.
- **Starting and shutting down**: a start from a phone shows no emulator window. A shutdown waits 3 seconds and can be canceled meanwhile; phones cannot force one.
- **Typing**: text goes into Android through the host input method, in any language. Tap where the text goes on the picture, then **Keyboard** (also there in full screen). Android 14 instances and instances whose window is open on the computer take no typing from a phone: **Keyboard** is grey then, and tapping it says why.
- Two phones can watch a screen at once, and each instance is given to one phone at a time. While phone access is on, closing the manager window does not end the program.

::: warning Do not turn this on in a public Wi-Fi
The phone and the computer talk over unencrypted HTTP: others in the network may see the screen, what you type and the pairing credentials. A phone that can control an instance can use every account signed in there.
:::

The settings and the paired phones are kept per Windows user and root folder in `%LOCALAPPDATA%\ModAVD\phone-<hash of the root folder>.json`, with only a hash of each phone's key and of each public network you allowed. The names and addresses of phones are written only to the log on this computer and are left out of exported logs; pairing codes, pictures and typed text are never logged.

## The CLI and MCP {#cli}

For scripts, use the [CLI](../reference/cli); for AI tools, use [MCP](../reference/mcp).
