# Common problems

Double-click `ModAVD.exe` to open the manager. Each card represents one Android device, called an instance.

1. Click **See why** on the affected card. If there’s no such button, open **Problem reports → History** at the top.
2. Expand the most recent failed action and note the exact message. For downloads, open **Components** and look under **Download not finished**.

If the screen is frozen, [export logs](#logs) before shutting down to capture what’s on screen. **⋯** below refers to the button on an instance card.

| What you see | Where to go |
|---|---|
| Won’t open after extraction, path warning or missing files | [Extract again](#path) |
| Antivirus warning or a file disappears | [Check quarantine](#security) |
| “Download not finished”, “No download source provided a usable component package” or “Every mirror failed” | [Resume a download](#components-failed) |
| “Update failed” or “The update source cannot be reached” | [Retry an update](#update) |
| “Not enough disk space” | [Check PC storage](#disk) |
| Old Windows version or missing feature | [Check Windows](#windows) |
| “Virtualization is turned off on this computer” | [Check the PC switch](#bios) |
| Enabled in Task Manager but the check fails | [Check the Windows feature](#features) |
| “Windows refused to start the virtual machine” | [Games and security alerts](#anti-cheat) |
| Port in use or stuck shutting down | [Check other instances](#ports) |
| “This computer does not have enough free memory” | [Free memory](#memory) |
| “Creation unfinished”, “Start failed” or stuck at startup | [Resume or retry](#boot) |
| “The graphics driver is too old”, or text with `GPU driver is not supported` | [Identify your card](#gpu-driver) |
| Black screen, glitches, lag or frozen remote or wake-up display | [Compare views](#graphics) |
| Recording in OBS shows a black picture | [Change the capture method](#obs) |
| “Running” but no window | [Show the window](#window) |
| Silent game | [Check sound](#sound) |
| Can’t type or game keys do nothing | [Check input](#keyboard) |
| Damaged package, different source or low instance storage | [Install apps](#install-app) |
| One game won’t open or crashes | [Try another translator](#arm64-game) |
| Network or sign-in errors | [Check connectivity](#network) |
| Missing source or failed import | [Import games](#import) |
| Removed games but disk use hasn’t dropped | [Reclaim space](#reclaim) |
| Can’t copy or games missing after moving | [Copy or move](#copy) |
| Won’t start after a power cut | [Protect your data](#power) |
| Scripts can’t connect or capture is slow | [Connect tools](#automation) |
| “Apps cannot be opened from the manager” or “the manager cannot connect to it (ADB)” | [Restore the connection](#automation) |
| “This instance is from an early preview” | [Keep old files](#rebuild-051) |
| Windows 10 with AMD processor fails after update | [Add a setting](#windows-10-amd) |
| Changing a switch in `modavd.toml`, or it has no effect | [Change a switch](#env) |
| High hotspot data use | [Metered data](#metered) |
| Proxy icon changes color or older game keeps retrying | [More guides](#elsewhere) |
| Unknown cause or repeated failures | [Export logs](#logs) |

## ModAVD won’t open after extraction {#path}

**What you see** The folder name contains special characters, you see “This folder's path contains Chinese or other non-English characters”, or emulator files are missing.

**What to do**

1. Right-click the downloaded ZIP file and choose **Extract All**.
2. Choose an empty folder such as `D:\ModAVD`. Use only English letters and numbers in every folder name. Avoid locations that require administrator access.
3. Look for both `ModAVD.exe` and `sdk\emulator\emulator.exe` in the extracted folder.
4. Double-click the top-level `ModAVD.exe`. The manager should open.

**Still stuck?** If files disappear, check [security alerts](#security). Keep any existing installation with games in it and see [moving instances](#copy). If you can’t download the ZIP itself, check the [download instructions](./install).

## Antivirus alerts or missing files {#security}

**What you see** A warning appears during extraction or an update, or a program you used yesterday has disappeared.

**What to do**

1. Open **Protection history** in Windows Security. If you use another antivirus, open its quarantine history.
2. Match the time and file name to the files you extracted.
3. Follow the [antivirus guide](./false-positive) to verify the download and its source.

**Still stuck?** Leave the file in quarantine if you’re unsure. Hide personal details in a screenshot of the alert and [report it](./feedback).

## A download stops or the license won’t load {#components-failed}

**What you see** **Components** shows **Download not finished**, “No download source provided a usable component package”, “Every mirror failed” or a message about a different license.

**What to do**

1. Open a familiar website on the PC to check the connection.
2. Click **Components** at the top of the manager.
3. Click **Resume download**. If the license changed, choose **Download** instead and review the new terms before deciding whether to accept.
4. Wait for **Components are ready. Instances can start**.

**Still stuck?** Try another source with **Change source**. If it fails, [export logs](#logs). For component downloads, just share `logs\fetch-components.log` after reviewing the paths in it.

## An update fails or gets interrupted {#update}

**What you see** You see **The update source cannot be reached** or **Update failed**, or the manager never reopens.

**What to do**

1. If power failed while files were being replaced, go straight to [update recovery](./upgrade#update). Otherwise save your game first. Updating shuts down instances.
2. Go to **Settings → Update** at the top of the manager.
3. If the source is unreachable, pick an accessible **Update source**. MirrorChyan requires a paid key.
4. Click **Update**. Check the version on the same page when the manager reopens.

**Still stuck?** If a file is in use, wait a moment before retrying. If your version can’t update directly, keep the original folder and follow the [upgrade guide](./upgrade).

## The PC drive is full {#disk}

**What you see** You see a low disk space warning, sometimes with a drive letter and the space left.

**What to do**

1. Press Windows + E to open File Explorer.
2. Click **This PC** and check the drive named in the message. Component downloads need about 5.5 GB free. Each start requires at least 8 GB free on the instance drive.
3. Move personal files such as videos to another drive until you have the space requested. Leave the individual files inside ModAVD alone.
4. Retry the same action in the manager.

**Still stuck?** If you removed games, see [freeing space](#reclaim). If the instance itself is low on storage, see [installing apps](#install-app).

## Windows is too old or a feature is missing {#windows}

**What you see** You can’t find a required Windows feature or aren’t sure whether the PC is supported.

**What to do**

1. Press Windows + I to open **Settings**.
2. Open **System → About**. Check the Windows edition and **System type**. You need 64-bit Windows 10 or 11 on an Intel or AMD x64 processor.
3. If the PC meets these requirements, [check Windows features](#features).

**Still stuck?** For an older PC, ask for help checking upgrade options. If the feature is missing, include the Windows version and system type in your report.

## Task Manager says virtualization is disabled {#bios}

**What you see** The manager says **Virtualization is turned off on this computer**. First check the computer’s own switch.

**What to do**

1. Press Ctrl + Shift + Esc to open Task Manager.
2. Select **Performance → CPU**. If **Virtualization** says **Enabled**, go to the [next section](#features).
3. If disabled, follow your PC or motherboard manual to enter BIOS or UEFI, the startup settings.
4. Enable only Intel VT-x or AMD SVM. Check the manual for the exact name.
5. Save and restart. Task Manager should now say **Enabled**.

**Still stuck?** Ask the PC maker for help locating the switch. If it’s enabled but the warning remains, check Windows next.

## Virtualization is enabled but the warning remains {#features}

**What you see** Task Manager says **Enabled**, but **Hardware virtualization** still fails under **Components**.

**What to do**

1. Search Start for **Turn Windows features on or off** and open it.
2. Select **Windows Hypervisor Platform**.
3. Click **OK**. This requires administrator access.
4. Restart the PC.
5. Click **Components → Check again** in the manager. Look for a pass beside **Hardware virtualization**.

**Still stuck?** If the box is missing, [check Windows](#windows). Otherwise [export logs](#logs) and include the state of both switches.

## Windows refuses to start the virtual machine {#anti-cheat}

**What you see** You see “Windows refused to start the virtual machine”, or starts fail only while a PC game with anti-cheat is open.

**What to do**

1. Quit the PC game normally. If its anti-cheat program is still by the Windows clock, exit that too. There’s no need to restart the PC.
2. Click **Start again** on the instance card. Look for **Running**.
3. If it fails again, check your security software for a blocked virtualization request at that time.

**Still stuck?** Leave security protections in place. Note the game and alert, then [export logs](#logs). For quarantined files, see the [antivirus guide](./false-positive).

## A port is busy or the last session hasn’t closed {#ports}

**What you see** A port is in use, or a card stays on **Shutting down**. A port is a connection number. Instances with the same number in two ModAVD folders can compete for it.

**What to do**

1. Check whether the same instance number is running in another copy of ModAVD.
2. If so, save your progress before clicking **Shut down** on that card.
3. Wait for **Shut down**. Closing the manager window can leave the instance running.
4. On the original card, click **Start** or **Start again**.

**Still stuck?** If the message names a program you recognize, quit it normally. To check for interference from another emulator or virtual machine, save your work and shut down one at a time between attempts. For an unknown program or stuck shutdown, [export logs](#logs). If only **Phone access** reports a busy port, click **Use this port**.

## The PC is low on memory {#memory}

**What you see** You see “This computer does not have enough free memory”, often with several instances running.

**What to do**

1. Close PC programs you aren’t using.
2. Click **Shut down** on any idle instances.
3. Click **Resume** or **Start again** on the affected card. Wait for **Running**.

**Still stuck?** For an existing instance, try a lower **Memory** setting under **⋯ → Performance**. Click **Save** and try the next start.

## Creation stops or Android takes too long to start {#boot}

**What you see** You see **Creation unfinished**, “Android did not start in time” or an unexpected exit. Android won’t respond to clicks while the startup screen is up.

**What to do**

1. Watch the card. If progress is still changing, wait for **Running**.
2. If progress stalls, click **See why** when available. Use the table above for any specific error.
3. For interrupted creation, click **Resume**. For an existing instance, choose **Retry** if still running or **Start again** if it exited.

**Still stuck?** If it stalls at the same step, note the text on screen and [export logs](#logs) while it’s still running.

## The graphics driver or card is too old, or acceleration is off {#gpu-driver}

**What you see** You see “The graphics driver is too old”, **No graphics acceleration**, or a warning that even the latest driver won’t work. Version 0.60.0 and earlier show a long log containing `GPU driver is not supported`; the version after `Minimum driver version required` is the one you need. A laptop may list two cards.

**What to do**

1. Right-click **Start** and choose **Device Manager**.
2. Expand **Display adapters**. Note every model listed. If there are two, check the one named in the error first.
3. Double-click the adapter name.
4. Select **Driver** and check **Driver Version**. Repeat for the second card. If Windows and the manufacturer use different numbering, refer to the manager’s message and the vendor’s download page.
5. Check the table below. If the model is in the last column, skip to **Still stuck?**
6. Download the driver for the model and Windows version from [NVIDIA Drivers](https://www.nvidia.com/Download/index.aspx), [AMD Drivers and Support](https://www.amd.com/en/support/download/drivers.html) or the [Intel Download Center](https://www.intel.com/content/www/us/en/download-center/home.html).
7. Run the downloaded installer.
8. Restart the PC.
9. Click **Resume** or **Start again** on the card. Check that the Android home screen appears.

| Graphics | Minimum driver | Cards that can’t meet the requirement even after an update |
|---|---|---|
| NVIDIA | 553.35 or later | GTX 400, 500 and 600 series, GT 710–740, GTX 760, 770 and 780 |
| AMD | Adrenalin 22.2.1 or later | HD 5000–8000, R5 / R7 / R9 200 and 300 series, Fury |
| Intel | 31.0.101.4255 or later (the manager shows the last two parts, 101.4255) | Integrated graphics on 6th–10th generation Core processors, such as HD 530, UHD 620 and UHD 630 |

The GTX 750 and 750 Ti can be updated.

**Still stuck?** You can use a newer card or try drawing the picture without graphics acceleration. **Games will run very slowly with software rendering.**

1. Click **Shut down** on the card and wait for shutdown to finish. Skip this if it’s already off.
2. Click **⋯** to open instance settings.
3. Click **Open folder**.
4. Right-click `config.ini` and choose **Open with → Notepad**.
5. Change `hw.gpu.mode=host` to `hw.gpu.mode=software`.
6. Press Ctrl + S to save.
7. Click **Start** in the manager, or **Resume** if creation was interrupted.

If the line is missing, leave the file alone and [export logs](#logs). Include the model and driver version of each card. To restore acceleration, shut down and save the original line again.

## Black, scrambled or frozen picture, or very slow games {#graphics}

**What you see** The card says **Running**, but the window flickers, goes black, shows colored noise or freezes after the monitor turns off, the PC wakes or you connect remotely.

**What to do**

1. Click **View** on the card. Compare the preview with the emulator window.
2. If it froze after the monitor went dark, click an empty spot in the window and see if it updates.
3. If using Remote Desktop, compare the same screen at the PC if possible. Note which view is affected.
4. Look for **No graphics acceleration** on the card. If present, [check the driver](#gpu-driver).
5. Only try the following steps for colored noise or corruption when the picture changes. Click **Shut down** first.
6. Click **⋯ → Open folder**.
7. Open `modavd.toml` in Notepad.
8. Look for `next_host_composer` under `[emulator]`. Note its current value. If it’s missing, leave the file alone.
9. Change only that line to `next_host_composer = "off"`.
10. Press Ctrl + S to save.
11. Click **Start** and repeat the action that caused the glitch.

**Still stuck?** If the window flickers, goes black or looks corrupted but a picture saved with **Screenshot** under ⋮ in the title bar is fine, follow [Change a switch](#env) to set `next_window_gpu` to `"off"` and try again. If only some games stutter or look wrong, follow [Change a switch](#env) to set `next_gpu_low_latency` to `"off"` and try again. If the colors or details of textures look wrong, or one game got slower after you updated ModAVD, set `next_texture_compression` to `"off"` and try again. This uses more video memory, and games may crash on a card with little of it. If nothing helps, undo your changes and [export logs](#logs). Say whether all of Android is slow or just one game. For crashes in one title, see [game crashes](#arm64-game).

## The emulator window is black in OBS {#obs}

**What you see** The emulator looks fine, but OBS shows only its title bar and a black Android picture.

**What to do**

1. In **Sources** in OBS, double-click the **Window Capture** source for the emulator.
2. Change **Capture Method** from **Automatic** to **Modern (WGC)**. OBS 32 and earlier call it **Windows 10 (1903 and up)**.
3. Click **OK** and check that the picture appears.

**Still stuck?** For other recorders, or if it’s still black, see [Recording the window](./window#record).

## The instance is running but there’s no window {#window}

**What you see** You see a crossed-out monitor on the card, or the window disappeared after a shortcut.

**What to do**

1. Double-click `ModAVD.exe` to open the manager.
2. Click **View** on the right card.
3. Click **Open window**. This brings a background Android 17 instance into view on Windows.

**Still stuck?** If you hid it with the **Boss key**, press the same shortcut again. The shortcut has no effect on a background instance. See [instance settings](./manager#settings).

## There’s no game audio {#sound}

**What you see** The game is silent or the sound stops when the window closes. **Phone access** doesn’t carry audio.

**What to do**

1. Open **⋯** on the card and check **Sound** for **With window**.
2. Choose **Always on** for background audio.
3. Click **Save**. If the change needs a restart, shut down the instance and start it again.
4. Open **Volume** on the emulator title bar. In a narrow window, look in the More menu.
5. Move the slider to the right and listen for game audio.
6. With game audio playing, check the output device and volume using the speaker on the Windows taskbar.

**Still stuck?** Right-click the speaker and open the volume mixer to check for muted apps. Android notification sounds are muted by default.

## Typing or game keys don’t work {#keyboard}

**What you see** Mouse clicks work, but you can’t type or control your character.

**What to do**

1. Click a text field in Android. When the cursor appears, type with the PC’s input method.
2. To play, click the game outside the text field. Game key mapping pauses while you type.
3. If you changed resolution or orientation, use **Adapt to current view** in the window’s **Key mapping** panel.
4. Check the positions before you click **Save and enable**.

**Still stuck?** The manager won’t undo a manual [input method change](./window#ime). If you used **Stop**, click **Resume mapping** in [key mapping](./window#keymap).

## An app won’t install or update {#install-app}

**What you see** You see “The package is incomplete or damaged”, a warning about a different source, or “This instance is low on storage”.

**What to do**

1. For a damaged download, get a fresh copy from the game’s official site. For a different source, update through the original store.
2. For low instance storage, open **⋯ → More → Storage**.
3. If you set a **Limit** under **Storage size**, raise it. You can’t reduce it later.
4. Click **Save** if you changed the limit. Try installing after the next start.
5. If installing from the PC, drag just one APK file into the emulator window. Look for its icon on the Android home screen.

**Still stuck?** If Android is unsupported, ask the publisher for a compatible version. Avoid uninstalling to get around a source mismatch. It would erase the app’s local data.

## One game won’t open or keeps crashing {#arm64-game}

**What you see** Android works, but launching a game sends you back home. Some games can run with a different translator.

**What to do**

1. Open **⋯ → System → ARM64 translator** on the card.
2. Switch from **Auto** or Digitalis to Google, or from Google to Digitalis.
3. Click **Save**.
4. Click **Shut down**.
5. Once shutdown finishes, click **Start**.
6. Open the game from the Android home screen and see if it stays open.

**Still stuck?** [Report the game](./feedback) and the results with each option. If it only closes after about a minute in the background, check **⋯ → Running apps → Keep apps running**. Saved changes apply at the next start.

## A game reports a network error or won’t sign in {#network}

**What you see** A game can’t connect, or only certain apps go offline after you set up a proxy.

**What to do**

1. Open a familiar website on the PC to check its connection.
2. Try the same page in Chrome on Android. Note which side fails.
3. If you use a proxy, go to **⋯ → More → App proxy** and click **Test connection**.
4. If the test fails, check whether the proxy program is running on the PC. Try the game again when the connection is back.

**Still stuck?** For Google sign-in through a proxy, check that Google Play services is also on the [proxy list](./app-proxy#faq). Without a proxy, note the game message and time, then [export logs](#logs).

## The source is missing or game import fails {#import}

**What you see** You see **Could not read the sources**, or the import stops at one game.

**What to do**

::: warning Back up saves first
**Overwrite installed games** replaces files with matching names, including possible saves. Leave it off until you have a backup.
:::

1. Start the destination instance and wait for **Running**.
2. Open **⋯ → Import games → Import from**.
3. If MuMu or LDPlayer is missing, use **Choose folder** to point to its installation.
4. Select the game.
5. Quit the game on both sides.
6. Click **Import**. Sign in again on the destination and check that the game works.

**Still stuck?** If the versions differ, keep both copies. Sign-ins and private saves don’t transfer. The game can download missing resources. See [importing games](./apps#from-other-emulators).

## Disk use keeps growing even after removing games {#reclaim}

**What you see** Android shows free space, but the instance files on the PC are still large.

**What to do**

1. Open **Settings → Storage → View usage** at the top to see what’s taking up space.
2. Save your game.
3. On that instance’s card, choose **⋯ → More → Storage → Free up space**.
4. If prompted, click **Shut down and free up space**.
5. Wait a few minutes for the result. If the instance was running, it starts again automatically.

**Still stuck?** **No space to free up right now** means there’s nothing more to reclaim this time. If the manager says the job is unfinished, try again later.

If you see “Replacement stopped because the disk or its copy may have changed during compaction” or “Check the data disk after the last compaction”, the instance stays off. For now it can’t be started, copied or exported. Don’t delete the files in the instance folder whose names end in `.cmp` or `.cmp.keep`. Choose **⋯ → Open folder**, make a copy of the whole instance folder, then [export logs](#logs) and report the problem.

## Copying fails or you need to move an instance {#copy}

**What you see** **Copy instance** isn’t available, or games are missing in a new installation.

**What to do**

1. Click **Shut down** on the original card and wait for it to finish.
2. Check [disk space](#disk) and count the instances. You can’t make another copy if you already have nine.
3. **For a local copy**, open **⋯ → More → Copy instance**. To move to another drive, skip to step 6.
4. Enter a name for the copy.
5. Click **Copy**. Once the new card appears, you’re done. Skip the remaining steps.
6. Use **⋯ → More → Export instance** to save a `.modavd` file. Keep it private because it contains sign-in data.
7. In the new installation, select **Components → Download**. Wait for [components to be ready](#components-failed).
8. Click **Import instance** at the top and choose the backup. A new card should appear.

**Still stuck?** Keep the original and the backup. [Export logs](#logs) and say which step failed. Avoid signing in to both copies with the same account at once.

## The PC lost power and the instance won’t start {#power}

**What you see** After a power cut, creation or an update is incomplete, or an existing instance won’t open.

**What to do**

::: warning Keep the original
Deleting an instance permanently removes its games and local saves. Keep it intact after a power cut.
:::

1. Open `ModAVD.exe` in the original folder and check the card.
2. For **Creation unfinished**, click **Resume**. If the interruption was during a package update, follow [update recovery](./upgrade#update).
3. If an existing instance fails to start, click **See why** and note the message.

**Still stuck?** If you have an earlier backup, [import it](#copy) as a separate instance to check progress. Otherwise keep the original files and [export logs](#logs). Unsaved progress may be lost.

## Automation can’t connect or screenshots become slow {#automation}

**What you see** MAA can’t find an instance, AUTO-MAS fails a check, or screenshots slow down after a previous run.

**What to do**

1. Check for **Running** on the intended card.
2. **For AUTO-MAS**, select the folder containing `ModAVD.exe` under **Manage emulators → Add ModAVD (test)**.
3. Click **Check**. Once it passes, follow [AUTO-MAS setup](./automation#auto-mas) and skip the MAA steps below.
4. **For standalone MAA**, set **Connection Preset** to **ModAVD**.
5. In the manager, click **A** beside the instance name to copy its address.
6. Paste it into MAA’s **Connection address**. It should start with `127.0.0.1:`.
7. Set **ModAVD root** to the folder containing `ModAVD.exe`.
8. Click **Screenshot test**. If it shows `ModAvdExtras`, MAA is using ModAVD’s capture feature.

**Still stuck?** If an old capture tool is still open, quit it normally before restarting the instance. See [MAA troubleshooting](./maa#if-it-does-not-work) or [other tools](./automation).

If the manager says “Apps cannot be opened from the manager” or that it “cannot connect to it (ADB)”, Android is still running. You can keep tapping in an open window and in **View**. Scripts, installing APKs and opening apps from the manager don’t work until the connection is back. Save your progress in the game, then shut down the instance and start it again.

If adb says `unauthorized` after you moved to another PC or reinstalled Windows, shutting down and starting the instance again fixes that too. Unencrypted Android 17 instances trust this PC at every start; see [Privacy](./privacy#adb-key).

## An instance is from an early preview {#rebuild-051}

**What you see** An Android 17 instance made with the 0.51.x preview won’t start. The current version can’t migrate its data.

**What to do**

1. Choose **⋯ → Open folder** on the old card.
2. Copy the original files somewhere safe. The backup won’t make the instance work in the new version.
3. Click **Create instance** at the top right.
4. Name the new instance.
5. Click **Create** and look for the new card.

**Still stuck?** Keep the old files. If the new card reports a failure, click **See why** and follow [interrupted creation](#boot).

## Starts fail after an update on Windows 10 with an AMD processor {#windows-10-amd}

**What you see** Instances started before you updated ModAVD and fail afterwards. This section is about the processor. For graphics, see [driver checks](#gpu-driver).

**What to do**

1. In Windows, open **Settings → System → About** and check that you have Windows 10 and an AMD processor. If not, see [failed starts](#boot).
2. Follow [Change a switch](#env) to set `next_cpu_xsave` to `"off"`, then start the instance.
3. If it still fails, set `next_cpu_invariant_tsc` to `"off"` too and start it again. Android as a whole may be slower with it off.

**Still stuck?** Set the switches you changed back to `"auto"` and [export logs](#logs), saying which version you updated from. If one of them helped, please [tell us](./feedback) which.

## Change a switch in modavd.toml {#env}

**What you see** This page or a reply to your report asks you to set a switch to `"off"`. The switches are in `modavd.toml` in the instance folder, one file per instance. From 0.60.1 on this is the way to change them, with no environment variables to set.

**What to do**

1. Update ModAVD to 0.60.1 or later.
2. Click **Shut down** on the card.
3. Choose **⋯ → Open folder**.
4. Open `modavd.toml` in Notepad.
5. Find the line with the name of the switch, delete the `#` at its start and change `"auto"` to `"off"`, for example `next_window_gpu = "off"`. If there is no such line, add it right below `[emulator]`.
6. Press Ctrl + S to save.
7. Start the instance.

**Still stuck?** Check the name of the switch, that the quotes are straight ones, and that the line is under `[emulator]`. A line written wrong does nothing, and does not stop the instance from starting. When you no longer need it, set it back to `"auto"`. An environment variable you set earlier still works after the update. To remove it, search Start for **Edit environment variables for your account**, open it, delete the entry and reopen the manager.

## A mobile hotspot uses too much data {#metered}

**What you see** The PC uses a metered connection but Android shows Wi-Fi. Play Store may update apps in the background.

**What to do**

1. Click **Shut down** on the card.
2. Choose **⋯ → Open folder**.
3. Open `modavd.toml` in Notepad.
4. Under `[guest]`, change the `next_wifi` line to `next_wifi = "off"`. Add the line if missing.
5. Press Ctrl + S to save.
6. Start the instance. Android should now show only mobile data.

**Still stuck?** If the section is missing, leave the file alone and [ask for help](./feedback). This setting doesn’t cap game downloads.

<a id="azur-lane-update"></a>

## Other proxy, MAA or older game messages {#elsewhere}

**What you see** The proxy icon changes color, MAA can’t capture the screen, or Azur Lane keeps asking to retry on Android 14.

**What to do**

1. Note which window displayed the message.
2. Open the matching guide for [app proxies](./app-proxy#faq), [MAA](./maa#if-it-does-not-work) or [Azur Lane updates on Android 14](../archive/#azur-lane-update).
3. Retry in the original window and check whether the message returns.

**Still stuck?** Record what you tried and the exact message, then [export logs](#logs).

## How to export logs when the cause is unclear {#logs}

**What you see** The same failure keeps happening or the manager asks for logs.

**What to do**

1. Leave the affected instance running if possible. Click **Problem reports** at the top.
2. Expand **Instances included** and select the affected instance.
3. Click **Export logs**. A ZIP file appears on the desktop. Nothing is uploaded automatically.
4. Click **Open folder** to locate it.

**Still stuck?** If export fails, check [free space](#disk). If the manager won’t open, use the alternative in [reporting problems](./feedback). Review screenshots and personal details before sharing. Keep crash files and the full ZIP private.
