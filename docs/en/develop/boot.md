# Startup and shutdown

This page explains what the manager, the CLI and the MCP do in order when they start and stop an instance. The code is in `internal/emu` of [ModAVDManager](https://github.com/ModAVD/ModAVDManager) (`start.go`, `launch.go`, `afterboot.go`, `stop.go`); the scripts that run in the guest are in `internal/guest/scripts/`.

## Who starts it {#who}

- **Start** on a card in the manager opens a window; **Start hidden** in the instance's settings and in the bar of **Select**, and a start from a phone, are headless. The CLI's `start <i>` and the MCP's `start_instance` are headless by default, with a window only when `--window` is given. Starting does not change how an instance that is already running runs; a headless Android 17 instance can be given a window with **Open window** in the manager (Windows only).
- The emulator is started through an intermediate process and does not hang under the manager's or the CLI's process tree: Ctrl+C on the CLI, an MCP client disconnecting, or the manager exiting does not take the instance down.
- Each instance has several locks (`<root>\avd\.mas_<i>.<kind>.lock`): one each for starting, stopping, creating and the bridge, so one instance does only one of these things at a time.

## Starting {#start}

```mermaid
sequenceDiagram
  autonumber
  participant C as Manager / CLI / MCP
  participant E as emu.Manager
  participant Q as Emulator (qemu)
  participant G as Guest Android
  C->>E: Start (with or without a window)
  E->>E: Take the locks, or take over an instance that is already running
  E->>E: Pre-start checks: ports, components, virtualization, free disk
  E->>E: Start the private adb server, write config.ini (display, frame rate, sound)
  E->>Q: Start emulator.exe through the intermediate process
  opt With a window (Windows)
    E->>E: Show the boot screen, display the progress
  end
  loop Once per second, up to 300 seconds
    E->>G: Check sys.boot_completed
  end
  E->>G: Post-boot setup (the state is "booting")
  E->>G: Wait until /sdcard is writable (up to 60 seconds)
  E->>C: The state becomes "running", the boot screen goes away
  opt When an app to open is given
    E->>G: Open the app, wait for it to come to the foreground (up to 30 seconds)
  end
```

### Pre-start checks {#precheck}

Checked in order:

- The port configuration;
- The underlying images the bridge uses;
- Whether the components are all there;
- Whether another root folder occupies the same ports.

Then the items that block a start:

- Paths must not contain non-ASCII characters;
- The emulator version;
- Hardware virtualization (`emulator -accel-check`, the result is cached for 120 seconds);
- At least 8 GB of free disk.

A Vulkan problem only warns and does not block the start. Host memory is not checked: the page file covers what physical memory lacks; when memory really cannot be allocated, it is recognized from the emulator log and reported as `insufficient_memory`.

### What goes into config.ini and the launch arguments {#launch}

- Before each start, the display (width, height, DPI), the frame rate (`hw.lcd.vsync`, 15 / 30 / 60) and the sound are written into the instance's `config.ini`, and only when the values differ. Memory does not rely on `hw.ramSize`; it is passed with the `-memory` argument every time.
- Main arguments:
  - `-avd mas_<i> -no-snapshot -gpu host -ports <console>,<adb> -grpc <gRPC port>`;
  - Headless adds `-no-window -no-boot-anim`;
  - `-feature` turns off the netsim Wi-Fi, Bluetooth and UWB (the reason: see [Network and per-app proxy](./network#path));
  - After `-qemu`, the virtual disk is write-through, free page reporting for the memory balloon is turned on, and on Windows the guest kernel gets `tsc=nowatchdog`.
- The private adb server's port is told to the emulator with the environment variable `ANDROID_ADB_SERVER_PORT`, not `-P`. Instance `i`'s console port is `20000 + 10 × i` (`portBase` can change this), adb is 1 more, gRPC 2 more. Instance 5's ports would collide with the private adb server (20050), so the numbers 0–9 do not include 5.

### Waiting for Android to finish booting {#wait}

- `sys.boot_completed` is checked once per second, waiting up to 300 seconds.
- On the new Windows engine, the KernelSU module can mount the Vulkan patch before zygote starts. Google's translator uses its original library.
- An initialized Android 14 x86_64 instance on the classic engine can mount library patches during the boot animation if they are missing from the instance's overlay.
- If `WHPX: Failed to create partition, hr=80070005` appears in the emulator log, a game with anti-cheat is occupying virtualization; this is reported as `hypervisor_access_denied`.
- If the user closes the emulator window during a start, the emulator sets an event (`Local\ModAVD.BootClosing.<pid>.<creation time>`); when the manager sees it, it returns "cancelled".

### Post-boot setup {#after-boot}

After Android has finished booting, the instance is first marked "booting", and the manager does these things in the guest in order. The scripts are embedded in the program, pushed to `/data/local/tmp` in the guest and run there; a failed step usually only logs a warning:

1. Turn off the notification sound (once per instance);
2. On Android 14 x86_64 instances running the classic engine, `libfix.sh` checks the Vulkan driver and ARM translator library. It mounts patched copies as needed, skipping patches already present in the instance's overlay.
3. The time zone (set once) and the language;
4. The per-app proxy (first in the list, so the apps on the list meet the rules at their first network connection; see [Network and per-app proxy](./network#app-proxy));
5. Turn off the system's data warning and data limit;
6. Host scheduling: qemu is set to "above normal" priority, and cores are pinned on X3D-class processors;
7. The screenshot shared memory: opened through the console, then SurfaceFlinger is made to repaint once (see [Graphics and screenshots](./graphics));
8. The data disk is grown online (resize2fs), and the free space is recorded;
9. The guest's dirty page writeback is changed to 2 seconds / 1 second (see [Disks and data](./storage#hard-kill));
10. Free page reporting for the memory balloon;
11. The CPU information the ARM translation sees (`cpuinfo-bind.sh`), otherwise Unity games would report the core count as 1;
12. Hide error dialogs, open system settings such as "install unknown apps";
13. The host IME and InstallerX;
14. Network: Wi-Fi always on, the fast path turned on;
15. The log buffer and the logcat collection on the host;
16. The first initialization of a new instance (installing the app-list launcher, etc.; an existing instance is migrated when the manager newly starts the emulator), and after that, checking every time that the stock desktop has been removed;
17. App keep-alive, orientation, automatic trim, the download disk, and special handling for individual games (Arknights resource file watching, Star Rail Vulkan mode).

After all of this is done and `/sdcard` can create new files, the instance counts as "running". If 60 seconds pass from the start of the setup without it finishing, the state is reported as "running" first and the setup finishes in the background; with a window, the boot screen turns into a display layer the mouse passes through, leaving 3 seconds to show which step is not done yet. For an instance not started by ModAVD (started by another program, for example), it counts as "running" as soon as Android has finished booting.

### What keeps running after boot {#after}

- **The boot guard**: a small process detached from the process tree, living and dying with qemu. Every 5 seconds it compares the guest's boot_id; when the guest has restarted itself, the post-boot setup runs again; along the way it also records the memory situation in `logs\modavd-bootwatch.log`.
- **The bridge**: when it needs to be installed or updated, after installing it cold-starts once (no reboot inside the guest; reboot has problems under WHPX), up to three rounds; when starting with a window, the earlier rounds are done headless and only the last one has a window. See [The arm64 execution bridge](../archive/bridge).
- **The boot screen** (Windows only): from when the emulator window appears until "running", blocking the mouse and keyboard. The window is always restored: the boot screen itself, the start flow, the boot guard and any later `modavd` command all check and restore it.

### The start when creating {#create}

When an instance is created, it is started once headless; the post-boot setup, the first initialization and the bridge are all done, and then it is shut down normally. The whole process takes at most 20 minutes, each start at most 10 minutes, and the final shutdown at most 3 minutes.

## Shutting down {#stop}

```mermaid
flowchart TD
  S["Shut down"] --> A{"Private adb usable?"}
  A -->|"Yes"| H["If an app is in the foreground, press HOME and wait 2 seconds for it to save"]
  H --> Y["sync (2 seconds)"]
  Y --> P["svc power shutdown:<br/>let Android shut down normally, wait for qemu to exit by itself"]
  P -->|"Exited within 24 seconds"| OK["Shut down"]
  P -->|"Did not exit"| K["sync once more → console kill → end the process"]
  A -->|"No"| K2["console kill → wait for exit → end the process"]
  K --> OK2["Shut down (writes after the sync may be lost)"]
  K2 --> OK2
```

- A normal shutdown takes at most 28 seconds. `--force` ends the process directly 3 seconds after the sync.
- Console kill and ending the process both skip the Android shutdown: data written after the sync that is still in the guest's page cache is lost. So tests and scripts should use a normal shutdown as far as possible.
- **Closing during a start**:
  - When qemu has just started and Android has not finished booting, console kill directly (no sync; there is no user data to save yet);
  - When the user closes the emulator window during a start, the emulator handles it itself: first `sync` and check `sys.boot_completed`; if Android has not finished booting, init shuts down directly (`setprop sys.powerctl shutdown`) without waiting for the framework, exiting within a few seconds; if it has finished booting, the normal framework shutdown runs as usual ([ModAVD#474](https://github.com/ModAVD/ModAVD/pull/474)).
- An instance being created refuses to shut down by default; `--cancel-create` must be given explicitly; while the bridge is restarting an instance, a shutdown request from elsewhere returns "busy".

## After the manager window is closed {#manager-exit}

- Instances are not affected; the emulator was never in the manager's process tree anyway.
- On Windows the manager stays in the tray; "Quit" in the tray menu waits for running tasks to finish, shows the hidden instance windows and unregisters the boss keys, but does **not close instances**.
- Only "Settings → Update" closes running instances normally, then hands over to the CLI to swap the package.
