# Test results

Before a ModAVD release with a rebuilt engine or window program, a regression run is done on a test machine: upgrade, start and shut down, the suites, game smoke tests, frame rate and resource use. After 0.60.0, releases that rebuild neither no longer get one: their engine and window program are the ones that were tested last time. This page records the results of each new-engine release, newest first, with performance data in the foreground. Results up to 0.53.0 are in [the archive](../archive/test-results).

## How we test {#how}

- On the maintainer's machine, real tasks are run with each game's automation scripts (MAA, M9A, SRC, MaaEnd, MaaYYs), not by leaving the game unattended on the title screen;
- Games run on Android 17 instances with the default Digitalis translator, the same as users' instances;
- The items are picked by what changed in this version: a rebuilt engine runs the full set, and a rebuilt window program alone runs just the relevant items;
- The frame rate is compared with the baseline of the previous release, with a tolerance for each game. When more than 2 other emulators run on the same machine, it is only recorded and not judged;
- It needs a logged-in test account, 32 GB or more of RAM, and few other emulators open on the same machine.

A game that has an automation script and tasks that do not consume resources can be added to the regression tests once it has been made to work; see [Making a new game work](./adapt-game#after).

## How to read this page

- **Test machine**: a desktop PC with an AMD Ryzen 9 7950X3D (16 cores, 32 threads), an NVIDIA GeForce RTX 4070 SUPER, 63 GB of memory and Windows 11 25H2. The full regression always runs on this machine, and a section says so when a release was tested on another PC; the configuration was not recorded release by release for the earliest releases. Other programs were also running on it; each section states the load that was known at the time.
- **Instance configuration**: from 2026-11-29 the permanent test instances are 720p, 60 Hz, with the in-game frame-rate limit set to 60; instance A has 6 cores and 6 GB of memory, instance B has 4 cores and 4 GB. Earlier releases differ (1080p, 45 Hz, a 30 fps limit and so on); each section says so at the top.
- **Criterion**: two runs under the same conditions that differ by 5% or less count as the same.
- **Numbers from different conditions are not compared directly**: resolution, refresh rate, in-game limit, graphics quality, one instance or several running at once, and the task that was run. If any of these differs, no conclusion is drawn between the numbers.
- **Metrics**: frame rate is the game's frame rate sampled every 30 seconds; P10 is the 10th percentile of those samples; 1% low is the 1% low inside each sample, then the median of those. Under "resource use", qemu cores is the CPU use of the emulator process expressed in cores, and private commit is the memory it holds.
- **Not kept**: for the early releases only part of the data survived. What cannot be found is marked "not kept", and nothing is estimated.

## What data each release has

| Release | Date | Frame rate | Resource use | Notes |
|---|---|---|---|---|
| 0.64.4 | 2027-01-02 | None | None | No regression on a device; the standard package only changes the Digitalis translator, with the new engine and window program of 0.64.0. The crash fixed here was checked on its own: the Xiaomi edition of Plants vs. Zombies 2 4.3.42 starts and reaches its login page; nothing past the login was tested |
| 0.64.3 | 2027-01-02 | None | None | No full regression; only the manager changed, with the new engine and window program of 0.64.0. The portrait change was tested on a PC with AMD integrated graphics: an older 1080p portrait instance is upright after the update and keeps its files; screenshots and taps through MaaFramework 6.0.0 are right in landscape and portrait; "Rotate screen" in the window menu works; updating from 0.64.2 works. No real portrait game was tested |
| 0.64.2 | 2027-01-01 | None | None | No regression run; only the Digitalis translator changed in the standard package, with the new engine and window program of 0.64.0 |
| 0.64.1 | 2027-01-01 | None | None | No regression run; only the manager, the capture library and the input method changed, with the new engine and window program of 0.64.0 |
| 0.64.0 | 2026-12-31 | Home screen only | None | Functions tested on a PC with AMD integrated graphics, with the window and textures also tested on an NVIDIA PC; no full regression. New engine and window program rebuilt, more ASTC textures stored as BC7, wheel bindings, directional skills, looping macros and operation recordings in the window, new manager and Digitalis translator. Comes with a Linux x64 package, which was not tested here |
| 0.63.1 | 2026-12-30 | None | None | No regression run; only the manager changed, with the new engine and window program of 0.63.0 |
| 0.63.0 | 2026-12-30 | Yes | Yes | Arknights dailies only; new engine and window program rebuilt, textures stored as BC7 by default, touch screens work in the window, new manager |
| 0.62.0 | 2026-12-29 | Home screen only | None | Functions tested on another PC with AMD integrated graphics, no full regression; new engine and window program rebuilt, frame generation and super resolution added as test features, new manager |
| 0.61.2 | 2026-12-28 | None | None | No regression run, only a quick try on another PC; only the manager changed in the standard package, with the new engine and window program of 0.61.1 |
| 0.61.1 | 2026-12-27 | None | None | No regression run; only the manager changed in the standard package, with the new engine of 0.61.0 and the window program of 0.60.0 |
| 0.61.0 | 2026-12-27 | Yes | Yes | Arknights dailies only; new engine rebuilt, window program reused from 0.60.0, new manager; the first with a Linux x64 package, which was not tested here |
| 0.60.1 | 2026-12-27 | None | None | No regression run; only the manager and the Digitalis translator changed, with the new engine and window program of 0.60.0 |
| 0.60.0 | 2026-12-26 | Yes | Yes | Arknights dailies only; new engine and window program rebuilt, with the window picture now shown directly by the graphics card; new manager |
| 0.59.1 | 2026-12-26 | Yes | Yes | Arknights dailies only; new manager, capture library and Digitalis translator, with the new engine and window program of 0.59.0; first split into standard and `-full` packages |
| 0.59.0 | 2026-12-25 | Yes | Yes | Arknights dailies only; new engine and window program rebuilt, new manager and Digitalis translator |
| 0.58.1 | 2026-12-25 | None | None | Only the manager and the Digitalis translator changed; the new engine and window program are those of 0.58.0, so only updating, booting and entering a game were tested |
| 0.58.0 | 2026-12-24 | Yes | Yes | Arknights dailies only; new engine and window program rebuilt, manager with a new interface |
| 0.57.0 | 2026-12-23 | Yes | Yes | Arknights dailies only, the first with Digitalis as the default translator; new engine rebuilt, window program reused from 0.56.0 |
| 0.56.1 | 2026-12-22 | No | No | Classic engine removed from the package; new engine, window and manager reused from 0.56.0; only updates and boots tested |
| 0.56.0 | 2026-12-22 | Yes | Yes | Arknights dailies only; window program rebuilt, new engine reused from 0.55.0 |

## 0.64.0 (2026-12-31) {#v0-64-0}

**Conditions**: the released 0.64.0 Windows x64 packages (ZIP SHA-256 prefix `e05fe4cd` for the standard package, `3d214d7f` for the `-full` package). This release rebuilt the new engine and the window program and has manager 1.13.0 and Digitalis 1.2.6. The ZIPs tested are the ones that were released.

No daily tasks were run for this release. Functions were tested on two PCs, with Android 17 Google Play instances on both:

- **AMD PC**: AMD Ryzen AI MAX+ 395 (integrated Radeon 8060S), 128 GB of memory, Windows 11 (26300). The instance ran at 1080p, 60 Hz with 6 cores / 6 GB. Unless noted otherwise, results are from this PC;
- **NVIDIA PC**: RTX 4070 SUPER, driver 610.88, a 2560×1440 screen at 100% scaling. The instance ran at 720p with 6 cores / 6 GB. The window was tested with the released package. Textures, creating, starting and stopping were tested with the candidate package before it, which has the same new engine, manager and Digitalis.

### Functional regression (0.64.0)

- **Passed**:
  - **Upgrade**: updating with the updater built into 0.63.1 downloaded 75 MB of the 322 MB package. All 399 files match the new package, and the instance data and the existing key mapping profiles are kept;
  - **Starting**: three starts in a row without a window after the update took 18.4, 12.1 and 12.0 seconds. The first one still used the old Digitalis; from the second one on it is 1.2.6;
  - **Creating an instance**: 46 seconds, against 61 seconds with 0.63.1 on the same PC, one run each; 37.7 seconds on the NVIDIA PC;
  - **Key mapping**: the wheel, a directional skill, F6, the middle mouse button, a hold-to-repeat macro and direct clicks arrive the right number of times in the right places;
  - **Operation recordings**: opening the menu, maximizing, and entering and leaving full screen do not interrupt a recording, and saving and playback work. On the NVIDIA PC, minimizing, switching to another program and rotating the screen end the recording with a notice, and the part already recorded can be saved;
  - **Looping macros**: clicking Home in the title bar stops the macro. On the NVIDIA PC, Back, quick settings, a right click on the picture, and switching or closing the current tab stop it too;
  - **Copying and reclaiming space**: a copy made right after shutdown has the same data as the original, and the data is unchanged after reclaiming space and starting again;
  - **Game**: Arknights starts cold to its home screen without a crash and runs at 60 fps there;
  - **`-full` package**: both community interfaces open.
- **Not tested**: Intel graphics cards; a physical wheel; recording while touching with fingers; frame generation; daily tasks and battles; screens with scaling other than 100%; the Update button on the manager page; the Linux x64 package.

### Less VRAM for textures (0.64.0)

From 0.64.0, ASTC textures with smaller blocks, such as 5x5, are stored as BC7 too. Measured with a purpose-made texture program, using only 4096×4096 textures with 5x5 blocks:

| Graphics card | Textures | Extra VRAM, not compressed | Extra VRAM, 0.64.0 default |
|---|---:|---:|---:|
| Radeon 8060S (AMD PC) | 24 | 2309 MB (engine of 0.63.0) | 686 MB |
| RTX 4070 SUPER (NVIDIA PC) | 48 | 3697 MB (0.64.0 with compression off) | 1403 MB |

- **Picture quality**: compared with decoding on the CPU on the AMD PC, 5x5 photos reach a PSNR of 56 dB. An interface picture full of small text reaches 42 dB, with about 0.2% of the color values off by more than 16. On the NVIDIA PC, photos reach 50–56 dB and interface pictures 44–46 dB, with no color cast.
- **Cost**: when a game changes a small part of a large texture every frame, the whole texture is converted again, which takes about 40 milliseconds each time instead of 13. If such a game gets slower, turn this off with `next_texture_compression = "off"`.

## 0.63.1 (2026-12-30)

This release had no regression run (Windows x64 ZIP SHA-256 prefix `edde797c` for the standard package, `d2198280` for the `-full` package). The standard package only moved to manager 1.12.0; the new engine and window program are the files released with 0.63.0, so see [0.63.0](#v0-63-0) for frame rate and resource use.

## 0.63.0 (2026-12-30) {#v0-63-0}

**Conditions**: the released 0.63.0 Windows x64 packages (ZIP SHA-256 prefix `2d2557bf` for the standard package, `81bef90e` for the `-full` package). This release rebuilt the new engine and the window program and has manager 1.11.0. The ZIPs tested are the ones that were released. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. In the game, graphics quality was low and the frame-rate limit 30, which is why sanity farming runs at about 30 fps.

**Load**: one other emulator was running all the time, and total CPU use was about 12% during the dailies. No other emulator was running for 0.61.0, so the resource use of the two releases cannot be compared directly. 0.62.0 had no full regression on this test machine, so frame rates are compared with 0.61.0.

Some items were also tested on a PC with AMD graphics (integrated Radeon 8060S, Windows 11 26300, an instance with 6 cores / 6 GB), called "the AMD PC" below.

### Frame rate and resource use by phase (0.63.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with five or fewer samples are illustrative only.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 29 | 61.7 / 30.3 / 58.8 | 0.76 / 1.32 | 5.4 / 5.6 | 807 / 929 |
| Dailies · startup | 1 | 47.7 / 47.7 / 8.5 | 1.06 / 1.06 | 4.9 / 4.9 | 1267 / 1267 |
| Dailies · sanity farming | 5 | 30.3 / 29.7 / 20.0 | 0.70 / 0.79 | 5.2 / 5.2 | 1112 / 1138 |
| Dailies · base | 18 | 61.9 / 61.4 / 58.8 | 0.72 / 0.84 | 5.5 / 5.6 | 846 / 923 |

- **Frame rate**: the medians of the full run, sanity farming and the base phase are close to 0.61.0.
- **Starting the game**: 47, 47, 41 and 47 seconds from the start of the task to the home screen, and 47 seconds with the window open, against 46, 40, 46 and 48 seconds, and 49 seconds, for 0.61.0.
- **Home screen**: over 60 seconds, both runs drew 3600 frames, with longest frame intervals of 23 and 21 ms.
- **Resource use**: the emulator process took 0.78 and 0.91 cores on the home screen, and 0.10 cores when idle after startup. With one other emulator running as well, 0.60.0 took 0.63–0.86 cores on the home screen. 0.91 is slightly higher, but the conditions were not exactly the same, so this does not show that it got worse.

### Less VRAM for textures (0.63.0)

Our own texture program, with 2048×2048 ASTC textures only, half 6x6 and half 8x8. This release stores them as BC7 by default:

| Graphics | Textures | Added VRAM, off | Added VRAM, on |
|---|---:|---:|---:|
| RTX 4070 SUPER | 333 | 5909 MB | 1904, 1912 MB |
| Radeon 8060S (the AMD PC) | 120 | 2152 MB | 702–710 MB |

- Loading takes a little longer: 0.4 s instead of 0.25 s on the RTX 4070 SUPER, and 2.4 s instead of about 1.5 s on the AMD PC.
- Quality: on the RTX 4070 SUPER, tested with blocks of plain color, the picture differs by at most 2 out of 255. On the AMD PC, tested with real images, photos show almost no difference; in an interface image full of small text, about 0.1% of the color values differ by more than 16, with nothing obvious to see when enlarged.

### DLSS frame generation (0.63.0)

A test feature, off by default. RTX 4070 SUPER, Arknights home screen, ×2:

| Setting | Android fps | Window fps | CPU of the window program | Memory of the window program |
|---|---|---|---|---|
| Off | 62 | — | 0.04 cores | 155 MB |
| DLSS ×2, two runs | 62 | 120 | 0.53, 0.57 cores | 888, 891 MB |

No frames were dropped. It keeps working after the window is minimized and restored or resized, and everything goes back to normal once it is turned off.

### Functional regression (0.63.0)

- **Passed**:
  - updating from 0.62.0: the files match the new package, the instance settings, the game login and the community interfaces are kept, and custom CPU and GPU names set earlier stay the same. The update used the built-in updater with only the download address pointed at the local machine. It passed on the AMD PC too;
  - shutting down while adb does not work: with adb stopped in Android, the authorization refused, or the device not registered, 7 shutdowns by command or by clicking × all finished normally in 5.9–11.4 seconds and kept the data;
  - 12 cold boots, with Android up in 6.9–7.8 seconds; shutting down during startup and running two instances at once work;
  - resizing the window, minimizing and restoring it, full screen, and closing and reopening it: the picture matches screenshots taken in Android;
  - touch, injected through a system interface: taps, swipes and two fingers arrive; "Swipe to cursor" ends where the pointer is;
  - dragging, two fingers, typing Chinese and English, Backspace and Enter work in the enlarged preview. They work on the phone page too, tested with a manager built from the same source that accepts connections from the same computer;
  - new instances have sound on by default, except when started in the background; existing instances are unchanged;
  - both community interfaces and the main manager in the `-full` package open;
  - the 1 GiB data check, growing the data disk from 16 GB to 32 GB, downloading components, and all 10 tasks of the Arknights dailies.
- **Problems found**: the two community interfaces in the `-full` package cannot be opened one after the other. While one is open or still in the tray, the other does not open. Quit the first one from the tray, then open the other.
- **Not tested**: touching with real fingers; a real phone connected to the released package; really signing out of or shutting down Windows; the Update button on the manager page; Intel graphics cards; DLSS in battles and long play sessions; other games.

## 0.62.0 (2026-12-29) {#v0-62-0}

**Conditions**: the released 0.62.0 Windows x64 packages (ZIP SHA-256 prefix `d2f8b21e` for the standard package, `26543145` for the `-full` package). This release rebuilt the new engine and the window program and has manager 1.10.0. The ZIPs tested are the ones that were released.

The full regression was not run on the usual test machine. This release was tested on another PC: AMD Ryzen AI MAX+ 395 (integrated Radeon 8060S), 128 GB of memory, Windows 11 (26300). The instance was Android 17 Google Play at 1080p and 60 Hz with 6 cores / 6 GB. The frame rate was only read on the Arknights home screen and cannot be compared with the releases below.

### Functions (0.62.0)

- **Upgrade**: 0.61.2 updated to 0.62.0 with its own update code, with only the addresses for the version check and the download replaced by local ones. All 398 files match the manifest, and the instance kept its settings and data;
- **Creating, starting and stopping**: creating took 57 s; five headless cold boots in a row took 11.0–11.6 s and normal shutdowns 2.5–2.7 s; two instances at once and deleting work;
- **Window**: the picture, minimizing and restoring, resizing, closing and reopening, and key mapping work;
- **Game**: Arknights works from login to the home screen, at 62 fps there;
- **`-full` package**: both community interfaces and the official manager open.

### Frame generation and super resolution (0.62.0)

These are test features and off by default. Each was read once on the Arknights home screen, on the AMD integrated graphics above:

| Setting | Android fps | Window fps | Notes |
|---|---|---|---|
| Super resolution 1440p (FSR 1) | 60 | 60 | the window program's memory rose from 206 MB to 388 MB |
| FSR ×2 | 60 | 120 | no dropped frames |
| FSR ×2 + super resolution 1440p | 60 | 120 | no dropped frames |
| XeSS ×2 | 60 | about 89 | each frame takes about 15.5 ms to compute, and some original frames are dropped |

**Not tested**: NVIDIA and Intel graphics cards, DLSS, battles and long play sessions, screen recording, and clicking **Update** in the manager.

## 0.61.2 (2026-12-28) {#v0-61-2}

This release had no regression run (Windows x64 ZIP SHA-256 prefix `9e373e08` for the standard package, `dc0b9710` for the `-full` package). The standard package only moved to manager 1.9.0; the new engine and window program are the files released with 0.61.1, so see [0.61.0](#v0-61-0) for frame rate and resource use.

It was tried quickly around the release on another PC: AMD Ryzen AI MAX+ 395 with its integrated Radeon 8060S, 128 GB of memory, Windows 11 (26300). The instances ran Android 17 Google Play at 1080p, 60 Hz. The update used the released standard package; everything else used programs built on that PC from the same manager source.

- **Passed**:
  - Updating from 0.61.1 on the command line downloaded 35.6 MB, and 396 files matched the new package. After it the instance started once without and once with a window, online both times. The first start used Google's translator and the second switched to Digitalis by itself;
  - The PC's DNS servers: nothing changes when they work; the first one is skipped when it does not answer, and a public one is used when none answers. Names resolved in Android in every case. The silent servers were made up by a test program, without changing the PC's network settings;
  - Creating an instance in another folder. Deleting it while the folder was in use showed "Deletion incomplete"; once the folder was free, deleting it again succeeded and its number was available again;
  - The private adb server exits by itself after the last instance shuts down;
  - Arknights started in a window and reached its title screen without a crash.
- **Not tested**: logging in to a game, battles and other games; clicking "Update" on the manager page; the community interfaces in the `-full` package; the Linux x64 package.

## 0.61.1 (2026-12-27)

This release had no regression run (Windows x64 ZIP SHA-256 prefix `d0450603` for the standard package, `78b3de0f` for the `-full` package). The standard package only moved to manager 1.8.1; the new engine is the one released with 0.61.0 and the window program the one from 0.60.0, so see [0.61.0](#v0-61-0) for frame rate and resource use.

## 0.61.0 (2026-12-27) {#v0-61-0}

**Conditions**: the released 0.61.0 Windows x64 packages (ZIP SHA-256 prefix `ec97f530` for the standard package, `c43fd602` for the `-full` package). This release rebuilt the new engine and moved to manager 1.7.1; the window program is the one released with 0.60.0, with no file changed. The tests ran on the very ZIP files that were released. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. In the game, graphics quality was low and the frame-rate limit 30, which is why sanity farming runs at about 30 fps.

**Load**: total CPU use was about 7% during the dailies and 10–12% while startup was timed, with no other emulator running.

### Frame rate and resource use by phase (0.61.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with five or fewer samples are illustrative only.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 31 | 61.7 / 30.5 / 58.8 | 0.57 / 1.13 | 5.4 / 5.7 | 777 / 979 |
| Dailies · startup | 1 | 44.9 / 44.9 / 7.5 | 1.11 / 1.11 | 4.9 / 4.9 | 1320 / 1320 |
| Dailies · sanity farming | 8 | 30.5 / 28.1 / 24.7 | 0.58 / 0.65 | 5.2 / 5.3 | 1145 / 1179 |
| Dailies · base | 16 | 62.0 / 61.7 / 58.8 | 0.57 / 0.68 | 5.5 / 5.7 | 893 / 953 |

- **Frame rate**: the medians of the full run, sanity farming and the base phase are close to 0.60.0. The P10 of sanity farming is 28.1 against 30.3 in 0.60.0, from only 8 and 11 samples.
- **Starting the game**: 46, 40, 46 and 48 seconds from the start of the task to the home screen, and 49 seconds with the window open, against 48, 39, 48 and 46 seconds, and 50 and 47 seconds, for 0.60.0.
- **Home screen**: over 60 seconds, the two runs drew 3599 and 3600 frames, with longest frame intervals of 34 and 20 ms.
- **Resource use**: on the home screen the emulator process took 0.55 and 0.52 cores (0.52–0.70 in 0.60.0), and 0.07–0.11 cores when idle after startup (0.08–0.10 in 0.60.0).
- **Memory freed while paused**: a paused instance held 52–67 MB less when newly created, but only 2–3 MB less on the Arknights home screen, and went back to the earlier figure once resumed. The manager has no pause button; the instance was paused from the emulator console.

### Functional regression (0.61.0)

- **Passed**:
  - updating from 0.60.1: 396 files match the new package, and the instance configuration, the game login and the community interfaces are kept. The update used the built-in updater with only the download address pointed at the local machine;
  - in the `-full` package, both community interfaces and the main manager start with a normal home page;
  - screen recording: videos at five sizes (reduced, original, with bars above and below, with bars at the sides, and reduced with another aspect ratio) all play in full, and rotating while recording works. When the size is reduced and the aspect ratio differs from the screen, the picture is stretched instead of getting black bars, as before;
  - pausing and resuming 5 times, for up to 3 minutes: the picture, sound and adb work afterwards; after 3 more pauses, taps work too;
  - taking 64 and 256 MB of memory back from Android and returning it, after which 1 GiB of data reads back as written;
  - shutting down during startup, starting two instances one after the other, and arranging two windows; the picture in the window matches screenshots taken in Android;
  - restarting Android twice and shutting down and starting several times left the data disk clean;
  - Android cannot connect to the host's adb, emulator console, instance adb or manager ports; ordinary services on the host and the internet are reachable;
  - the 1 GiB data check, growing the data disk from 16 GB to 32 GB, downloading components, and all 10 tasks of the Arknights dailies.
- **Problems found**:
  - adb on the host sometimes gives no answer for about 21 seconds: 1 of 50 starts waited about 20 seconds longer, and 1 of 8 new instances reported that the first-time setup was not finished; deleting and creating it again worked. 0.60.0 has the same wait; see [ModAVD#983](https://github.com/ModAVD/ModAVD/issues/983);
  - shutting down an instance that was paused from the emulator console, without resuming it first, takes about 26 seconds; the next start works normally.
- **Not tested**: the Linux x64 package (it only passed the automatic checks made for a release); the Update button on the manager page; recording through the gRPC interface; the window in a Remote Desktop session; AMD and Intel graphics cards, Android 14 instances, and other games.

## 0.60.1 (2026-12-27)

This release had no regression run (Windows x64 ZIP SHA-256 prefix `a6ec7249` for the standard package, `f27b11a3` for the `-full` package). It only moved to manager 1.7.0 and Digitalis 1.2.5; the new engine and window program are the files released with 0.60.0, so see [0.60.0](#v0-60-0) for frame rate and resource use.

Digitalis 1.2.5 was compared with 1.2.4 on its own before it was released. On a 0.60.0 new-engine instance (720p, 60 Hz, 4 cores and 4 GB of memory), each version cold-started Arknights 5 times, and CPU use was measured on the home screen. The game ran at low quality with a 30 fps limit.

| Metric (median of 5 rounds) | 1.2.4 | 1.2.5 |
|---|---|---|
| From the start of the task to the home screen | 49.0 s | 49.4 s |
| Game process CPU, without the kernel part of the graphics thread (of one core) | 32.4% | 32.6% |
| QEMU cores | 0.78 | 0.73 |

- **Result**: the two versions are equally fast, with no crashes and no dropped frames. The QEMU difference is within the spread between rounds and does not count as an improvement.
- **Not tested**: battles, returning from the background, other games and higher graphics quality; manager 1.7.0 was not tested again on a device as part of the package.

## 0.60.0 (2026-12-26) {#v0-60-0}

**Conditions**: the released 0.60.0 Windows x64 packages (ZIP SHA-256 prefix `c515afad` for the standard package, `1084d008` for the `-full` package). This release rebuilt the new engine and the window program and moved to manager 1.6.1; the Android picture in the window is now shown directly by the graphics card. The tests ran on the very ZIP files that were released. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. The in-game graphics quality and frame-rate limit were not checked this time and had not been changed; in the 0.59.1 run they were low quality and 30 fps.

**Load**: total CPU use was about 5% during the dailies and 8–15% while startup was timed, with no other emulator running. The test machine got a new disk between the two releases, so startup times cannot be compared directly with earlier ones.

### Frame rate and resource use by phase (0.60.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with five or fewer samples are illustrative only.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 35 | 61.0 / 30.4 / 52.6 | 0.59 / 1.07 | 5.4 / 5.7 | 804 / 1039 |
| Dailies · startup | 1 | 45.2 / 45.2 / 8.5 | 1.07 / 1.07 | 4.9 / 4.9 | 1328 / 1328 |
| Dailies · sanity farming | 11 | 30.4 / 30.3 / 27.8 | 0.57 / 0.72 | 5.2 / 5.3 | 1176 / 1195 |
| Dailies · base | 17 | 61.8 / 61.0 / 55.6 | 0.59 / 0.75 | 5.5 / 5.7 | 899 / 1005 |

- **The window program uses much less CPU**: on the Arknights home screen it took 1.0% of one core at original size, 1.8% maximized and 2.0% in 2560×1440 full screen. On the same day and under the same conditions, the 0.59.1 window program took 3.4%, 27% and 31%. Setting `MODAVD_WINDOW_GPU=0` returns to the old way of drawing, at about the 0.59.1 level.
- **Starting the game**: 48, 39, 48 and 46 seconds from the start of the task to the home screen, and 50 and 47 seconds with the window open, against 50 and 42 seconds, and 47 seconds, for 0.59.1.
- **Frame rate**: the medians of the full run and the base phase are close to 0.59.1.
- **Home screen**: over 60 seconds, three of the four runs drew all 3600 frames, with a longest frame interval of 19–20 ms. The first drew 3587 frames, with two long intervals (127 and 174 ms); the cause was not found, and it did not happen again.
- **Resource use**: on the home screen the emulator process took 0.52–0.70 cores (0.72 and 0.67 in 0.59.1), and 0.08–0.10 cores when idle after startup (0.11–0.13 in 0.59.1).
- **Returning memory**: after Android used 1.5 GB and released it, the memory of the emulator process first fell by only 0.15–0.3 GB. Once Android dropped its caches and compacted memory, it fell from 4.4 GB to 2.8 GB. Released memory goes back to Windows only in whole 2 MB blocks, so it does not all come back at once.

### Functional regression (0.60.0)

- **Passed**:
  - updating from 0.59.1: 396 files match the new package, and the instance configuration, the game login and the community interfaces are kept. The update used the built-in updater with only the download address pointed at the local machine;
  - in the `-full` package, both community interfaces and the main manager start with a normal home page;
  - the picture in the window matches screenshots taken in Android at original size, enlarged and reduced, maximized, in full screen, after rotation, after minimizing, after hiding and reopening, after going to the background and reopening, and with the menu and the startup screen; taps land in the right place after rotation;
  - after the monitor turns off, newly opened windows show a normal picture, and so do windows after it turns back on;
  - macro editor: creating, dragging, changing values, previewing, saving, and editing again after reopening; when the key is pressed, the positions and durations Android receives match the settings one by one;
  - force-stopping and reopening Arknights 10 times reached the title screen every time, with no black screen;
  - restarting Android twice and shutting down and starting twice left the data disk clean; instances start with `ANDROID_EMU_WHPX_X2APIC=0` and with `ANDROID_EMU_WHPX_MAP_ON_TOUCH=0`;
  - Android cannot connect to the host's adb, emulator console, instance adb and gRPC ports, or to the manager; ordinary services on the host and the internet are reachable;
  - creating, starting in the background, shutting down, deleting, exporting and importing an instance from the manager, with all 202 files identical after the import; on the first boot of a new instance, Wi-Fi was connected;
  - switching between update sources keeps the CDK and token already entered;
  - the 1 GiB data check, growing the data disk from 16 GB to 32 GB, downloading components, and all 10 tasks of the Arknights dailies.
- **Older problems not fixed in this release**: on the first normal boot of a new instance the system log still waits for UWB once a second, which stops from the next boot on; the FlutterUI log reports an incompatible backend interface version at startup, and its window is empty if it is opened while the monitor is off.
- **Not tested**: the Update button on the manager page; moving the window to a monitor connected to the integrated graphics, and the window in a Remote Desktop session; the on-release part of macros and multi-touch; AMD and Intel graphics cards, Android 14 instances, and other games.

## 0.59.1 (2026-12-26)

**Conditions**: the released 0.59.1 Windows x64 packages (ZIP SHA-256 prefix `66f8571b` for the standard package, `4cfc4cb4` for the `-full` package). This release moves to manager 1.6.0, capture library 1.0.2 and Digitalis 1.2.3. The new engine and window program are those of 0.59.0, and no engine or window file differs from the 0.59.0 package. It is the first release assembled on GitHub, and the first split into a standard and a `-full` package. The tests ran on the very ZIP files that were released. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. In the game, graphics quality was low and the frame-rate limit 30, which is why sanity farming runs at about 30 fps; the home screen and the base are not held to that limit. This in-game setting was not checked in the 0.59.0 run.

**Load**: the host was busier than in the 0.59.0 run. Total CPU use was about 6% during the dailies (about 4% last time) and 12–32% while startup was timed (about 10% last time). Another emulator was running while performance was measured. Compare the two releases only roughly.

### Frame rate and resource use by phase (0.59.1)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with five or fewer samples are illustrative only.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 30 | 61.2 / 31.9 / 52.6 | 0.73 / 1.28 | 5.5 / 5.7 | 796 / 961 |
| Dailies · startup | 1 | 44.6 / 44.6 / 8.5 | 1.07 / 1.07 | 4.9 / 4.9 | 1376 / 1376 |
| Dailies · sanity farming | 5 | 31.9 / 27.0 / 6.7 | 0.73 / 0.80 | 5.2 / 5.2 | 1100 / 1130 |
| Dailies · base | 17 | 61.5 / 60.9 / 52.6 | 0.72 / 0.86 | 5.5 / 5.7 | 871 / 960 |

- **Starting the game**: 50 and 42 seconds from the start of the task to the home screen, and 47 seconds with the window open, against 48 and 46 seconds, and 43 seconds, for 0.59.0.
- **Frame rate**: the medians of the full run and the base phase are close to 0.59.0, and the 1% low of the base phase is 52.6 in both. Sanity farming has only five samples, whose 1% lows range from 2.9 to 52.6, so it is not compared.
- **Home screen**: over 60 seconds, the two runs drew 3600 and 3599 frames, with longest frame intervals of 19.8 and 23.3 ms.
- **Resource use**: on the home screen the emulator process took 0.72 and 0.67 cores (0.65 both times in 0.59.0), and 0.11–0.13 cores when idle after startup (0.09–0.11 in 0.59.0). The window program took 6.2% of one core (4.5% in 0.59.0). The engine and window program did not change and the load was higher this time; the cause of the difference was not investigated separately.
- **Translator**: with Digitalis 1.2.3, the game process took 25.1% and 25.5% of one core on the home screen, against 26.3% and 25.8% in 0.59.0.

### Functional regression (0.59.1)

- **Passed**:
  - updating from 0.59.0: 395 files match the new package, and settings and the game login are kept. The update used the 0.59.0 updater with only the download address pointed at the local machine. The first start after it kept Digitalis 1.2.2, and the second moved to 1.2.3;
  - the community interfaces stay where they were after the update, and both open and list the instances;
  - in the `-full` package, both community interfaces and the main manager each start on their own with a normal home page (no instance was created);
  - switching between a window and the background 13 times with Arknights running did not restart the game, and the picture and taps were fine. Going to the background took about 0.4 seconds and opening the window about 1.7–2.3 seconds; once it took 16 seconds to open, and the cause was not found;
  - installing a 403 MB APK from drive E: uses the original file directly, without copying it first;
  - on the first boot of a new instance, Wi-Fi was connected and online;
  - **Problem reports** in the top bar exports a report; checking for updates in Settings says the version is up to date; all pre-boot checks pass;
  - the frame-rate limit of the large picture can be set to 15, 30 or 60, and is remembered after the manager is reopened;
  - capture library: screenshots and taps work; when the emulator console is not listening, does not answer or disconnects at once, it reports the matching error;
  - creating an instance, starting and shutting down, the data disk check, and all 10 tasks of the Arknights dailies.
- **Older problems not fixed in this release**: NuxtUI in the `-full` package carries an old backend and shows a running new-engine instance as shut down; the FlutterUI log reports an incompatible backend interface version at startup. FlutterUI was not used to start or shut down instances.
- **Not tested**: the Update button on the manager page; updating from 0.55.2 or earlier (the community interfaces of those versions are removed); borrowing system memory when video memory is full on AMD graphics cards; the warning when Windows has `useplatformclock` turned on; Wi-Fi recovery after the first connectivity check fails; the messages for running out of disk space or a failed transfer during an install; the notice about a higher version on GitHub; whether a limit of 60 really reaches 60 fps; the 1 GiB data check, growing the data disk and downloading components; AMD and Intel graphics cards, Android 14 instances, and other games.

## 0.59.0 (2026-12-25)

**Conditions**: the released 0.59.0 Windows x64 package (ZIP SHA-256 prefix `0447a3ee`). This release rebuilt the new engine and the window program and moved to manager 1.5.0 and Digitalis 1.2.2. The tests ran on the package built before the release, whose files are all identical to the released ones. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. Total host CPU use was around 4%, less than in the 0.58.0 run (around 18%), so compare frame rates only roughly.

### Frame rate and resource use by phase (0.59.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with four or fewer samples are illustrative only.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 28 | 61.4 / 30.4 / 52.6 | 0.69 / 1.37 | 5.5 / 5.7 | 788 / 999 |
| Dailies · startup | 2 | 53.1 / 45.6 / 30.6 | 0.91 / 1.07 | 5.1 / 5.2 | 1156 / 1277 |
| Dailies · sanity farming | 4 | 30.2 / 12.0 / 27.8 | 0.66 / 0.81 | 5.2 / 5.3 | 1146 / 1152 |
| Dailies · base | 17 | 61.9 / 61.2 / 52.6 | 0.67 / 0.81 | 5.6 / 5.7 | 915 / 975 |

- **Starting the game is no slower**: 48 and 46 seconds from the start of the task to the home screen, and 43 seconds with the window open, against 46–51 seconds for 0.58.1 on the same machine.
- **Frame rate is unchanged**: the median matches 0.58.0. The 1% low of the base phase is 52.6 against 58.8 in 0.58.0, a frame interval of 19 ms against 17 ms. Sanity farming has only four samples, and one of them at 12 FPS pulls its P10 down.
- **Idle use**: about 0.1 cores after startup, the same as 0.58.0.
- **The GPU memory reading grows more slowly**: after the same switching steps, the emulator's Dedicated GPU memory reading rose by about 810 MB, against 1250–1450 MB in 0.58.0. It still grows ([#850](https://github.com/ModAVD/ModAVD/issues/850)) and does not equal actual use ([details](./troubleshooting.md#gpu-memory-counter)).

### Functional regression (0.59.0)

- **Passed**:
  - updating from 0.58.1: 421 files match the new package, and settings and game logins are kept. The update used the 0.58.1 updater with only the download address pointed at the local machine. The first start after it kept Digitalis 1.1.0, and the second moved to 1.2.2;
  - creating an instance, both ways of shutting down, a 1 GiB data check, and growing the data disk from 16 GB to 32 GB;
  - opening a landscape-only app in portrait shows it upright, and repeated taps while rotating did not land at old positions ([#847](https://github.com/ModAVD/ModAVD/issues/847));
  - entering and leaving full screen with F11, with accurate taps in full screen and in the window, in landscape and in portrait; Quick settings opens; each wheel notch moves the finger by a fixed distance, and a notch during a drag does not end it;
  - after minimising or hiding and restoring, the picture updates and taps work at once; a hidden window program uses only 0–1% CPU;
  - the background behind Android dialogs is as bright as in Android's own screenshot; typing Chinese and English in the window;
  - force-stopping and reopening Arknights 5 times and switching to the home screen and Settings and back, with no corrupted picture, black blocks or crashes (NVIDIA graphics card);
  - phone access is off by default, listens only on the LAN address when turned on, and releases the port at once when turned off.
- **Not tested**: installing an APK by dragging it into the window, stopping frames while the PC is locked or the display is off, actually filling the disk while a data disk is created, the Update button on the manager page, connecting a real phone to phone access, AMD and Intel graphics cards, Android 14 instances, and other games.

## 0.58.1 (2026-12-25)

**Conditions**: the released 0.58.1 Windows x64 package (ZIP SHA-256 prefix `f66fd815`). This release moves to manager 1.4.0 and Digitalis 1.1.0. The new engine and window program are those of 0.58.0, and only 11 of the 422 files differ from the 0.58.0 package. The dailies were not run again and performance was not measured. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory, booted in the background.

- **Update**: after updating from 0.58.0, 421 files match the new package, and the settings and the game login are still there. The update went through the manager's own process, with only the download address pointed at the local machine;
- **Translator**: the first boot after the update uses Google's translator, and Digitalis 1.1.0 is used from the second boot on. Both boots were normal;
- **Arknights**: opened with Digitalis 1.1.0 and reached the home screen within 20 seconds of tapping the start button on the title screen;
- **Boot failure after 7 days** ([#866](https://github.com/ModAVD/ModAVD/issues/866)): checked after booting that adb authorization in Android is now set not to expire;
- **Phone access**: off by default, and the manager listens only on the loopback address;
- **Not tested**: dailies, frame rate and resource use, playing in a window, and other games. Exporting and importing instances and high refresh rates were tested before they were merged, not again on the released package.

## 0.58.0 (2026-12-24)

**Conditions**: the released 0.58.0 Windows x64 package (ZIP SHA-256 prefix `9cff649c`). This release rebuilt the new engine and the window program and moved to manager 1.3.0 with its new interface; the translator is still Digitalis 1.0.2. The tests ran on the package built before the release, whose 422 files are identical to the released ones. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. Total host CPU use was around 18%, less than in the 0.57.0 run (around 32%), so the frame rates of the two releases are not directly comparable.

### Frame rate and resource use by phase (0.58.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with four or fewer samples vary widely.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 26 | 61.5 / 38.1 / 58.8 | 0.76 / 2.56 | 5.4 / 5.5 | 630 / 726 |
| Dailies · startup | 2 | 47.7 / 45.2 / 9.2 | 2.17 / 2.56 | 4.9 / 5.0 | 955 / 1115 |
| Dailies · sanity farming | 4 | 30.9 / 29.1 / 20.0 | 0.74 / 0.92 | 5.1 / 5.2 | 834 / 846 |
| Dailies · base | 18 | 61.6 / 61.1 / 58.8 | 0.74 / 0.92 | 5.4 / 5.5 | 630 / 690 |

- **The engine uses over one core less**: every new-engine instance used to have a thread spinning for nothing. It now takes 0.76 cores during the dailies (1.85 in 0.57.0) and about 0.1 cores when idle after startup (1.1–1.3 before).
- **Starting the game is no slower**: 56–59 seconds from the start of the task to the home screen, against 58 seconds in 0.57.0.

### Functional regression (0.58.0)

- **Passed**:
  - updating from the 0.57.0 manager's own Update button: the manager reopens by itself, 421 files match the new package, settings and logins are kept, and the data disk is clean at the next start;
  - creating an instance, both ways of shutting down, a 1 GiB data check, and growing the data disk from 16 GB to 32 GB;
  - Arknights in a window: switching to the home screen and Settings and back, rotating, minimising and restoring, enlarging, and force-stopping and reopening it 5 times, with no corrupted picture, black blocks or crashes (NVIDIA graphics card);
  - a minimised window uses only 0.2–0.6% CPU;
  - Android shows a Wi-Fi connection and is online;
  - phone access is off by default, listens only on the LAN address when turned on, and releases the port at once when turned off.
- **AMD graphics cards**: the fix for the corrupted picture when switching screens was also tested on a Radeon 8060S. In the same scenario, 29–37 of 56 captures were corrupted without the fix and none with it. Other AMD cards were not tested.
- **Network loss during the run**: the recruitment task of the dailies failed while the host's wired network dropped and reconnected three times. Startup, recruitment, credit and reward tasks all finished when run again.
- **Older problems not fixed in this release**: opening a landscape-only app while the screen is in portrait shows the picture lying on its side ([#847](https://github.com/ModAVD/ModAVD/issues/847)); go back to the home screen, rotate to landscape and open it again. After repeated app switches, the emulator's Dedicated GPU memory reading on the Details tab of Windows Task Manager kept rising until the instance restarted. That column alone cannot establish a memory leak. See the [follow-up measurements](./troubleshooting.md#gpu-memory-counter).
- **Not tested**: connecting a real phone to phone access, Intel graphics cards, importing games from MuMu and LDPlayer, Android 14 instances, and other games after login.

## 0.57.0 (2026-12-23)

**Conditions**: the released 0.57.0 Windows x64 package (ZIP SHA-256 prefix `ac473acf`). This release rebuilt the new engine, moved to manager 1.2.2, and is the first to include the Digitalis translator (1.0.2), which is on by default; the window program is the one from 0.56.0. The tests ran on the package built before the release, whose 422 files are identical to the released ones. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. Other programs were running on the host, with total CPU use around 32%, more than in the 0.56.0 run, so the two releases are not directly comparable.

### Frame rate and resource use by phase (0.57.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis) finished every task in 17.0 minutes. Phases with three or fewer samples vary widely. Full-run median host GPU 3D use was 1.7%.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 35 | 58.6 / 31.6 / 30.3 | 1.85 / 2.81 | 5.4 / 5.7 | 544 / 707 |
| Dailies · startup | 2 | 46.9 / 45.1 / 11.6 | 2.48 / 2.81 | 4.9 / 5.0 | 975 / 1165 |
| Dailies · sanity farming | 9 | 33.6 / 23.0 / 18.5 | 1.83 / 2.09 | 5.1 / 5.2 | 868 / 890 |
| Dailies · base | 18 | 61.5 / 56.6 / 30.3 | 1.85 / 2.22 | 5.4 / 5.5 | 603 / 692 |

The game process was also measured for 60 seconds on the idle account login page, as a share of one core: 36.5% with Google's translator and 30.7% with this release's engine and Digitalis 1.0.2, both at a steady 60 fps. The two were not measured at the same time.

### Functional regression (0.57.0)

- **Passed**:
  - updating with 0.56.1's own updater, after which 421 files match the new package; the first boot still uses Google's translator, and the next cold start switches to Digitalis;
  - creating an instance, a clean data disk after both ways of shutting down, and a 1 GiB data check;
  - Arknights downloads and verifies a 228 MB resource update and reaches its start screen;
  - Arknights in a window, minimised and restored, with a correct picture;
  - 120 connections open at once all receive their data, and a refused connection returns in about 2 seconds;
  - during a 15-second pause Android's clock advances by only 0.5 seconds;
  - after a simulated end of the Windows session and a forced kill, a 24 MB file written just before is complete.
- **Fault in the test script**: the data-disk growth suite item did not pass because it runs its steps in the wrong order; growing from 16 GB to 32 GB works in the right order.
- **Not tested**: PCs with Windows 10 and an AMD processor (this release has speed changes for them), Android 14 instances, and other games after login.

## 0.56.1 (2026-12-22)

**Conditions**: the released 0.56.1 Windows x64 package (ZIP SHA-256 prefix `fdf136b8`), down from 602 MB to 338 MB. This release removes the classic engine from the package. The new engine, window program and manager are those of 0.56.0, so games and performance were not tested again. The tests used the release candidate, whose 342 files are identical to those in the released package. Updates went through the manager's own process, with only the download address pointed at the local machine.

- Update from 0.54.0 with an Android 14 instance: the 276 classic engine files kept are unchanged, the old instance booted with a window in 21 seconds, and the data written before the update was still there;
- Update from 0.56.0 without Android 14 instances: the classic engine was removed;
- Root folder with only the new engine: a new Android 17 instance was created, booted with a window, shut down and booted again without problems;
- Not tested: extracting the package into an empty folder as a fresh install.

## 0.56.0 (2026-12-22)

**Conditions**: the released 0.56.0 Windows x64 package (ZIP SHA-256 prefix `0048ff0d`). This release rebuilt the window program and moved to manager 1.1.0; the new engine is the one built for 0.55.0. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 cores and 4 GB of memory. Arknights was set to low graphics and 30 fps in the game, so the frame rates below are not compared with other releases.

### Frame rate and resource use by phase (0.56.0)

Arknights dailies (MAA 6.23.5) finished every task in 14.9 minutes. Phases with three or fewer samples vary widely. Full-run median host GPU 3D use was 9.4%.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 30 | 60.9 / 36.5 / 27.8 | 1.91 / 2.72 | 6.3 / 6.5 | 660 / 815 |
| Dailies · startup | 3 | 49.8 / 43.0 / 18.5 | 2.33 / 2.72 | 5.6 / 6.0 | 1125 / 1153 |
| Dailies · sanity farming | 5 | 36.6 / 28.2 / 15.2 | 1.86 / 1.96 | 6.0 / 6.2 | 1039 / 1058 |
| Dailies · base | 18 | 61.2 / 59.4 / 52.6 | 1.91 / 2.13 | 6.4 / 6.5 | 735 / 789 |

Two cold starts to the game's home screen took 60.9 and 62.2 seconds; the single 0.55.0 measurement was 63.4 seconds.

### Functional regression (0.56.0)

- **Passed**:
  - upgrade from 0.55.2, with both community managers kept;
  - creating an instance, a clean data disk after both ways of shutting down, a 1 GiB data check, and the component download;
  - the title-bar volume control: opening it, changing the level, muting, restoring the previous level, and no button when sound is off;
  - resizing, minimising and restoring, rotating the window, and opening the key-mapping panel;
  - the usage count is recorded once a month, and not at all once it is turned off.
- **Faults in the test scripts**: the data-disk growth and IME suite items did not pass. The first runs its steps in the wrong order, and growing the disk works in the right order. The second uses the classic engine's input channel; the new engine's channel was tested separately and can enter and delete text.
- **Not tested**: Android 14 instances, other games, and importing games from LDPlayer.
