# Connect ALAS-family scripts to ModAVD

The ALAS family means [ALAS](https://github.com/LmeSzinc/AzurLaneAutoScript) (Azur Lane) and the scripts that grew out of it, such as [AzurPilot](https://github.com/wess09/AzurPilot) (Azur Lane) and [SRC](https://github.com/LmeSzinc/StarRailCopilot) (Honkai: Star Rail). Their settings pages look much the same, but they support ModAVD to different degrees:

| Script | Screenshots | Can the script start and stop the instance |
|---|---|---|
| AzurPilot | Shared memory, about 1 ms each | Yes |
| ALAS, SRC | ADB, 0.2–0.4 s each | No, start it yourself first |

## Before you start {#prepare}

1. Set the instance to 1280×720 landscape: in the instance settings in the manager, set the resolution to 720p and the orientation to landscape. It applies from the next boot. These scripts accept no other resolution; anything else stops them with "Resolution not supported".
2. In the manager, click the **A** mark on the instance card to copy the connection address, for example `127.0.0.1:20001` for instance 0. That is what goes into the serial field below.

## AzurPilot {#azurpilot}

Under "System Settings", in the two "Emulator settings" groups:

1. "Emulator serial": the connection address.
2. "Select screenshot method": "ModAVD (shared memory)", or leave it on "Auto-select fastest".
3. "Select control method": "MaaTouch".
4. "Select emulator type": "ModAVD".
5. "Emulator installation path": the ModAVD root folder, for example `D:\ModAVD`.

If the instance is not running, AzurPilot starts it in the background, without a window. When it has to restart the emulator, it only touches this one instance. To see the picture, open the instance in the manager.

If you used MuMu or LDPlayer before, change the serial, emulator type, installation path and screenshot method together; do not leave old values behind.

## ALAS and SRC {#alas-src}

Start the instance in the manager first, then the script. Open "Alas" in ALAS or "SRC Settings" in SRC, and find "Emulator Settings":

1. "Serial": the connection address, not `auto`. ADB may list the same instance twice, as `127.0.0.1:20001` and as `emulator-20000`; with `auto` the script then stops because it found more than one device.
2. "Screenshot Method": "Auto-select the fastest". The script tries the methods once and keeps the fastest. At 720p we measured about 0.2 s per picture with `ADB_nc` and about 0.4 s with `ADB`.
3. "Control Method": "MaaTouch".
4. Leave "Emulator Type", "Emulator Instance Name" and "Emulator Installation Path" alone; ModAVD is not among the choices.

The other screenshot methods do not work on ModAVD:

- `nemu_ipc` and `ldopengl` are for MuMu and LDPlayer only. The scripts recognise an emulator by its port, and when the port is not one of theirs they switch back to "Auto-select the fastest". Pointing the MuMu path at `mumu-shim` is therefore not enough by itself; if you are willing to change a few lines of source, see [Edit the source to use shared memory](#mumu-shim).
- `DroidCast` and `aScreenCap` do not support Android 17.

To run on a schedule, start and stop the instance from the command line in Windows Task Scheduler or your own script. For instance 1:

```powershell
D:\ModAVD\tools\modavd.exe start 1
D:\ModAVD\tools\modavd.exe stop 1
```

`start` returns once Android has booted and can be connected to; add `--window` to start it with a window. `stop` asks Android for a clean shutdown first, the same as "Shut down" in the manager.

### Edit the source to use shared memory {#mumu-shim}

ModAVD ships a [MuMu-compatible shell](./maa#mumu). With a few lines changed in the ALAS or SRC source, the script can read shared memory through it, and a screenshot takes only a few milliseconds. If you would rather not edit the source, use ADB as described above.

Close the script, then edit two files in its folder with a text editor:

1. `module\device\method\nemu_ipc.py`: in `serial_to_id`, find the line `index, offset = divmod(…)` and add two lines above it, with the same indentation, so that the script recognises ModAVD's ports:

   ```python
           if port >= 20001 and port % 10 == 1:
               return port - 1
           index, offset = divmod(port - 16384 + 16, 32)
   ```

2. In the same file, find the two lines with `nemu_capture_display failed during get_resolution()` and `nemu_capture_display failed during screenshot()`, and change `if ret > 0:` on the line above each of them to `if ret != 0:`. The shell returns a negative number when a capture fails; without this change the script takes the failure for a picture.
3. `module\device\device.py`: in `method_check`, where it checks `nemu_ipc`, change `if not (self.is_emulator and self.is_mumu_family):` as follows, so that the script does not switch the screenshot method back to auto:

   ```python
           if self.config.Emulator_ScreenshotMethod == 'nemu_ipc':
               if not self.is_emulator:
   ```

Then start the script and open "Emulator Settings":

1. "Serial": the connection address. "Control Method": "MaaTouch". Both are the same as above; the shell only takes screenshots and does not handle taps.
2. "Emulator Installation Path": `<ModAVD root>\mumu-shim\shell\MuMuPlayer.exe`, for example `D:\ModAVD\mumu-shim\shell\MuMuPlayer.exe`. There is no such file; enter it anyway, because the script only uses it to work out the folder.
3. Leave "Emulator Type" on auto-detect and "Emulator Instance Name" empty.
4. "Screenshot Method": "nemu_ipc".

Once connected, `<ModAVD root>\mumu-shim\avdshim.log` has `connect index=<console port> port=<console port>`; for instance 0 that is 20000.

Updating the script restores its source. If the screenshot method goes back to auto after an update, make the changes again. You still have to start the instance yourself first.

## If it does not work

- **It cannot connect, and the log says "No emulator with serial … found"**: the instance is not running, or the port in the serial is wrong. Compare it with the address the **A** mark in the manager copies.
- **"Resolution not supported"**: the instance is not 1280×720. Change it as described in [Before you start](#prepare) and boot it again.
- **AzurPilot says it cannot load ModAVDExtras (`无法加载 ModAVDExtras`)**: "Emulator installation path" is not the ModAVD root folder, or the folder has no `extras\modavd_extras.dll`.
