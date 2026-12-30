# The emulator window

**Start** in the manager starts an instance with its window. An Android 17 instance running in the background can get a window at any time, without a restart: click **View** in the manager, then **Open window**; on the command line it is `tools\modavd.exe window <number> show`.

Closing the window shuts the instance down: Android saves its data and shuts down normally, then the emulator ends. To just put the window away, minimize it or use the [boss key](./manager#boss-keys-and-the-tray). To close it and keep the instance running in the background, click **⋯** on the card in the manager, then **Run hidden**.

From 0.63.0 on, you can tap, swipe and pinch in the window with your fingers on a Windows computer with a touch screen.

On a start with a window, a boot screen covers the window at first and shows the progress. It goes away when the boot settings are done; until then the picture cannot be clicked and the Android buttons such as Back do not work, but the window can still be moved, resized and minimized.

## Title bar {#title-bar}

The tabs are on the left:

- The first one is the home screen of this instance and shows the instance's name. Every open app has a tab after it. Click a tab to switch to it, and click **×** to close the app.
- Tabs that do not fit are listed under the arrow next to them. A portrait window has one tab only; click it to choose or close an app.
- Hold a tab or an empty part of the bar to drag the window.

The buttons on the right, in order:

| Button | What it does |
|---|---|
| Stop | Only there once [key mapping](#keymap) is on. Stops all mapped keys at once |
| Volume | Only on instances with sound. Opens a slider for the media volume; click the speaker to mute or unmute |
| Back | Android's Back key |
| ○ | Goes to the home screen |
| ⋮ | [The More menu](#more) |
| Minimize, maximize, close | Closing shuts the instance down |

In a narrow window, the volume, Back and ○ buttons that do not fit move into the More menu. The title bar follows the manager's light or dark theme, and its text follows the manager's language.

## The More menu {#more}

Click **⋮** in the title bar:

| Item | Shortcut | What it does |
|---|---|---|
| Key mapping | | Opens the [key mapping](#keymap) panel |
| Rotate screen | | Switches between landscape and portrait; the next start uses the same orientation |
| Screenshot | Ctrl+S | Saves a screenshot, on the desktop by default |
| Quick settings | | Opens Android's quick settings panel |
| Full screen | F11 | See [Full screen](#full-screen) |
| Show Android FPS | Ctrl+Shift+F12 | Shows the frame rate Android really outputs. To have it shown every time the window opens, turn on **Show frame rate** in the instance settings of the manager |

## Full screen {#full-screen}

Press F11, or click **Full screen** in the More menu. The picture fills the monitor the window is on, without the title bar and the taskbar. Press F11 again to leave; the window goes back to its size and position.

- Full screen is not available while the boot screen is still up.
- There is no **Stop** button in full screen. To stop mapped keys, press F11 first.
- F11 is kept for full screen and cannot be bound in key mapping.

## Frame generation and super resolution (test) {#frame-generation}

From 0.62.0 on, the window of an Android 17 instance on Windows can add frames and enlarge the picture; old Android 14 instances do not have this. Both are off by default and only change what you see in the window: the frame rate inside Android and screenshots stay the same, and automation scripts do not benefit.

1. For frame generation, first download AMD FSR, Intel XeSS or NVIDIA DLSS under **Components** → **Optional components** in the manager. You have to accept the vendor's license before the download, and the files come from the vendor. Super resolution alone needs no download.
2. Open the instance's settings and choose **Frame generation (test)** or **Super resolution (test)**.
3. Close the window and open it again.

- **Which one**: NVIDIA RTX 40 series cards and newer can use DLSS. On AMD, try FSR first: on one AMD integrated GPU, XeSS was too slow to double the frame rate, see [Test results](../develop/test-results#v0-62-0).
- DLSS takes about 1.4 GB more memory and pauses while the window is not in the foreground.
- Both pause while the screen is in portrait and resume in landscape.
- If the picture looks wrong, turn both off and open the window again.

## Recording the window {#record}

To record or stream this window with OBS:

1. Add a **Window Capture** source and choose **[fishtank.exe]: instance name** under **Window**.
2. Change **Capture Method** from **Automatic** to **Modern (WGC)**. In OBS 32 and earlier it is called **Windows 10 (1903 and up)**.

| Source and capture method | What gets recorded |
|---|---|
| Window Capture, Modern (WGC) | Everything |
| Window Capture, Automatic or Legacy (BitBlt) | The title bar is fine, the Android picture is black |
| Display Capture | Everything |
| Game Capture | Nothing |

The graphics card shows the Android picture directly, and the old ways of capturing a window cannot see it. Do not minimize the window while recording: a minimized window stops updating its picture.

- **Other recorders**: choose the option that uses Windows Graphics Capture (WGC), or record the whole display.
- **Your own scripts**: `BitBlt`, and `PrintWindow` without `PW_RENDERFULLCONTENT`, get black too. Use WGC, or add that flag to `PrintWindow`. Automation does not need to capture the window; see [Connecting automation tools](./automation).
- **Software that only knows the old ways**: set `next_window_gpu` in `modavd.toml` to `"off"`. The CPU then draws the picture as well and the old ways work, at the cost of some more CPU time. For the steps, see [Change a switch](./faq#env).

## Mouse and wheel {#mouse}

The left mouse button works as one finger: click, hold and drag. The wheel works as a swipe up or down, with a fixed distance per notch; it does nothing while you drag with the left button.

## Key mapping and macros {#keymap}

Key mapping turns keys into touches on the screen, for mobile games without keyboard controls.

1. Click **Key mapping** in the More menu, or **Set keys in the window** on the **Key mapping** page of the manager. An editing panel opens next to the window.
2. Choose a profile, or click **New**.
3. Click **Add control**, choose an action, click the place on the screen, then click **Record binding** and press the key. The actions are tap, hold, swipe, tap sequence, joystick, macro, and Android's Back and Home.
4. Drag a control on the screen to move it.
5. Click **Save and enable**.

- The right mouse button and the two side buttons can be bound too.
- After you change the resolution or orientation, a profile no longer matches the picture. Click **Adapt to current view**, check the positions, then save.
- If a wrong key keeps the character moving, click **Stop** in the title bar. It only affects the window that is open now. To resume, open the key mapping panel, click **Resume mapping** and close the panel.
- Mapping pauses by itself while you type in a text field in Android.

A **macro** does a series of actions with one key. It can use several fingers, and it can do a second series when you release the key. Create macros and set their trigger keys under **Key mapping → Macros** in the manager; step positions, the timeline and a preview are in the **Macro editor**. The emulator window has to be open to change macros.

Creating, copying, importing and exporting profiles is also done in the manager. Profiles can be imported from a file, LDPlayer or another instance; see [Instance settings](./manager#settings).

## Dropping files {#drop}

- Drop an APK on the window to install it.
- Other files are copied to the `Download` folder in Android. You can drop several at once.
- Drop one APK at a time, and not together with other files.

You can also drop an APK on the instance's card in the manager to install it.

## Typing with your computer's input method {#ime}

Click a text field in Android and type with your Windows input method: Chinese, AltGr combinations and dead keys all work. Outside text fields, keys go straight to the app or game as usual.

This works through an input method installed in Android, “ModAVD Host Input” (`org.modavd.ime`; its source is in [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME)). It has no interface, requests no permissions, stores no data, and does not log the text that is typed.

The manager installs it by itself at boot: only when it is missing, older than the one in the package, or different from it, and never as a downgrade. After installing it, it is made the default input method once. If you switch to another one later, that is not changed back.

## Arranging several windows {#arrange}

With two or more emulator windows open on the same monitor, **Arrange windows** in the title row of the manager tiles them in order of their instance numbers.
