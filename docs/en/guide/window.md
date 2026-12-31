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
| Stop | Only there once [key mapping](#keymap) is on, or while an [operation recording](#operation-recording) is being made or played. Stops all mapped keys, the recording and the playback at once |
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
| Operation recordings | | Records taps and swipes and plays them back; see [Operation recordings](#operation-recording) |
| Rotate screen | | Switches between landscape and portrait; the next start uses the same orientation |
| Screenshot | Ctrl+S | Saves a screenshot, on the desktop by default |
| Quick settings | | Opens Android's quick settings panel |
| Full screen | F11 | See [Full screen](#full-screen) |
| Show Android FPS | Ctrl+Shift+F12 | Shows the frame rate Android really outputs. To have it shown every time the window opens, turn on **Show frame rate** in the instance settings of the manager |

## Full screen {#full-screen}

Press F11, or click **Full screen** in the More menu. The picture fills the monitor the window is on, without the title bar and the taskbar. Press F11 again to leave; the window goes back to its size and position.

- Full screen is not available while the boot screen is still up.
- There is no **Stop** button in full screen. To stop mapped keys, press F11 first.
- F11 on its own is kept for full screen and cannot be bound in key mapping. From 0.64.0 on, F11 together with Ctrl, Shift or Alt can be bound.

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

From 0.64.0 on, wheel up and wheel down can each be bound to an action; see [Key mapping and macros](#keymap). A direction that is not bound still swipes.

## Key mapping and macros {#keymap}

Key mapping turns keys into touches on the screen, for mobile games without keyboard controls.

1. Click **Key mapping** in the More menu, or **Set keys in the window** on the **Key mapping** page of the manager. An editing panel opens next to the window.
2. Choose a profile, or click **New**.
3. Click **Add control**, choose an action, click the place on the screen, then click **Record binding** and press the key. The actions are tap, hold, swipe, swipe to cursor, directional skill, joystick, tap sequence, macro, and Android's Back and Home.
4. Drag a control on the screen to move it.
5. Click **Save and enable**.

- The right mouse button and the two side buttons can be bound too. From 0.64.0 on, so can the wheel, the middle mouse button, F1–F24, the numeric keypad, punctuation keys, and Insert, Delete, Home, End, PageUp and PageDown.
- Combinations with the Win or AltGr key, and those Windows uses itself, such as Alt+F4 and Alt+Tab, cannot be bound. F11 needs Ctrl, Shift or Alt with it.
- **Wheel**: click **Record binding** and turn the wheel one notch in the small window that opens. Up and down are bound separately. Each notch triggers the action once. Hold, directional skill and joystick cannot use the wheel.
- **Directional skill**: hold the key, move the mouse to aim, and release to cast. Drag the skill center on the screen to move it; **Skill radius** in the panel sets how far the finger can go from it.
- After you change the resolution or orientation, a profile no longer matches the picture. Click **Adapt to current view**, check the positions, then save.
- If a wrong key keeps the character moving, click **Stop** in the title bar. It only affects the window that is open now. To resume, open the key mapping panel, click **Resume mapping** and close the panel.
- Mapping pauses by itself while you type in a text field in Android.

A **macro** does a series of actions with one key. It can use several fingers, and it can do a second series when you release the key. Create macros and set their trigger keys under **Key mapping → Macros** in the manager; step positions, the timeline and a preview are in the **Macro editor**. The emulator window has to be open to change macros.

From 0.64.0 on, a macro runs in one of three ways. You can change it in two places:

- **In the window**: select the macro in the key mapping panel, click **Edit macro…**, then the button to the right of **On release** that shows the current mode. When done, click **Apply to draft**, then **Save and enable**.
- **In the manager**: use **Run mode** in the **Macro editor**.

| Mode | What it does |
|---|---|
| Once | One press runs it once, to the end even if you release the key. Another press before it ends does nothing; with **On re-press** (**When pressed again** in the manager) set to **Restart**, it starts over |
| Hold to repeat | Repeats while the key is held and stops when you release it. The wheel cannot trigger it |
| Press again to stop (**Toggle repeat** in the manager) | One press starts repeating, the next press stops it |

- Both repeating modes have **Between runs** (**Interval (ms)** in the manager; 20–10000 ms, 100 by default) and **Stop after**: no limit, a count (up to 10000 runs) or a duration (up to 24 hours).
- A macro with actions under **On release** cannot repeat, and the wheel cannot trigger it.
- These stop a repeating macro, and you have to press the key again to start it: clicking Back or ○, switching tabs, opening the More menu or the key mapping panel, clicking a text field in Android, rotating the screen, resizing or minimizing the window, entering or leaving full screen, and switching to another program.
- If the computer stutters and a step is more than 250 ms late, the macro just stops. The window shows no message.

The new keys, directional skills and repeating macros of 0.64.0 only work on Android 17 instances on Windows. If you have used them and want to go back to an older version, read [Before going back to an older version](./next-engine#downgrade) first.

Creating, copying, importing and exporting profiles is also done in the manager. Profiles can be imported from a file, LDPlayer or another instance; see [Instance settings](./manager#settings).

## Operation recordings {#operation-recording}

From 0.64.0 on, Android 17 instances on Windows can record your taps, swipes, Back and Home on the Android screen and play them back with the same timing. This records touches, not video; for video, see [Recording the window](#record).

To record:

1. Click **Operation recordings** in the More menu, then **Record**.
2. Do what you want to record. To take a break, click the pause button in the title bar, and click it again to go on.
3. To finish, click the button in the title bar that shows **Recording** and the time.
4. **Operation recordings** opens. Change the name if you like and click **Save**. If you close the emulator window without saving, the recording is lost.

To play one back:

1. Bring Android to the screen where the recording started.
2. Click **Operation recordings** in the More menu, choose a recording and click **Play**. It starts at once.

- **What is recorded**: touches made with the mouse, fingers, the wheel, key mapping and macros, plus Back and Home. Typed text, switching app tabs, the volume and screenshots are not recorded.
- **What interrupts a recording**: switching to another program, minimizing the window, clicking a text field in Android, a change of screen orientation, opening the key mapping panel, changing key mapping profiles, and clicking Stop. What was recorded so far is kept; open **Operation recordings** to save it. You can only start another recording after you save or delete it.
- **Limits**: a recording stops by itself after 1 hour or about 60,000 events. An instance holds up to 128 recordings.
- **Playback settings**: **Speed** is 0.5× to 4×. **Stop** can be **After repetitions** (up to 10000), **After duration** (up to 24 hours) or **Manually**. **Interval (ms)** is the pause between repetitions, 20–60000 ms. By default it plays once at the original speed.
- **The screen has to match**: orientation and aspect ratio must be the same as in the recording; the resolution can differ. Playback only repeats the touches at their times and does not look at what the app shows.
- **What stops playback**: pressing a key, clicking the picture, turning the wheel, clicking Back or ○, switching tabs, opening the More menu, clicking a text field in Android, a change of screen orientation, resizing or minimizing the window, and switching to another program. To pause it or end it early, use the buttons in the title bar.
- If the computer stutters and a step is more than 500 ms late, playback stops and tells you at which step.
- After you click **Stop** in the title bar, click **Resume mapping** in the key mapping panel and close the panel before you record or play again.

Trimming, merging, importing, exporting and copying to other instances are done in the manager; see [Instance settings](./manager#settings).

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
