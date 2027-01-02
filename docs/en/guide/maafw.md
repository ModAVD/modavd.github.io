# Connect MaaFramework tools to ModAVD

This page covers tools built on [MaaFramework](https://github.com/MaaXYZ/MaaFramework), such as M9A and MaaEnd. Most of them use MFAAvalonia, MFW-PyQt6 or MXU as their interface, and connecting works much the same in all three. If you run them through AUTO-MAS, skip this page and add ModAVD as described under [AUTO-MAS](./automation#auto-mas).

MaaFramework knows ModAVD by itself: while the instance is running, searching for devices in the tool finds it and fills in the ADB path, the connection address and the screenshot method. Screenshots and taps go through the capture library in the ModAVD package, `extras\modavd_extras.dll`, not through ADB, and a screenshot takes a millisecond or two.

## Connect

1. Start the instance in the manager. Choose the resolution the project asks for; if it names none, 720p and 1080p both work. For a portrait game choose a tall one, such as 720 × 1280.

   Before 0.64.3, a portrait instance lay on its side in the tool. For an Android 17 instance (the new engine) on Windows, update, shut it down and start it again. Android 14 instances (the classic engine), Linux and macOS have not changed, so use landscape there.
2. Search for devices in the tool and pick the one named `emu-<number>-ModAVD`, for example `emu-1-ModAVD` for instance 1:

   | Interface | Where to search |
   |---|---|
   | MFAAvalonia | At the top of the main page: set the controller to the Android one, then click "Refresh" next to the device |
   | MFW-PyQt6 | In the controller settings: set "Controller Type" to the Android one, then click refresh next to "Search Device" |
   | MXU | In "Connection Settings" on the right: set the controller to the Android one, then click "Refresh Devices" |

   Each project names its controllers itself; the Android one is often called "Android" or "ADB".
3. Leave the screenshot and input methods on their defaults. In MFAAvalonia, keep "Capture Mode" and "Input Mode" on `Default`, which uses the ModAVD methods found by the search; every other choice except `EmulatorExtras` goes through ADB.

With several instances running, each one has its own entry; pick by number.

## If the search finds nothing {#manual}

- Check that the instance has finished booting: the manager shows it as running.
- The tool needs MaaFramework 6.0.0 or later to know ModAVD, so update the tool first. MFAAvalonia shows the framework version under "Settings", in the software update section.
- If it still finds nothing, or the tool comes with an older MaaFramework, type it in yourself (in MFAAvalonia, click "Custom" next to the device):
  - ADB path: `<ModAVD root>\sdk\platform-tools\adb.exe`
  - ADB address: click the **A** mark on the instance card in the manager to copy it, for example `127.0.0.1:20011`

  This works too, but screenshots then go through ADB and take a few hundred milliseconds each.

## Let the tool start and stop the instance {#start-stop}

Use the ModAVD command line, `tools\modavd.exe`. The examples assume ModAVD is in `D:\ModAVD` and use instance 1; put in your own number, and drop `--window` if you do not want a window.

**MFAAvalonia**: under "Settings → Running":

- "Prescript": `"D:\ModAVD\tools\modavd.exe" start 1 --window -noWindow`
- "Post-script": `"D:\ModAVD\tools\modavd.exe" stop 1 -noWindow`

Keep the double quotes around the program path. `-noWindow` is MFAAvalonia's own option and hides the command-line window. MFAAvalonia waits for the script to finish before it connects, and `start` returns only when the instance is ready.

**MXU**: add a "Pre-Program" with "Program Path" `D:\ModAVD\tools\modavd.exe` and "Arguments" `start 1 --window`, and turn on waiting for it to exit.

**MFW-PyQt6**: in the controller settings, set "Emulator Path" to `D:\ModAVD\tools\modavd.exe`, "Emulator Params" to `start 1 --window`, and "Wait for Emulator StartUp Time" to about 90 seconds. It starts the instance only when it cannot connect, and carries on as soon as it can.

::: warning Do not let MFAAvalonia close the emulator itself
"Close Emulator" under "Post-task Actions" (and the two options that combine it with closing or restarting the app) does not know ModAVD: it finds the emulator process by the port of the connection address and ends it outright, so files Android has just written can be lost. To shut down when the tasks are done, use the "Post-script" above.
:::

"Close emulator" in MFW-PyQt6 does not know ModAVD either; it does not shut the instance down.
