# Startup and shutdown

This page explains what the manager, the CLI and the MCP do in order when they start and stop an Android 17 instance. The code is in `internal/emu` of [ModAVDManager](https://github.com/ModAVD/ModAVDManager):

| What | Code |
|---|---|
| The main start flow | `start.go`, `launch.go` |
| The launcher's arguments and environment | `hostlaunch/` |
| The KernelSU modules and the translator | `ksu/` |
| Post-boot setup | `afterboot.go`, `afterboot_next.go`, `guesttune/` |
| The window program | `window/proc.go` |
| Shutdown | `stop.go`, `stop_backend.go`, `shutdown/` |

Android 14 instances use a different flow; see [the archive](../archive/classic-engine#boot).

## Who starts it {#who}

- **Start** on a card in the manager opens a window; **Start hidden** in the instance's settings and in the bar of **Select**, and a start from a phone, are headless. The CLI's `start <i>` and the MCP's `start_instance` are headless by default, with a window only when `--window` is given.
- The engine always runs without a window; the window is a separate program. So a headless instance can be given a window later with **Open window** in the manager.
- The engine is started through an intermediate process and does not hang under the manager's or the CLI's process tree: Ctrl+C on the CLI, an MCP client disconnecting, or the manager exiting does not take the instance down.
- Each instance has several locks (`<root>\avd\.mas_<i>.<kind>.lock`), one each for starting, stopping, creating, compacting the disk and so on, so one instance does only one of these things at a time.

## Starting {#start}

```mermaid
sequenceDiagram
  autonumber
  participant C as Manager / CLI / MCP
  participant E as emu.Manager
  participant Q as Engine (emulator.exe, qemu)
  participant W as Window (fishtank.exe)
  participant G as Guest Android
  C->>E: Start (with or without a window)
  E->>E: Take the locks, or take over an instance that is already running
  E->>E: Pre-start checks, then grow the data disk if needed
  E->>E: Prepare the ramdisk, the private adb server and config.ini
  E->>Q: Start emulator.exe through the intermediate process
  opt With a window
    E->>W: Start fishtank.exe and cover it with the boot screen
  end
  loop Up to 300 seconds
    E->>G: Check sys.boot_completed
  end
  E->>G: Check the KernelSU modules and the translator
  opt A module was just installed or its content changed
    E->>Q: Shut down and cold boot once, again from step 5
  end
  E->>G: Post-boot setup (the state is "Starting")
  E->>C: The state becomes "running", the boot screen goes away
  opt When an app to open is given
    E->>G: Open the app, wait for it to come to the foreground (up to 30 seconds)
  end
```

### Pre-start checks {#precheck}

Checked in order; the instance does not start if one of them fails:

1. The port configuration (`portBase` and the two adb server ports in `mas-avd.json`);
2. Whether the components are all there: the engine, adb and the Android 17 system image;
3. Whether the instance of the same number in another root folder occupies the same ports;
4. No non-ASCII characters in the path of the root folder;
5. The engine's version;
6. Hardware virtualization: `emulator-check.exe accel` in the engine's folder, with the result cached for 120 seconds;
7. At least 8 GB free on the drive that holds the instance;
8. Whether the backing image of the key disk is there and is the right one (see [Disks and data](./storage#layout)).

A Vulkan problem only warns and does not block the start. Host memory is not checked: the page file covers what physical memory lacks; when memory really cannot be allocated, it is recognized from the emulator log and reported as `insufficient_memory`.

### Command line and environment {#launch}

Before the start, the display (width, height, DPI) and the sound are written into the instance's `config.ini`, and only when the values differ. The frame rate is written when the setting is changed; only an unusable value is replaced with 60 here.

Then `sdk\emulator\engine-next\emulator.exe` is started, with roughly these arguments:

```text
-avd mas_<i> -no-snapshot -gpu host
-ports <console>,<adb> -grpc <gRPC> -grpc-use-token
-append "<guest kernel arguments>" -ramdisk <ramdisk with KernelSU>
-no-audio -memory <MB>
-no-boot-anim -no-metrics -no-netsim -no-window -show-kernel -share-vid
-feature <…> -renderer-features <…>
-qemu "<memory balloon and second network card>"
```

| Argument | Why |
|---|---|
| `-gpu` | Taken from `hw.gpu.mode` in `config.ini`; only `host` and `software` are accepted |
| `-append` | The period of the guest's dirty page writeback, `tsc=nowatchdog` (the clock source stays on the TSC), and the `modavd.*` arguments that tell the KernelSU modules what to do on this boot |
| `-no-audio` | Added only when this boot has no sound |
| `-memory` | The memory from the instance's settings, not `hw.ramSize`; below 4096 MB, `-lowram` is added too |
| `-no-netsim` | netsimd is not used; the reason is in [Network and per-app proxy](./network#path) |
| `-show-kernel` | Sends the guest kernel's output to the emulator log. When Android dies before it is up, this is the only trace |
| `-share-vid` | Turns on [the screenshot shared memory](./graphics#shm) |
| `-system` | For instances with an unencrypted `/data` (the default for new instances): points at a copy of the system image in `guest-patches\` in which only the encryption flags of `/data` are removed |

Environment variables that concern the engine:

- `ANDROID_ADB_SERVER_PORT` tells the engine the port of the private adb server;
- `LOCALAPPDATA` and `ANDROID_TMP` point into `<root>\runtime\next\`, so the engines of two root folders do not disturb each other; crash dumps stay there too and are not uploaded;
- the GPU driver's shader cache goes to `<root>\shader-cache`;
- `ANDROID_EMU_VK_HIDE_REBAR=1`, see [Graphics and screenshots](./graphics#render);
- when `next_gpu_check`, `next_cpu_xsave`, `next_cpu_invariant_tsc`, `next_gpu_low_latency` or `next_window_gpu` in `modavd.toml` is `"off"`, it is passed on as the variable that the engine or the window reads, and the first three are also passed when they are `"on"`. Nothing is passed at `"auto"`. The table is in the manager's `internal/instsettings/next_env.go`.

For investigation only, not set by the manager: `ANDROID_EMU_HANG_CRASH=1` makes the emulator quit when the whole computer stalls, as the official one does.

Ports: instance `i`'s console is `20000 + 10 × i` (`portBase` can change this), adb is 1 more, gRPC 2 more. Instance 5's ports would collide with the private adb server (20050), so the numbers 0–9 do not include 5.

### KernelSU modules and the translator {#modules}

The Google Play image has no `su`, and its files are not modified. Everything that needs root goes through the KernelSU in the package:

- **The ramdisk**: the manager adds KernelSU's `ksuinit` and kernel module to the image's `ramdisk.img` and stores the result as `guest-patches\ksu-<hash>.img`, shared by all instances of the root folder.
- **ModAVD's module** `modavd` is installed on each instance's own data disk. Before any app process starts it does the following; each item checks the hash of the original file first and is skipped when it does not match:
  - mounts a `linker64` that also carries the old symbol names, and the Vulkan driver `vulkan.ranchu.so` with a data race fixed;
  - adjusts the CPU information the ARM translation sees to the real number of cores;
  - loads the memory balloon driver and turns on free page reporting;
  - turns the second network card into `wlan0`, see [Network and per-app proxy](./network#path);
  - lets `adb shell` write to the main display's touch device (minitouch needs this);
  - changes the matching system properties when a device model or CPU and GPU names are chosen in the settings.
- Once Android has booted, the module also starts the background app cleanup (off by default; it runs only when **Keep apps running** is turned off) and [the per-app proxy](./network#app-proxy) (only when it is turned on in the settings).
- **The Digitalis translator** is a second module, `modavd_digitalis`. The manager names the component it wants in a kernel argument; the module checks the files and switches to it for this boot only. Without the argument it does nothing. When files are missing, the mount fails, or the last boot with it never finished, the instance falls back to Google's translator in the image, and the reason is recorded in `modavd-translator.json` in the instance's folder.
- **One extra boot**: when a module is installed for the first time, or the settings for the per-app proxy, the background cleanup or the device model change, it takes one cold boot for them to take effect; the manager does this by itself. A new version of Digitalis is only put in place first and is used from the next cold boot.

Each item can be turned off in the `[guest]` section of the instance's `modavd.toml`; see [Advanced settings](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/advanced.md) of the manager.

### Waiting for Android to finish booting {#wait}

- `sys.boot_completed` is checked every 5 seconds until the private adb sees the device, and once per second after that, for up to 300 seconds.
- When adb answers `unauthorized` and this start launched the emulator, the manager first presses Allow in "Allow USB debugging?" through the emulator console, at most twice. If the answer is still `unauthorized` after 10 seconds in a row, the private adb server is restarted once, unless another instance is online on the same server. If that does not help, the start fails, the instance keeps running, and the user is told to press Allow in the window.
- If `WHPX: Failed to setup partition, hr=80070005` (or `create partition`) appears in the emulator log, a game with anti-cheat is occupying virtualization; this is reported as `hypervisor_access_denied`.
- If the user closes the window during a start, the window program shuts Android down and exits, and the manager returns "cancelled". If the window program cannot start or crashes, there is only a warning and the instance goes on headless.

### Post-boot setup {#after-boot}

After Android has finished booting, the instance is first marked "Starting", and the manager does these things in order:

1. Check the KernelSU modules, the app root setting and the translator (see [above](#modules)), with one cold boot if needed;
2. Network: save the open network of `wlan0`, which Android then joins by itself; turn off the data warning and data limit of mobile data;
3. Host scheduling: set qemu to "above normal" priority, pin cores on X3D-class processors, and keep Windows from throttling it;
4. The first initialization (once): turn Bluetooth off, disable a set of preinstalled apps, install the app list launcher, record the renderer, set the orientation, the time zone and the language;
5. Hide error dialogs, make the adb authorization permanent, allow "install unknown apps";
6. The host IME;
7. Above 60 Hz, make Android render at the chosen refresh rate (see [Graphics and screenshots](./graphics#fps));
8. Switch to another connectivity check address when Android's own cannot be reached;
9. Grow the data disk online and record the free space;
10. App launch prefetch, automatic trim, the download disk, and the watch on *Arknights* resource files;
11. The logcat collection and the frame rate record on the host;
12. When the per-app proxy or the background cleanup is on, confirm that it is running.

On an instance that has been initialized, step 4 only checks the launcher, the renderer and the orientation, and finishes what was left over last time.

A failed step usually only logs a warning. If the KernelSU module cannot be installed, or a per-app proxy that is turned on does not come up, the start reports an error.

If 60 seconds pass from the start of the setup without it finishing, the state is reported as "running" first and the setup finishes in the background; with a window, the boot screen turns into a display layer the mouse passes through, leaving 3 seconds to show which step is not done yet. An instance not started by ModAVD counts as "running" as soon as Android has finished booting.

### What keeps running after boot {#after}

- **The boot guard**: a small process detached from the process tree, living and dying with qemu. It gives back windows the boot screen left covered, tidies memory on a schedule when that is turned on, and records the memory and CPU use of the emulator and the computer in `logs\modavd-bootwatch.log`: one line a minute for the first 30 minutes, then one every 10 minutes or when it changes noticeably.
- **The logcat collector**: stores the guest's log in `logs\` and writes one line of frame rate per minute to `logs\mas_<i>-fps.log`.
- **The boot screen**: from when the window appears until "running", blocking the mouse and keyboard. The boot screen itself, the start flow, the boot guard and any later `modavd` command all check the window and give it back.

When the guest restarts by itself, the KernelSU modules work as usual; the part of the setup the manager does is only redone when `modavd start <i>` is run again.

### The start when creating {#create}

A new instance is started once headless: the KernelSU module and the translator are installed first, the instance cold boots once, the first initialization runs, and it is shut down normally. The whole process takes at most 20 minutes, each start at most 10 minutes, and the final shutdown at most 3 minutes.

## Shutting down {#stop}

```mermaid
flowchart TD
  S["Shut down"] --> A{"Private adb usable?"}
  A -->|"Yes"| H["If an app is in the foreground, press HOME and wait 2 seconds for it to save"]
  H --> Y["Unmount the download disk, sync"]
  Y --> P["svc power shutdown:<br/>let Android shut down normally, wait for qemu to exit by itself"]
  P -->|"Exited within 24 seconds"| OK["Shut down"]
  P -->|"Did not exit"| K["sync once more → console kill → end the process"]
  A -->|"No"| K2["console kill → wait for exit → end the process"]
  K --> OK2["Shut down (writes after the sync may be lost)"]
  K2 --> OK2
```

- A normal shutdown takes at most 28 seconds. `--force` ends the process directly after a sync of at most 3 seconds.
- Console kill and ending the process both skip the Android shutdown: data written after the sync that is still in the guest's page cache is lost. So tests and scripts should use a normal shutdown as far as possible.
- Once the engine has exited, the window program exits by itself; if it is still there after 10 seconds, it is ended by its recorded PID.
- **Closing the window is a safe shutdown**: the window disappears at once, and the window program syncs the guest and then runs Android's normal shutdown. If Android has not finished booting, init shuts down directly without waiting for the framework.
- **When Windows logs off, restarts or shuts down**: the window program handles instances with a window and the engine's launcher handles those without; both sync first and then shut Android down.
- **Stopping during a start**: when qemu has just started and Android has not finished booting, the console kill is sent directly; there is no user data to save yet.
- An instance being created refuses to shut down by default; `--cancel-create` must be given explicitly.

## After the manager window is closed {#manager-exit}

- Instances are not affected; the engine was never in the manager's process tree anyway.
- On Windows the manager stays in the tray; "Exit" in the tray menu waits for running tasks to finish, shows the hidden instance windows and unregisters the boss keys, but does **not close instances**.
- Only "Settings → Update" closes running instances normally, then hands over to the CLI to swap the package.
