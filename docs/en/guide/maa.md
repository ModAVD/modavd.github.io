# Connect MAA to ModAVD

This page is for people who run MAA on its own. If you use AUTO-MAS, skip it: AUTO-MAS sets everything up for you.

From v6.23.0 MAA has a "ModAVD" connection preset: screenshots come from the capture library in the ModAVD package, `extras\modavd_extras.dll`, which reads the emulator's shared memory directly instead of going through adb, in a millisecond or two per shot. Taps can go through the same library ("ModAVD Touch") or through MaaTouch. MAA's own description is in [Connection · ModAVD screenshot enhanced mode](https://docs.maa.plus/en-us/manual/connection.html#modavd-screenshot-enhanced-mode).

## Before you start

- Update MAA to v6.23.0 or later. If you are still on an older MAA, see [Older MAA: set it up as MuMu](#mumu).
- Start the instance you want to connect to, or let MAA start it as described in [Let MAA start and stop the instance](#start-stop).

## Settings

In MAA, go to "Settings → Connection":

1. "Connection Preset": "ModAVD". While the instance is running, you can also turn on "Auto detect connection" and let MAA find the running ModAVD instance itself.
2. "ModAVD root": the ModAVD root folder, the one that holds `ModAVD.exe`, for example `D:\ModAVD`; you can also click the browse button. The folder must contain `extras\modavd_extras.dll`, which comes with the ModAVD package.
   - If you leave it empty, MAA takes screenshots only through adb, which is much slower.
3. "Connection address": the instance's adb address, `127.0.0.1:<port>`: click "ADB" at the right end of the configuration line on the manager card to copy it (the list view shows it as text). The default is `20001 + 10 × number`: instance 0 is `127.0.0.1:20001`, instance 1 is `127.0.0.1:20011`; if you changed the port range of the root, use what the manager shows. No instance number is needed.
4. "ADB path": `<ModAVD root>\sdk\platform-tools\adb.exe`.
5. "Touch Mode": "ModAVD Touch (Experimental)" or "MaaTouch (Experimental)". The default Minitouch does not work on ModAVD.
   - With "ModAVD Touch", the capture library sends taps through the emulator console straight to the emulator's virtual touch screen, so nothing has to run inside Android; if the library cannot do it, MAA switches to MaaTouch by itself.

## Let MAA start and stop the instance {#start-stop}

MAA can start the instance before its tasks and shut it down afterwards, using the ModAVD command line `tools\modavd.exe`. The examples below assume ModAVD is in `D:\ModAVD` and use instance 1; put in your own number.

The recommended way is the two scripts in "Settings → Game Settings":

- "Starts with Script": `"D:\ModAVD\tools\modavd.exe" start 1 --window -noWindow`
- "Ends with Script": `"D:\ModAVD\tools\modavd.exe" stop 1 -noWindow`

Notes:

- Keep the double quotes around the program path. Without them MAA takes the arguments as part of the file name.
- `-noWindow` is MAA's own option: it hides the command-line window and is not passed on to `modavd.exe`.
- MAA waits for the script to finish before it goes on. `start` returns only after Android has booted and the after-boot setup is done, so when the boot succeeds the instance is ready by the time MAA connects, and there is no wait time to guess. MAA does not look at the script's result: if the boot fails or times out it still tries to connect; if it then cannot connect, run the same `start` by hand in a command line to see the error. If the instance is already running, `start` does not boot it again; it only redoes the setup that runs on every boot.
- `--window` starts it with a window so you can watch it; without it the instance runs headless, with no window, and screenshots and taps still work. If the instance is already running headless, `start` with `--window` reports an error, which does not stop MAA from connecting.
- `stop` first asks Android for a clean shutdown, the same as "Shut down" in the manager.
- To shut it down when you click "Stop" by hand as well, tick "Enable the above script during manual stop".

You can also use "Settings → Startup":

- "Emulator path": `D:\ModAVD\tools\modavd.exe`.
- "Additional command arguments": `start 1 --window`; drop `--window` if you do not want a window. There is no need for `--launch`: MAA's "Login" task opens the game itself.
- "Delay time (s)": somewhat longer than the boot actually takes, for example 90. MAA starts `modavd.exe` without waiting for it to finish; it just waits this many seconds and then connects, so too short a delay means it cannot connect.
- Then tick "Retry launching the emulator when ADB connection fails" in "Connection": only when MAA cannot connect does it start the emulator with the path and arguments above, wait, and connect again. "Startup Emulator after launched" starts it only once, right after MAA opens; it is a different switch.
- During the boot, the `modavd.exe` command-line window shows the progress and closes by itself when the boot is done.

::: warning Do not let MAA shut the emulator down itself
"Exit Emulator" under "Then" below the task list does not know ModAVD: it finds the emulator process by the port of the connection address and ends it outright, without a sync first, so files Android has just written can be lost. To shut down when the tasks are done, use the "Ends with Script" above.
:::

## Check that it works

- Click "Screenshot test" in "Connection": the screenshot method picked is `ModAvdExtras`, taking a millisecond or two.
- If the root is set but screenshots do not go through the capture library, MAA says "ModAVD screenshot enhancement is not working" and stops the tasks.

## If it does not work

- MAA says `extras\modavd_extras.dll` is not in the selected root: "ModAVD root" must be the folder that holds `ModAVD.exe`, not `tools` or `sdk` inside it.
- MAA says "ModAVD screenshot enhancement is not working": most likely the port in "Connection address" is wrong, or the instance is not running. The address takes the adb port, the one "ADB" in the manager copies, not the console port.
- Screenshots work but taps do nothing: try "Touch Mode" "MaaTouch (Experimental)".
- Arknights on the bilibili server gets closed and restarted by MAA every time, right before it logs in: after START, the bilibili server first shows bilibili's automatic login, then the game logs in by itself. MAA can only wait through this part, and it is the part that needs the most CPU, so when the computer is busy it takes longer than MAA waits. On our 16-core computer, with a PC game running at the same time, this part took 34–46 seconds on a 2-core instance and 27–31 seconds on a 4-core one; MAA waits about 29 seconds.
  - Give an instance that runs the bilibili server at least 4 cores, 6 when the computer is also running other heavy work. Change the instance's cores in the manager.
  - The core count is how many cores the instance may use at the same time, not cores taken away from the computer: when the game is not busy, other programs use them as usual, and Arknights uses only two or three of them while it starts. Giving 6 cores to an instance on a 6-core, 12-thread computer is fine.
  - Do not play PC games while the daily tasks run, and do not let a second emulator run MAA at the same time.

## Older MAA: set it up as MuMu {#mumu}

MAA before v6.23.0 has no "ModAVD" preset. You can use the MuMu-compatible shell that ModAVD ships in `<ModAVD root>\mumu-shim\` instead: MAA loads `shell\sdk\external_renderer_ipc.dll` from the "MuMu Installation Path", so when you set MAA up as MuMu, screenshots also go through ModAVD's shared memory. Taps go through MaaTouch; the shell does not handle input.

In MAA, go to "Settings → Connection" and set, in order:

1. "Connection Preset": "MuMu Emulator".
2. Turn off "Auto detect connection". If it stays on, MAA changes the connection address back to MuMu's.
3. Tick "Enable MuMu's screenshot enhancement mode" and confirm the prompt.
   - Do not tick "Enable MuMu touch enhancement".
4. "MuMu Installation Path": `<ModAVD root>\mumu-shim`, for example `D:\ModAVD\mumu-shim`.
   - MAA rejects the path if `shell\sdk\external_renderer_ipc.dll` is not under it.
   - MAA may have filled in a real MuMu path from the registry when you ticked the option. Replace it with the one above.
5. Tick "MuMu Network Bridge Connection", click "Confirm" in the warning, then fill in "Instance Number" with the instance's console port, which is the connection address port minus 1: for `127.0.0.1:20041`, fill in `20040`.
   - If you leave it off, MAA works out MuMu's instance number from the connection address port. The result is wrong and screenshots fail.
   - The instance's number (0, 1, 2, ...) works too. Hover over the instance name on the manager card to see it.
6. "Touch Mode": "MaaTouch (Experimental)".
7. "Connection address" and "ADB path": as in steps 3 and 4 of [Settings](#settings) above.

Filled in, it looks like this (MAA's connection settings are at the bottom right, in the Chinese interface: ModAVD in `D:\ModAVD`, instance 4; "Screenshot test" picks MumuExtras, 6 ms):

![MAA set up as MuMu, connected to ModAVD instance 4](/images/maa-mumu-shim.webp)

Once connected, `<ModAVD root>\mumu-shim\avdshim.log` has `connect index=<number> port=<port>`, and "Screenshot test" picks MumuExtras. If not:

- `avdshim.log` says `shared memory unavailable`: most likely the "Instance Number" is wrong or the instance is not running. Check the number first.
- MAA says it cannot find `external_renderer_ipc.dll`: check that the file is in `<ModAVD root>\mumu-shim\shell\sdk\`.
- The connection address keeps changing back: make sure "Auto detect connection" is off.
