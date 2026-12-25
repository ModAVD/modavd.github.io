# Test results

Before each ModAVD release, a regression run is done on a test machine: upgrade, start and shut down, the suites, game smoke tests, frame rate and resource use. This page records the results of every release, newest first, with performance data in the foreground.

## How we test {#how}

- On the maintainer's machine, real tasks are run with each game's automation scripts (MAA, M9A, SRC, MaaEnd, MaaYYs), not by leaving the game unattended on the title screen;
- Games always run on instances with the bridge installed and routed by package name, the same as users' instances;
- The items are picked by what changed in this version: a change to the emulator itself runs the full set, and a change only to the manager, the IME or the bundled scripts runs just the few relevant items;
- The frame rate is compared with the baseline of the previous release, with a tolerance for each game. When more than 2 other emulators run on the same machine, it is only recorded and not judged;
- It needs a logged-in test account, 32 GB or more of RAM, and few other emulators open on the same machine.

A game that has an automation script and tasks that do not consume resources can be added to the regression tests once it has been made to work; see [Making a new game work](./adapt-game#after).

## How to read this page

- **Test machine**: a desktop PC with an AMD Ryzen 9 7950X3D (16 cores, 32 threads), an NVIDIA GeForce RTX 4070 SUPER, 63 GB of memory and Windows 11 25H2. All tests were done on this machine; the configuration was not recorded release by release for the earliest releases. Other programs were also running on it; each section states the load that was known at the time.
- **Instance configuration**: from 2026-11-29 the permanent test instances are 720p, 60 Hz, with the in-game frame-rate limit set to 60; instance A has 6 GB of memory and 6 cores, instance B has 4 GB and 4 cores. Earlier releases differ (1080p, 45 Hz, a 30 fps limit and so on); each section says so at the top.
- **Criterion**: two runs under the same conditions that differ by 5% or less count as the same.
- **Numbers from different conditions are not compared directly**: resolution, refresh rate, in-game limit, graphics quality, one instance or several running at once, and the task that was run. If any of these differs, no conclusion is drawn between the numbers.
- **Metrics**: frame rate is the game's frame rate sampled every 30 seconds; P10 is the 10th percentile of those samples; 1% low is the 1% low inside each sample, then the median of those. Under "resource use", qemu cores is the CPU use of the emulator process expressed in cores, and private commit is the memory it holds.
- **Not kept**: for the early releases only part of the data survived. What cannot be found is marked "not kept", and nothing is estimated.

## What data each release has

| Release | Date | Frame rate | Resource use | Notes |
|---|---|---|---|---|
| 0.59.0 | 2026-12-25 | Yes | Yes | Arknights dailies only; new engine and window program rebuilt, new manager and Digitalis translator |
| 0.58.1 | 2026-12-25 | None | None | Only the manager and the Digitalis translator changed; the new engine and window program are those of 0.58.0, so only updating, booting and entering a game were tested |
| 0.58.0 | 2026-12-24 | Yes | Yes | Arknights dailies only; new engine and window program rebuilt, manager with a new interface |
| 0.57.0 | 2026-12-23 | Yes | Yes | Arknights dailies only, the first with Digitalis as the default translator; new engine rebuilt, window program reused from 0.56.0 |
| 0.56.1 | 2026-12-22 | No | No | Classic engine removed from the package; new engine, window and manager reused from 0.56.0; only updates and boots tested |
| 0.56.0 | 2026-12-22 | Yes | Yes | Arknights dailies only; window program rebuilt, new engine reused from 0.55.0 |
| 0.53.0 | 2026-12-17 | Yes | Yes | Arknights and Reverse: 1999; other games out of scope; separate targeted fix checks |
| 0.51.0 | 2026-12-15 | None | None | Classic rendering components unchanged, window and shutdown paths changed; functional regression only this round, performance not measured; first release of the new engine (preview), smoke-tested |
| 0.50.0 | 2026-12-13 | Yes | Yes | Full task chains; host free memory got tight at one point; few samples in the 1999 battle segment |
| 0.46.0 | 2026-12-04 | Yes | Yes | Full task chains; in one Endfield run the emulator quit after a GPU error |
| 0.45.0 | 2026-12-02 | Yes | Yes | The game part is a shortened version |
| 0.44.1 | 2026-11-30 | Yes | Yes | Same emulator as 0.44.0; the host froze during the run |
| 0.44.0 | 2026-11-29 | Yes | Yes | Plus a single-instance rerun on 11-30 |
| 0.43.0 | 2026-11-21 | Yes (some tasks) | Partly | Measured during rebuilds; order of magnitude only |
| 0.42.0 | 2026-11-17 | Yes (some tasks) | Not kept | |
| 0.41.1 | 2026-11-16 | Only the Star Rail title screen frame interval | Not kept | |
| 0.41.0 | 2026-11-15 | Short samples of menu screens | Not kept | |
| 0.40.3 | 2026-11-14 | None | None | Functional regression only |
| 0.40.2 | 2026-11-13 | None | None | Functional regression only |
| 0.40.1 | 2026-11-12 | None | None | Functional regression only |
| 0.40.0 | 2026-11-12 | Short samples of menu screens | Not kept | |
| 0.39.1 | 2026-11-10 | Short samples of menu screens | Not kept | |
| 0.39.0 | 2026-11-08 | Short samples of menu screens | Not kept | |
| 0.38.2 | 2026-11-06 | None | None | Functional regression only |
| 0.38.1 | 2026-11-05 | None | None | Functional regression only |
| 0.38.0 | 2026-11-05 | Yes (summary values) | Partly | No P10 |

## 0.59.0 (2026-12-25)

**Conditions**: the released 0.59.0 Windows x64 package (ZIP SHA-256 prefix `0447a3ee`). This release rebuilt the new engine and the window program and moved to manager 1.5.0 and Digitalis 1.2.2. The tests ran on the package built before the release, whose files are all identical to the released ones. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 GB of memory and 4 cores. Total host CPU use was around 4%, less than in the 0.58.0 run (around 18%), so compare frame rates only roughly.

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

**Conditions**: the released 0.58.1 Windows x64 package (ZIP SHA-256 prefix `f66fd815`). This release moves to manager 1.4.0 and Digitalis 1.1.0. The new engine and window program are those of 0.58.0, and only 11 of the 422 files differ from the 0.58.0 package. The dailies were not run again and performance was not measured. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 GB of memory and 4 cores, booted in the background.

- **Update**: after updating from 0.58.0, 421 files match the new package, and the settings and the game login are still there. The update went through the manager's own process, with only the download address pointed at the local machine;
- **Translator**: the first boot after the update uses Google's translator, and Digitalis 1.1.0 is used from the second boot on. Both boots were normal;
- **Arknights**: opened with Digitalis 1.1.0 and reached the home screen within 20 seconds of tapping the start button on the title screen;
- **Boot failure after 7 days** ([#866](https://github.com/ModAVD/ModAVD/issues/866)): checked after booting that adb authorization in Android is now set not to expire;
- **Phone access**: off by default, and the manager listens only on the loopback address;
- **Not tested**: dailies, frame rate and resource use, playing in a window, and other games. Exporting and importing instances and high refresh rates were tested before they were merged, not again on the released package.

## 0.58.0 (2026-12-24)

**Conditions**: the released 0.58.0 Windows x64 package (ZIP SHA-256 prefix `9cff649c`). This release rebuilt the new engine and the window program and moved to manager 1.3.0 with its new interface; the translator is still Digitalis 1.0.2. The tests ran on the package built before the release, whose 422 files are identical to the released ones. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 GB of memory and 4 cores. Total host CPU use was around 18%, less than in the 0.57.0 run (around 32%), so compare frame rates only roughly.

### Frame rate and resource use by phase (0.58.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis). Phases with four or fewer samples are illustrative only.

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

**Conditions**: the released 0.57.0 Windows x64 package (ZIP SHA-256 prefix `ac473acf`). This release rebuilt the new engine, moved to manager 1.2.2, and is the first to include the Digitalis translator (1.0.2), which is on by default; the window program is the one from 0.56.0. The tests ran on the package built before the release, whose 422 files are identical to the released ones. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 GB of memory and 4 cores. Other programs were running on the host, with total CPU use around 32%, more than in the 0.56.0 run, so compare the two releases only roughly.

### Frame rate and resource use by phase (0.57.0)

Arknights dailies (MAA 6.23.5, translated by Digitalis) finished every task in 17.0 minutes. Phases with three or fewer samples are illustrative only. Full-run median host GPU 3D use was 1.7%.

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

**Conditions**: the released 0.56.0 Windows x64 package (ZIP SHA-256 prefix `0048ff0d`). This release rebuilt the window program and moved to manager 1.1.0; the new engine is the one built for 0.55.0. The game ran on a new-engine instance (Android 17 Google Play) at 720p, 60 Hz, with 4 GB of memory and 4 cores. Arknights was set to low graphics and 30 fps in the game, so the frame rates below are for reference only and are not compared with other releases.

### Frame rate and resource use by phase (0.56.0)

Arknights dailies (MAA 6.23.5) finished every task in 14.9 minutes. Phases with three or fewer samples are illustrative only. Full-run median host GPU 3D use was 9.4%.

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

## 0.53.0 (2026-12-17)

**Conditions**: The main regression used the first 0.53.0 Windows x64 release build (then-head `7a3e7e76` of release PR #645, ZIP SHA-256 prefix `e17276f3`). Games ran on classic instances at 720p, 60 Hz and a 60 fps in-game cap, with 4 GB of memory and 4 cores. Arknights used medium graphics with SMAA off; Reverse: 1999 used medium graphics. Other instances were running on the same host, so this was not a single-instance performance test. The targeted fix checks below used different builds; the game numbers do not describe the repackaged build.

Arknights dailies (MAA 6.23.3), the 15-minute Integrated Strategies run (three battles completed), and Reverse: 1999 dailies (M9A 4.16.0) passed this run's criteria. Honkai: Star Rail, Arknights: Endfield and Onmyoji were not tested for this release verdict.

### Frame rate and resource use by phase (first 0.53.0 release build)

Full runs and selected phases are shown below. Phases with two or fewer samples are illustrative only. Full-run median host GPU 3D use was 1.2% for Arknights dailies, 3.1% for Integrated Strategies, and 2.9% for Reverse: 1999 dailies.

| Scenario | Samples | FPS (median / P10 / 1% low) | QEMU cores (median / max) | QEMU private commit GB (median / max) | Guest available memory MB (min / median) |
|---|---:|---|---|---|---|
| Arknights dailies · full run | 29 | 61.0 / 49.1 / 38.5 | 1.00 / 1.63 | 5.8 / 6.2 | 699 / 850 |
| Dailies · startup | 2 | 47.3 / 42.9 / 10.1 | 1.41 / 1.63 | 5.5 / 5.6 | 1288 / 1419 |
| Dailies · sanity farming | 4 | 57.1 / 49.1 / 32.4 | 1.32 / 1.58 | 5.6 / 5.8 | 1013 / 1031 |
| Dailies · base | 17 | 61.3 / 60.5 / 40.0 | 0.98 / 1.22 | 5.9 / 6.0 | 731 / 826 |
| Arknights Integrated Strategies · full run | 32 | 60.2 / 48.9 / 33.3 | 1.44 / 2.17 | 6.2 / 6.5 | 716 / 775 |
| Integrated Strategies · startup | 2 | 42.1 / 35.1 / 7.6 | 1.28 / 1.56 | 5.5 / 5.6 | 1227 / 1402 |
| Integrated Strategies · main phase | 27 | 60.2 / 48.9 / 33.3 | 1.43 / 2.17 | 6.2 / 6.5 | 716 / 761 |
| Reverse: 1999 dailies · full run | 15 | 56.8 / 33.3 / 30.3 | 0.85 / 2.07 | 6.7 / 7.1 | 1297 / 1352 |
| 1999 · startup | 3 | 45.8 / 33.3 / 12.2 | 0.93 / 1.30 | 5.9 / 6.4 | 1539 / 1819 |
| 1999 · Wilderness collection | 2 | 56.1 / 55.0 / 14.8 | 1.76 / 2.07 | 6.7 / 6.8 | 1352 / 1373 |
| 1999 · material farming | 3 | 52.7 / 29.1 / 15.2 | 0.81 / 0.81 | 6.7 / 6.8 | 1298 / 1335 |
| 1999 · regular combat | 2 | 56.1 / 54.0 / 25.2 | 0.86 / 0.87 | 7.0 / 7.0 | 1297 / 1298 |

### Functional regression and targeted fix checks

- The upgrade from 0.52.0 to 0.53.0 and the new-engine smoke test passed. The sampled setup and normal shutdowns did not fall back to the console. This does not establish that the previously observed intermittent fallback was fixed.
- **Arknights download disk (new engine)**: After importing existing resources, four voice packs remained. On the first 0.53.0 release build the progress indicator advanced by 2,921 MB in roughly 64 seconds. The 15 host network receive samples averaged about **45 MB/s**. The download disk was mounted, but the run did not wait for all the packs to finish. Separate observations were about **0.95 MB/s** on 0.52.0 and about **72 MB/s** on an earlier 0.53.0 candidate (roughly 15.7 GB from scratch on a 6-core instance). The configurations and workloads were not matched, so these numbers do not establish a speedup ratio.
- The [#649](https://github.com/ModAVD/ModAVD/pull/649) classic-engine fix build started in windowed mode with Chinese characters in the temporary-directory setting, without displaying the Detected ADB dialog. This was a targeted check, not a full window and input regression.
- The repackaged Windows x64 build (ZIP SHA-256 prefix `eb799879`, containing the [#652](https://github.com/ModAVD/ModAVD/pull/652) optional WHPX API fix for [#651](https://github.com/ModAVD/ModAVD/issues/651)) passed a new-engine boot check on Windows 11 after its engine files were installed. **This run did not test Windows 10 on a real machine**, and game performance was not remeasured on the repackaged build.

## 0.51.0 (2026-12-15)

**Conditions**: classic instances at 720p, 60 Hz, both headless and windowed; new-engine (preview) instances were temporary Android 17 instances. The classic rendering components (gfxstream) are unchanged in this release, but the window and shutdown paths changed (the shutdown fix for closing the window before Android finishes booting also applies to classic instances, see below). This round was functional regression only: no game task chains ran, and no frame rate or resource use was measured, so performance was not measured.

- Upgrade: the full 0.50.1 package (the previous public release) was overwritten with 0.51.0; old instances kept their data, launcher and execution bridge, and the host IME went from 4900 to 5100. An upgrade from the older 0.47.1 also passed. The final package has 399 files with 0 mismatches.
- Suite (no games, classic instances): new instances install the execution bridge by default; bridge install and removal (the new-engine preview has no execution bridge); data disk grown from 16 GB to 32 GB; a 1 GiB read-back with 0 wrong bytes; after installing the IME package all 20 channel checks passed; fetching components into an empty folder took 44 seconds.
- Classic instances: the windowed screen matches adb screenshots; closing the window before Android finished booting shut down through Android init all 3 times, exiting in 3–5 seconds, with a clean disk check on the next boot (in 0.50.0 this fix did not take effect on Windows); Play Store install and removal; typing Chinese with a real keyboard works.
- New engine (preview): creating, starting and stopping headless and windowed, host IME (5100, set as default), data disk prefetch, and Play Store install and removal all passed, and importing from a classic instance shows an estimated time first (about 9 minutes for Reverse: 1999); after installing the store, Play services come from the official Play image and World of Airports no longer reports error 10003.
- Not tested: importing a game from a classic instance into a new-engine instance (not enough disk space on the test machine; the build tested on 12-14 imported up to the login screen).
- Known issue: when the manager stops a windowed new-engine instance, the window program does not exit on its own, so each stop takes about 10 seconds longer (ModAVD/ModAVD#598).

## 0.50.0 (2026-12-13)

**Conditions**: 720p, 60 Hz, in-game limit 60. Instance A 6 GB / 6 cores, instance B 4 GB / 4 cores. Instances A and B ran at the same time, and 1–2 other everyday-use instances were running on the same machine, so every run mode below is "two instances at once" and there are no single-instance numbers. Graphics quality and the frame-rate limit were checked before the run, match the previous release's settings, and none is at the lowest level. The full task chains were run this time: Star Rail Simulated Universe for 60 minutes and Arknights Integrated Strategies for 120 minutes, nothing was shortened. The comparison is with 0.49.0 (0.47–0.49 have no sections on this page). 0.49.0 ran Integrated Strategies and Simulated Universe for only 15 minutes, so where the window lengths differ, only the same stretch of time is compared.

| Game · task | Run mode | Frame rate median | P10 | 1% low | Samples | Compared with the previous release |
|---|---|---|---|---|---|---|
| Star Rail · daily | Two instances at once | 50.6 | 46.4 | 15.2 | 21 | 0.49.0 was 49.4 with two instances, 2.4% higher, counts as the same (in 0.49.0 the Dungeon ran for only 3 minutes) |
| Star Rail · Simulated Universe, 60 min (run 1) | Two instances at once | 53.6 | 49.6 | 15.7 | 120 | 0.49.0 was 52.4 for 15 min with two instances, 2.3% higher, counts as the same |
| Star Rail · Simulated Universe, 60 min (rerun, only before 05:55) | Two instances at once | 55.5 | 51.4 | 18.5 | 104 | 0.49.0 was 52.7 single, 5.3% higher, slightly higher |
| Endfield · daily (run 1, Trial of Swordmancy OCR failed) | Two instances at once | 42.4 | 27.4 | 11.6 | 29 | 0.49.0 was 42.1 with two instances, 0.7% higher, counts as the same; 1% low 24% lower |
| Endfield · daily (rerun, all 14 tasks passed) | Two instances at once | 50.7 | 31.2 | 19.3 | 28 | 0.49.0 was 42.1 with two instances and 44.8 single; higher this time; the two runs differ by 20% |
| Arknights · daily | Two instances at once | 60.9 | 50.6 | 34.5 | 33 | 0.49.0 was 60.4, 0.8% higher, counts as the same; 1% low was 36.4, 5.2% lower |
| Arknights · Integrated Strategies, whole 120-min run | Two instances at once | 61.0 | 49.5 | 41.7 | 242 | Window lengths differ, not compared directly |
| Arknights · Integrated Strategies, first 15 min | Two instances at once | 60.7 | 48.9 | 37.0 | 31 | 0.49.0 was 60.1, counts as the same; 1% low vs 45.5, but this run's own 15-minute windows range from 37.0 to 52.6, so it counts as the same (see below) |
| 1999 · daily | Two instances at once | 58.0 | 41.9 | 23.8 | 23 | 0.49.0 median was 58.8, counts as the same; 1% low vs 43.5, much lower |
| 　└ Balanced material farming (6 battles) | Two instances at once | 44.9 | 33.4 | 22.3 | 6 | 0.49.0 was 60.1 / 29.7 / 50.1 (4 samples, 3 battles); not enough evidence |
| Onmyoji · courtyard / 3 soul battles | Two instances at once | 57.8 / 59.0, 58.9, 59.1 | Not kept | Not kept | Not kept | 0.49.0 was 58.4 / 58.0, 58.4, 58.7, counts as the same |

**A few items did not pass, and in each case the cause is in the automation tool or the game's interface, not in the emulator**:

- Star Rail Simulated Universe: SRC got stuck navigating in a boss area (once after 56 minutes in run 1 and once after 53 minutes in the rerun), while the game itself kept rendering. Before that, run 1 completed 51 areas and 51 battles and the rerun 52 areas and 42 battles, with 0 errors in the emulator log. Idle samples after the stall are not counted in the rerun's numbers.
- Endfield: in run 1 the card-deck OCR of MaaEnd's Trial of Swordmancy failed and the task aborted, with the other 13 tasks succeeding; a rerun under the same conditions passed all 14.
- 1999: M9A could not recognise "Claim rewards" on the new home screen; the other 9 tasks succeeded. Opening the game by hand showed the home screen rendering normally.

The test machine's external drive enclosure reset once (05:55, 1 UASPStor and 8 disk entries in the system log), during the tail of the Star Rail Simulated Universe rerun, when SRC was already stuck and idling, so only samples from before the reset are used for the rerun. The other runs had no reset.

**Worth following up** (none of these block the release):

- Arknights 1% low (checked again afterwards; not a regression):
  - Integrated Strategies: 0.49.0 measured only one 15-minute window (45.5). This run's 120 minutes cut into eight 15-minute windows give a 1% low between 37.0 and 52.6, and 45.5 is inside that range.
  - Daily: only the Fight segment differs much, but the two runs fought a different number of battles (sanity was 45 at the start in 0.49.0 and 81 this time). A sample that lands on a stage load or the results screen drops to a 1% low of 2–5, so two runs with a different number of battles cannot be compared directly. The Infrast segment is slightly better this time.
  - Switch A/B: on a development instance, with #488 and #489 turned off for Arknights, stage 1-7 was fought over and over, one run each against the defaults. Steady battle samples have a 1% low of 20.0 on both sides (this instance caps battles at 30 fps), and the difference over the whole segment is within chance.
  - Evidence and limits are in ModAVD#568.
- Endfield guest available memory (checked again afterwards; not a regression):
  - 0.49.0's own three runs had medians of 1798, 1847 and 1414 MB, about 30% apart. This release's 1309 and 1354 MB are 4–7% below the lowest of them.
  - Switch A/B: on a development instance, the three items this release turns on by default (the translation table patch #508, the watchdog patch #507 and the launch prefetch #509) were all turned off and compared with the defaults, running the Endfield daily in the order defaults, off, off, defaults. With them off, the Endfield process's shared memory grows from about 230–290 MB to 856 MB, and guest available memory is lower, not higher: the median is 130–150 MB below a defaults run of similar length. The translation table patch saves memory; these items are not the cause.
  - Evidence and limits are in ModAVD#569.
- 1999 battle segment: frame rate and 1% low are low. In that segment host free memory was down to about 3.5 GB, 1–2 other instances were running on the machine, there are only 6 samples, and the stamina was used up so the segment could not be repeated. It cannot be told whether the cause is the environment or this release; the evidence is not enough.
- No clear change in private commit: #540 and #542 save commit size, and the saving measured in the PRs was about 130 MiB, smaller than the variation here. In this task chain, qemu private commit for Star Rail, Endfield, Arknights and 1999 is within 5% of 0.49.0: no clear change, and no increase. During the 120-minute Arknights Integrated Strategies run the commit stayed at 6.0–6.4 GB and did not keep growing.

While the two test instances ran together, host free memory dropped as low as 3.2–3.5 GB between 04:48 and 05:55 (the two test instances plus several other instances on the same machine). No stutter from paging was seen, but the frame rates of those stretches should be read with this condition in mind.

**Resource use** (measured on the host; guest available memory is inside Android):

| Task | qemu cores (median / max) | qemu private commit (median / max) | GPU 3D | Whole-machine CPU (median / max) | Guest available memory (min / median) | Compared with the previous release |
|---|---|---|---|---|---|---|
| Star Rail · daily | 2.75 / 3.22 | 10.5 / 10.6 GB | 11.5% | 25% / 53% | 1659 / 1740 MB | 0.49.0 was 2.16 / 2.97 cores, 8.4 / 10.7 GB; the Dungeon segments differ in length, not compared |
| Star Rail · Simulated Universe, 60 min (run 1) | 2.68 / 3.22 | 10.8 / 11.0 GB | 13.1% | 25% / 68% | 753 / 1003 MB | First 15 min 9.9 / 10.6 GB, 0.49.0 with two instances 10.2 / 11.1 GB, counts as the same |
| Star Rail · Simulated Universe, 60 min (rerun) | 2.32 / 2.93 | 10.9 / 11.0 GB | 12.4% | 24% / 85% | 806 / 1209 MB | 0.49.0 single was 2.64 / 2.95 cores, 10.1 / 10.8 GB |
| Endfield · daily (run 1) | 3.05 / 4.31 | 9.7 / 9.9 GB | 4.8% | 34% / 65% | 1199 / 1309 MB | 0.49.0 with two instances was 3.26 / 4.15 cores, 9.9 / 10.1 GB, the same; guest available median vs 1798 MB, but 0.49.0's own three runs ranged from 1414 to 1847 MB, so this counts as variation (see below) |
| Endfield · daily (rerun) | 3.18 / 4.03 | 9.7 / 9.9 GB | 5.2% | 35% / 68% | 1188 / 1354 MB | Same as above |
| Arknights · daily | 1.00 / 1.61 | 5.9 / 6.1 GB | 1.3% | 20% / 37% | 809 / 959 MB | 0.49.0 was 1.15 / 1.83 cores, 6.0 / 6.4 GB, the same |
| Arknights · Integrated Strategies, 120 min | 1.26 / 2.72 | 6.3 / 6.7 GB | 2.3% | 28% / 83% | 657 / 820 MB | 0.49.0 first 15 min was 1.34 / 1.98 cores, 6.1 / 6.4 GB, the same |
| 1999 · daily | 1.11 / 1.96 | 6.6 / 6.9 GB | 2.0% | 30% / 65% | 1320 / 1625 MB | 0.49.0 was 1.26 / 1.95 cores, 6.8 / 7.3 GB, the same |
| Onmyoji | 1.72 / not kept | 6.4 / 6.9 GB | Not kept | 21% / 39% | Not kept | 0.49.0 was 1.89 cores, 6.5 / 7.0 GB, the same |

Whole-machine CPU is the total of everything on the machine, including the other everyday-use instances. The external drive enclosure reset once during the run (see above).

::: details Segment frame rates and other details

- Star Rail daily (median / P10 / 1% low): Dungeon 48.9 / 46.4 / 15.2 (13 samples; 0.49.0 had only 3). Guest thread snapshot (Dungeon segment): total use 220 / 600%, UnityMain 88%, UnityGfxDeviceW 40%.
- Star Rail Simulated Universe run 1: the 111 samples before SRC got stuck 53.2 / 49.6 / 15.2; combat 52.8 / 49.1 / 16.1, the rest 55.3 / 50.9 / 15.2 (59 samples each; the rest includes 9 idle samples after the stall).
- Endfield run 1: daily segment 43.3 / 31.4 / 11.6 (19 samples), combat segment 36.8 / 27.4 / 12.1 (6 samples; few because the Trial of Swordmancy OCR failed); rerun daily segment 52.0 / 33.8 / 20.0 (16 samples), combat segment 41.2 / 31.2 / 15.2 (7 samples).
- Arknights daily: Infrast 61.1 / 60.2 / 38.5 (17 samples; 0.49.0 was 60.6, 1% low 37.0), Fight 52.3 / 45.0 / 11.6 (7 samples; 0.49.0 was 56.5, 1% low 50.0; few samples, so it is not certain whether this is really worse).
- 1999: collecting the Wilderness 58.0 (3 samples), regular combat 59.0 (1), claiming rewards 59.4 (3), all the same as 0.49.0. Balanced material farming used stamina from 122 down to 2.
- Onmyoji: cold start to the login page 197 seconds; slowest frame in soul battles 207 / 142 / 135 ms (0.49.0 was 171 / 140 / 116 ms); slowest frame while loading 1546 ms.
- UnityMain use in the guest thread snapshots: Endfield 85–92%, Star Rail Simulated Universe 56–84% (rerun 77–80%), Arknights Integrated Strategies 44% and 180% (UnityMain 100% in the 180% one), 1999 24%.

:::

### Functional regression and upgrade results

- Full-package upgrade 0.49.0 to 0.50.0: both test roots went through the updater (the 0.49.0 updater code against a local fake GitHub). The manifest check shows 307 files, 0 mismatched, 0 missing; instance data and config.ini are unchanged. Many files changed this time (31, about 125 MB, over 40% of the package), so the updater downloaded the whole package (about 326 MB) instead of ranges.
- First boots after upgrading: the desktop is replaced by the app-list desktop and the default input method is correct. Found during regression and fixed before release: on instances upgraded from 0.49.0 with the execution bridge installed, none of the guest library patches (Vulkan driver, translation table, watchdog) could be mounted. Verified on the release package: the first boot after the upgrade mounts all three with no warning, the second boot bakes the patches into the overlay, and from the third boot all three are already patched in the image and zygote is no longer restarted.
- Instances upgraded this way spend about 30 extra seconds on the first boot (execution bridge payload update): 58.4 s, then 26.3 s and 20.4 s. They only become "patched in the image" on the third boot; the first two boots still mount the patches and restart zygote.
- Suites: full-package upgrade, host input method (all 20 channel checks) and component fetch pass; each of the two resident instances was booted headless once, boot finished in 13-14 s, shutdown took 5.7-6.9 s, all clean.
- KernelSU: shutdown takes 5.3-5.8 s and the disk check on the next boot is clean (#309); nothing is left behind after uninstall (#323).
- Known issues (none blocking this release):
  - Closing the window during boot (#474): the "shutdown through init" path does not take effect on Windows yet, same as 0.49.0. Four closes during boot exited in about 7 s; one waited out the full 26.5 s timeout, and the disk check on the next boot found 0 errors.
  - Ctrl+Up/Down window zoom during boot only responds about 5 seconds after Android finishes booting; there is no 0.49.0 comparison.
  - Esc as the Back key could not be verified with window messages; after rotating to portrait, shared-memory screenshots still return the 1280x720 physical frame, same as 0.49.0.
  - Once, the shutdown after the first headless boot of a freshly created instance hung and fell back to a forced kill (1 in about 70 boots; 10 more tries under the same conditions did not reproduce it).

## 0.46.0 (2026-12-04)

**Conditions**: 720p, 60 Hz, in-game limit 60. Instance A 6 GB / 6 cores, instance B 4 GB / 4 cores. Runs marked "single instance" had only instance A running; in all the others instances A and B were running at the same time, and for about 14 minutes a third instance was running too (cold-starting Star Rail again and again to look into one crash at launch). An everyday-use instance was running only in the second half of Endfield run 3. Graphics quality is the setting checked for the previous release (Star Rail "Custom", Arknights "Medium") and was not checked again in this run; it was not checked for the other games. The full task chains were run this time, nothing was shortened.

| Game · task | Run mode | Frame rate median | P10 | 1% low | Samples | Compared with the previous release |
|---|---|---|---|---|---|---|
| Star Rail · daily | Two instances at once | 53.5 | 34.1 | 18.5 | 17 | 0.45.0 was 48.9 with two instances; 0.44.x was 53.9 single, 0.7% lower, counts as the same |
| Star Rail · Simulated Universe, 15 min (run 1) | Single instance | 56.3 | 51.3 | 20.0 | 29 | 0.45.0 was 53.2 single, 5.8% higher |
| Star Rail · Simulated Universe, 15 min (run 2) | Single instance | 56.9 | 52.1 | 20.0 | 30 | 0.45.0 was 53.2 single, 7.0% higher |
| Endfield · daily (MaaEnd, 14 tasks, run 2, ran to the end) | Two instances at once | 41.6 | 34.8 | 20.0 | 59 | 0.44.x was 42.7 single, 2.6% lower, counts as the same |
| Endfield · daily (run 1, the emulator quit on entering Protocol Space) | Two instances at once | 41.8 | 24.7 | 13.3 | 26 | Only up to the exit, not compared |
| Endfield · daily (run 3, ran to the end) | Single instance | 54.0 | 47.9 | 29.4 | 72 | 0.44.x was 42.7 single, 26.5% higher |
| Arknights · daily | Two instances at once | 60.6 | 45.5 | 34.5 | 34 | 0.45.0 was 59.7, 1.5% higher, counts as the same |
| Arknights · Integrated Strategies, 15 min | Two instances at once | 61.0 | 47.4 | 52.6 | 32 | 0.44.0 was 58.1, 4.99% higher, counts as the same |
| 1999 · daily | Two instances at once | 59.0 | 43.1 | 36.9 | 18 | 0.45.0 smoke test was 53.2; same task list but a different number of battles, not strictly comparable |
| Onmyoji · courtyard / 3 battles | Two instances at once | 60.5 / 58.6, 59.0, 59.1 | Not kept | Not kept | Not kept | 0.45.0 was 41.6 / 53.1, 55.0, 57.7 |

Both single-instance Simulated Universe runs ran into a reset of the test machine's external drive enclosure (once per run, 8–9 system log entries within a few seconds), in the "rest" segment. Both runs came out higher than the previous release, so the reset did not pull them down, and no further run was made. The combat segment, which was not affected: run 2 55.2 / 52.1 / 16.1 (previous release, single instance: 51.8 / 48.7 / 15.7).

In Endfield run 1, while entering Protocol Space, the test machine's GPU reported an error (two `nvlddmkm` entries in the Windows system log), and the emulator then quit with `VK_ERROR_DEVICE_LOST`; instance B (Arknights), running at the same time, was not affected. The graphics part (gfxstream) is the same as in 0.45.0 and 0.44.0. Runs 2 and 3 ran to the end with no errors. Run 3, with a single instance, is 26.5% higher than 0.44.x single, with the combat segment at 53.7 / 48.9 / 29.4 (run 2, two instances: 39.3 / 35.7 / 20.0). Why single and two-instance runs differ this much, and why this is so much higher than the previous release, was not looked into; it is only recorded.

1999 used the same task list as the previous release, but last time the stamina was enough for only 2 battles and this time 5 were fought, so the two numbers are shown side by side with no conclusion.

**Resource use** (measured on the host; guest available memory is inside Android):

| Task | qemu cores (median / max) | qemu private commit (median / max) | GPU 3D | Whole-machine CPU (median / max) | Guest available memory (min / median) |
|---|---|---|---|---|---|
| Star Rail · daily (two instances) | 2.43 / 2.80 | 10.1 / 10.2 GB | 12.3% | 24% / 34% | 1395 / 1471 MB |
| Star Rail · Simulated Universe (single, run 2) | 2.24 / 2.57 | 10.1 / 10.8 GB | 18.1% | 10% / 20% | 738 / 1037 MB |
| Endfield · daily (two instances, run 2) | 3.46 / 4.22 | 9.9 / 10.3 GB | 5.9% | 21% / 39% | 1073 / 1332 MB |
| Endfield · daily (single, run 3) | 3.40 / 4.34 | 9.8 / 10.2 GB | 7.8% | 20% / 36% | 1144 / 1345 MB |
| Arknights · daily (two instances) | 1.28 / 2.10 | 6.2 / 6.3 GB | 1.7% | 17% / 38% | 672 / 731 MB |
| Arknights · Integrated Strategies (two instances) | 1.30 / 1.89 | 6.3 / 6.6 GB | 3.4% | 27% / 58% | 621 / 683 MB |
| 1999 · daily (two instances) | 0.94 / 2.38 | 6.8 / 7.2 GB | 2.7% | 25% / 32% | 1171 / 1460 MB |

Star Rail Simulated Universe run 1: qemu 2.06 / 2.46 cores, private commit 10.1 / 10.7 GB, guest available memory 1430 / 1578 MB. Onmyoji: private commit 6.5 / 7.2 GB.

::: details Segment frame rates and other details

- Star Rail daily (median / P10 / 1% low): starting the game 43.6 / 1.0 / 12.0 (4 samples), Dungeon 53.5 / 46.5 / 18.5 (11 samples). Guest thread snapshot (Dungeon segment): total use 284 / 600%, `Recv Thread` 100%, UnityMain 65%, UnityGfxDeviceW 38%.
- Star Rail Simulated Universe: run 1 starting the game 43.3 / 30.5 / 28.3, the rest 55.7 / 53.0 / 17.2, combat 56.5 / 53.3 / 20.0; run 2 starting the game 50.8 / 48.0 / 15.4, the rest 59.9 / 53.9 / 30.3, combat 55.2 / 52.1 / 16.1.
- Endfield run 2: starting the game 29.3 / 23.2 / 2.1 (2 samples), daily (open world, menus) 43.1 / 32.2 / 14.3 (18 samples), combat (Protocol Space, Trial of Swordmancy) 39.3 / 35.7 / 20.0 (35 samples); run 3: starting the game 30.2 / 23.1 / 4.4 (2 samples), daily 54.8 / 41.0 / 20.0 (17 samples), combat 53.7 / 48.9 / 29.4 (56 samples).
- Arknights daily: Fight 58.3 / 45.5 / 47.6 (9 samples), Infrast 60.8 / 59.8 / 34.5 (18 samples); Integrated Strategies 61.2 / 48.0 / 52.6 (27 samples).
- 1999: collecting the Wilderness 58.5 / 48.5 / 25.2 (4 samples), balanced material farming 53.8 / 33.0 / 40.2 (6 samples).
- Onmyoji: cold start to the login page 175 seconds (172 seconds in the previous release); slowest frame during battles 179 / 127 / 110 ms; outside battles (menus, loading) 47.6.

:::

::: details Functional regression that passed, and known problems

- Whole-package upgrade 0.45.0 → 0.46.0: 306 files in the manifest with 0 mismatches, instance data and config.ini unchanged; the first boot with a window after the upgrade was normal.
- Suites: upgrade, host IME (all 20 channel checks passed), component download, execution bridge (on by default, install and remove), data disk, data verification (1 GiB, 0 wrong bytes): all passed.
- Invariant TSC: on every boot the emulator log confirms that the guest gets an invariant TSC; the guest clock source is tsc, with no "TSC unstable". The test machine runs Windows 11, so the Windows 10 branch cannot be tested here.
- Capture library: the new capture library and the emulator agree on the seqlock. Capturing 30 times a second while the picture keeps changing, about 0.2% of frames are still torn with the default settings, the same as with the old capture library; with the emulator switched to synchronous copying it is 0.
- App installer InstallerX: recovery after an interrupted deployment and the retry of the execution bridge installation after the window opens both passed.
- Star Rail: during one boot the game crashed three times in a row about 6 seconds after launch; after that, 9 more boots and 13 more launches did not show it again. The cause was not found.
- Apart from those two (the Endfield exit after the GPU error and the Star Rail crashes at launch), game restarts, crashes, ANRs and Vulkan errors were all 0, and every shutdown was a normal shutdown.

:::

## 0.45.0 (2026-12-02)

**Conditions**: 720p, 60 Hz, in-game limit 60. Instance A 6 GB / 6 cores, instance B 4 GB / 4 cores. Except where marked "single instance", instances A and B were running at the same time, and one more everyday-use instance was running on the machine. Graphics quality: Star Rail "Custom" (resolution "High", frame rate 60, shadows and so on "High", effects "Medium"), Arknights "Medium"; not checked for the other games. The game part of this release is a shortened version: game smoke tests plus two frame-rate runs (Star Rail daily, Arknights daily), followed by one extra single-instance Star Rail Simulated Universe run.

| Game · task | Run mode | Frame rate median | P10 | 1% low | Samples | Compared with 0.44.x |
|---|---|---|---|---|---|---|
| Star Rail · daily, 15 min | Two instances at once | 48.9 | 37.4 | 15.2 | 17 | No comparable data (see below) |
| Star Rail · Simulated Universe, 15 min | Single instance | 53.2 | Not kept | Not kept | 30 | 0.44.x was 54.1, 1.7% lower, counts as the same |
| Arknights · daily | Two instances at once | 59.7 | 46.4 | 30.3 | 29 | 0.44.0 was 58.1, 2.7% higher, counts as the same |
| Endfield · smoke test, 10 min (only as far as auto-sell, no Protocol Space combat) | Two instances at once | 47.8 | 30.7 | 17.6 | Not kept | Different task, not comparable |
| 1999 · smoke test, 10 min | Two instances at once | 53.2 | 29.2 | 15.2 | 19 | Different task mix, not comparable |
| Onmyoji · courtyard / 3 battles | Two instances at once | 41.6 / 53.1, 55.0, 57.7 | Not kept | Not kept | Not kept | In 0.44.0 the game was locked to 30; in this release battles are no longer locked to 30 |

The Star Rail daily figure of 48.9 was measured with two instances running, and there is no comparable single-instance figure: in the extra single-instance rerun the stamina was already used up, so there was no Dungeon segment, only 6 samples with a median of 42.9, a different scene from the Star Rail daily of 0.44.x (mostly Dungeon). So this item is recorded as it is, with no "worse" or "the same" conclusion. In the same run the Dungeon segment had a median of 48.0 (P10 41.8), no runs of frames over 100 ms, and no restarts or stutter.

**Resource use** (measured on the host; guest available memory is inside Android):

| Task | qemu cores (median / max) | qemu private commit (median / max) | GPU 3D | Whole-machine CPU (median / max) | Guest available memory (min / median) |
|---|---|---|---|---|---|
| Star Rail · daily (two instances) | 2.53 / 2.88 | 10.05 / 10.12 GB | 9.8% | 27% / 37% | 1450 / 1529 MB |
| Star Rail · Simulated Universe (single) | 2.58 / 2.92 | 10.2 / 11.0 GB | 11.3% | 15% (median) | 759 / 1039 MB |
| Arknights · daily (two instances) | 1.1 / 1.92 | 6.14 / 6.41 GB | 1.2% | 27% / 43% | 740 / 826 MB |

In the Simulated Universe run guest available memory was lower than in 0.44.x (1379 / 1541 MB); there was no stutter or ANR, so it is only noted. Endfield smoke test: qemu 2.84 / 4.23 cores, private commit 9.75 / 9.91 GB, guest available memory minimum 1139 MB. 1999 smoke test: private commit 7.03 / 8.02 GB, guest available memory minimum 1204 MB. Onmyoji: private commit 5.9–6.4 GB. There were no USB enclosure resets on the E: drive during the whole regression.

::: details Simulated Universe segments and other details

- Star Rail Simulated Universe (single instance, median / P10 / 1% low): starting the game 57.3 / 29.2 / 30.3, the rest 54.3 / 49.8 / 15.2, combat 51.8 / 48.7 / 15.7.
- Star Rail daily (two instances, median / P10 / 1% low): starting the game 50.7 / 25.7 / 20.0, Dungeon 48.0 / 41.8 / 14.3, BattlePass 55.1 (few samples). Guest thread snapshot (Dungeon segment): total use 216 / 600%, UnityMain 96%, UnityGfxDeviceW 36%.
- Arknights segments (few samples, for reference only): Fight 57.6 / 46.4 / 42.9 (6 samples), Infrast 60.5 / 57.7 / 30.3 (16 samples).
- Onmyoji: cold start to the login page 172 seconds (171 seconds in 0.44.0); slowest frame during battles 179 / 226 / 125 ms.
- During the single-instance Simulated Universe run, instance B and the other test instances were off, and only one idle instance was open; the lowest free host memory was 21.3 GB.

:::

::: details Functional regression that passed

- Whole-package upgrade 0.44.1 → 0.45.0: 304 files in the manifest with 0 mismatches, instance data and config.ini unchanged; the first boot after the upgrade did not trigger an extra cold start.
- Suites: upgrade, host IME (official signature, all 20 channel checks passed), execution bridge (on by default, install and remove), data disk (grow, shrinking refused), data verification (1 GiB, 0 wrong bytes).
- Game smoke tests: Star Rail daily, Arknights daily, 1999 and Onmyoji passed; in the Endfield smoke test one MaaEnd item (`DijiangRewards`) failed, which is a node failure of the automation tool; the emulator log has no errors. Game restarts, crashes, ANRs and Vulkan errors were all 0, and every shutdown was a normal shutdown.
- Emulator log of every boot: no FATAL, no false hang-detection reports, no VK_ERROR or DEVICE_LOST; no new crash dumps.
- Disk reclaim: after the guest wrote and deleted data, the overlay's use fell lower than before the write; automatic reclaim after boot; normal shutdown.
- Hang detection gave no false reports; `adb root` / `unroot` succeeded 3 times each.
- Portrait instances: an app that declares landscape only turns the window to landscape; boot screen, window and screenshot orientation are correct.
- The title bar follows the theme; buttons are greyed out between boot and ready, and usable once ready.
- KernelSU start and stop: shutdown with the module takes 4.5–5.1 seconds and is normal, and the disk check at the next boot is clean.
- A new instance's language and time zone follow the host, and values changed by hand afterwards are not changed back; an old instance keeps its time zone after the upgrade.
- App installer: Play Store install, in-game update, interruption recovery and keeping the stock installer all passed.
- Manager: the three header entries, problem reports, the components dialog, the three sound modes, the English UI and narrow windows passed.

Not run: the suite item that downloads the whole package (about 1.5 GB over the network), the full task chains for Star Rail and Endfield, and items that need a real mouse and keyboard or human ears (tray icon, title bar hover colours, actual sound).

:::

::: details Known issues that do not block the release

- [#416](https://github.com/ModAVD/ModAVD/issues/416): when the execution bridge update restarts the instance, a window on a second monitor first jumps to the main monitor and ends up not in its original place.
- [#417](https://github.com/ModAVD/ModAVD/issues/417): the next boot after removing KernelSU (`uninstall --purge`) runs a disk check and replays the journal.
- [#418](https://github.com/ModAVD/ModAVD/issues/418): when the installer is pending recovery, the guest cannot come back after its own `reboot`.
- [#419](https://github.com/ModAVD/ModAVD/issues/419): shutting down through the manager API during the execution bridge restart does not return "busy", and when adb is offline it waits about 22 seconds before falling back to a forced shutdown.
- [#420](https://github.com/ModAVD/ModAVD/issues/420): the host time zone W. Europe Standard Time is mapped to Europe/Berlin instead of Europe/Stockholm.
- [#421](https://github.com/ModAVD/ModAVD/issues/421): the window of a portrait instance is landscape at boot and only turns to portrait after about 17 seconds.
- [#422](https://github.com/ModAVD/ModAVD/issues/422): after "Exit" from the tray, the manager window stays open and shows "the background service is not responding".
- [#423](https://github.com/ModAVD/ModAVD/issues/423): five small problems in the regression suite itself (tool issues, no effect on the product).

:::

## 0.44.1 (2026-11-30)

The emulator was not rebuilt for this release; it is byte for byte the same as 0.44.0, and only the manager, the IME, the capture library and the KernelSU module changed. The game items did not have to be run; below are the ones that were run.

**Conditions**: instance A, 720p, 60 Hz, in-game limit 60, 6 GB / 6 cores. Graphics quality is taken from the single-instance rerun that morning (Star Rail "High", Endfield "Medium"); it was not checked again in this run. **The host froze twice during the regression (the everyday-use instance and the test instances hung at the same time, unrelated to this release)**, and whole-machine CPU was also high (median 75–77%), so these two items are for reference only; the 0.44.x baseline is the single-instance rerun of the morning of 11-30 in the 0.44.0 section.

| Game · task | Frame rate median | P10 | 1% low | Samples |
|---|---|---|---|---|
| Star Rail · daily | 48.0 | 26.9 | 15.2 | 13 |
| Endfield · daily (14 MaaEnd items) | 44.5 | 32.5 | 18.5 | 42 |

The Star Rail Simulated Universe and Arknights daily runs were interrupted by the host freeze and do not count; 1999 and Onmyoji were not run.

**Resource use**:

| Task | qemu cores (median / max) | qemu private commit (median / max) | GPU 3D | Whole-machine CPU (median / max) | Guest available memory (min / median) |
|---|---|---|---|---|---|
| Star Rail · daily | 2.70 / 3.00 | 10.1 / 10.2 GB | 12.7% | 77% / 96% | 1541 / 1636 MB |
| Endfield · daily | 3.41 / 4.71 | 9.8 / 10.1 GB | 5.7% | 75% / 93% | 1086 / 1225 MB |

::: details Regression results and known issues

- Passed: whole-package upgrade from 0.44.0 to 0.44.1 (manifest check passed, config.ini unchanged); the suite's upgrade and host IME items (all 20 channel checks passed); the three frame-rate modes (config written as 45, becomes 30 after boot); KernelSU import checks, enabling, status display and normal shutdown after enabling (9.7 seconds).
- Endfield segments (median / P10 / 1% low): daily (open world, menus) 47.8 / 30.7 / 16.9, combat (Protocol Space, Trial of Swordmancy) 43.0 / 36.7 / 18.5, starting the game 26.9 / 22.5 / 1.7 (3 samples).
- Failed: full removal of KernelSU does not clean up completely ([#323](https://github.com/ModAVD/ModAVD/issues/323), P2, no data loss).
- Not run on a device: the shutdown fix in the new KernelSU module version (its download address only exists after the release); a contributor verified a candidate module with the same hash in the module's repository.

:::

## 0.44.0 (2026-11-29)

**Conditions**: there are two sets of numbers under different conditions; read them separately.

- **Single-instance rerun on the morning of 11-30**: instance A, 720p, 60 Hz, in-game limit 60, 6 GB / 6 cores, only this one test instance open on the machine, whole-machine CPU 2–12% before each run. Graphics quality: Star Rail "High", frame rate 60 (the game shows "Custom"), Endfield "Medium" (default).
- **Release regression of 11-29**: instance B, 720p, 60 Hz, 4 GB / 4 cores, with 2–3 test instances open at the same time; graphics quality not kept.

| Game · task | Source | Frame rate median | P10 | 1% low | Samples |
|---|---|---|---|---|---|
| Star Rail · daily | Single-instance rerun | 53.9 | 39.8 | 15.2 | 11 |
| Star Rail · Simulated Universe, 15 min | Single-instance rerun | 54.1 | 47.9 | 16.1 | 31 |
| Endfield · daily (MaaEnd, about 26 min of Protocol Space combat) | Single-instance rerun | 42.7 | 38.3 | 20.0 | 79 |
| Arknights · Integrated Strategies, 15 min | Release regression | 58.1 | Not kept | Not kept | 32 |

**Resource use** (single-instance rerun, measured on the host):

| Task | qemu cores (median / max) | qemu private commit (median / max) | GPU 3D | Guest available memory (min / median) |
|---|---|---|---|---|
| Star Rail · daily | 1.99 / 2.99 | 8.0 / 10.6 GB | 12.9% | 1513 / 1849 MB |
| Star Rail · Simulated Universe | 2.58 / 2.95 | 10.1 / 10.8 GB | 13.3% | 1379 / 1541 MB |
| Endfield · daily | 3.49 / 4.32 | 9.8 / 9.9 GB | 6.6% | 1035 / 1322 MB |

::: details Per-scene data, the other games of 11-29, known issues

- Star Rail daily: 60–62 when standing or in menus, 47–54 in combat. Only 11 samples, because the stamina had already been used up that day and only a little Dungeon was played.
- Star Rail Simulated Universe: the first run (53.2) hit a reset of the host's E: drive USB enclosure, so it was rerun (54.1) and the rerun counts; the two are almost the same. Guest thread snapshots: UnityMain 72–96%, and the guest used only 2–3 of its 6 cores in total.
- Endfield: 41–50 while doing dailies in the open world; Protocol Space combat (most of the samples) stays at 38–41 with a 1% low of 20. qemu used 3.3–4.3 cores and GPU 3D was only 6–8%, so the GPU is not the bottleneck.
- Release regression of 11-29, instance B (4 GB / 4 cores, 720p, 60 Hz):
  - 1999 · M9A regular battles: 29.5 (9 samples; stamina was short, so after eating candy 5 battles in 2.7 minutes; the first run was 28.6 with only 7 samples).
  - Onmyoji: courtyard 30.5, three Soul battles 30.1 / 30.0 / 30.2, slowest frame during battles 179 / 163 / 136 ms; cold start to the login page 171 seconds; the game is locked to 30 fps.
  - Arknights: qemu private commit over 12 minutes 5745 → 5709 MB, no growth.
- Endfield on 11-29 (instance A was 1080p and 45 Hz that day, the game locked to 30): suite daily 30.3 (32 samples); qemu private commit 8300 MB at the Star Rail title screen and 10108 MB in the Endfield open world after about 3 minutes. The resolution and refresh rate differ, so these are not compared with the 720p / 60 Hz numbers above.
- The 60 fps special run of 11-29 (Endfield on instance A at 1080p, refresh rate set to 60 Hz, graphics quality "Medium (default)", frame rate 60; 1999 on instance B at 720p and 60 Hz, graphics quality not kept): Endfield open world 59.9 / 59.8 fps, 1999 main screen 60.0 / 59.9 fps, each with one frame over 100 ms; Endfield suite steady segment 61.5–62.1. **The Star Rail frame-rate data of 11-29 is not listed: the settings screenshot in that run shows resolution, reflection, scene detail, effects and more at "Very low", so the data does not represent normal quality; the Star Rail title-screen data from the same day's regression did not record the quality level either.**
- Regression passed: whole-package upgrade 0.43.0 → 0.44.0 (304 files in the manifest, 0 mismatches), and the first boot after the upgrade installed the execution bridge and InstallerX in a single cold start; the suite's upgrade, host IME, data disk, data verification and execution bridge items; game smoke tests for Arknights, 1999, Onmyoji and Endfield; the emulator log of every boot has no FATAL, hang or Vulkan errors.
- Known issues: right after the guest restarts itself, an immediate shutdown falls back to a forced shutdown ([#320](https://github.com/ModAVD/ModAVD/issues/320), already present in 0.43.0); the execution bridge `install -Reboot` sometimes exits with code 4 ([#248](https://github.com/ModAVD/ModAVD/issues/248)); full removal of KernelSU does not clean up completely ([#323](https://github.com/ModAVD/ModAVD/issues/323)).

:::

## 0.43.0 (2026-11-21)

**Conditions**: the game items used the first candidate package (the one released was the fifth; the differences between them do not touch these games), the SDK was still being rebuilt while measuring, and Arknights and 1999 were also run at the same time, so the frame rates of this release are **an order of magnitude only**. Instance A: 720p, refresh rate not kept (normally 1080p, temporarily set to 720p for Star Rail and Endfield); instance B: 720p, normally 24 Hz, temporarily set to 60 Hz while running games. Memory and cores, and graphics quality, not kept. Before the run whole-machine CPU was 12% and free physical memory 21.9 GB.

| Game · task | Frame rate median | Samples | Notes |
|---|---|---|---|
| Arknights · MAA daily | 57.6 | 32 | Instance B, 60 Hz; steady segment qemu about 1.7–2.1 cores |
| Endfield · 4 MaaEnd items | 24.0 | 14 | Instance A, 720p; qemu 2.9–7.0 cores |
| 1999 · M9A regular battles | 28.4 | 7 | Instance B |
| Onmyoji · courtyard | 30.5 | Not kept | 3 battles 30.1 / 30.2 / 30.2, outside battles 29.2; the game is locked to 30 |

P10, 1% low, qemu private commit and guest available memory (except for Onmyoji) were not kept.

::: details Star Rail, regression results, known issues

- Star Rail title screen, 60-second frame interval (instance A, 1080p, refresh rate and graphics quality not kept): 21.5 fps, median frame interval 44.5 ms, p95 66.8 ms, no frames over 100 ms. Whole-machine CPU was 27.9% during that minute. The Star Rail daily task item (SRC) could not be completed because of a problem with the test account's environment, so its 30.2 is not used as data.
- Onmyoji: resident game memory 2132 → 2305 MB, available memory 1214 → 1187 MB.
- Passed: whole-package upgrade 0.42.0 → 0.43.0; the suite's data verification, upgrade, execution bridge default, data disk, host IME and fetch-components items; no FATAL or hang in the emulator log; highlight disappearing after maximising, the rotate button, portrait instances (landscape boot, headless, DPI, changing back to landscape), portrait thumbnail orientation and shared-memory thumbnails; batch create, clone, language and time zone reading; follow-up checks: thumbnails keep refreshing after losing focus, and MAA and MaaFramework connected to one instance together, 40 times each with 0 failures.
- Failed: 1999's M9A regular battles (probably a task chain or stamina problem); Star Rail (environment problem); the Endfield daily rewards item (a known problem of the automation tool). The regression found and fixed 5 release-blocking problems (rotation, boot animation, portrait thumbnails and so on).
- Known issues: [#248](https://github.com/ModAVD/ModAVD/issues/248) the execution bridge `install -Reboot` sometimes exits with code 4; [#249](https://github.com/ModAVD/ModAVD/issues/249) when rotating back and forth the window shrinks 1–2 pixels each time; [#250](https://github.com/ModAVD/ModAVD/issues/250) the window name read by UI automation is sometimes "Emulator".

:::

## 0.42.0 (2026-11-17)

**Conditions**: instance A: 1080p with a window, 6 GB / 6 cores, 45 Hz (temporarily set to 720p for Star Rail and Endfield); instance B: 720p with a window, 4 GB / 4 cores, normally 24 Hz, temporarily set to 60 Hz when Arknights and 1999 were rerun. Graphics quality was recorded only for Endfield ("Medium", in-game limit 30), and not kept for the others. One more test instance was open on the machine, and the lowest free physical memory was 11.6 GB. Resource use (qemu cores, private commit, GPU, guest memory) was not kept.

| Game · task | Frame rate median | Samples | Notes |
|---|---|---|---|
| Arknights · MAA | 57.1 | 31 | Instance B, 60 Hz; 0 errors |
| 1999 · M9A regular battles | 28.8 | 12 | 7 battles in 3.4 minutes |
| Endfield · MaaEnd | 18.9 | 13 | 0.41.1 on the same instance was 22.2 (11 samples); without the first sample the two runs are 20.5 vs 21.0, 2% apart, because the two runs spent different amounts of time in each segment, so it is not judged a regression |

::: details Star Rail, regression results, known issues

- Star Rail title screen, 60-second frame interval (instance A, 1080p, 45 Hz, graphics quality not kept): 22.7 fps, median frame interval 44.4 ms, p95 66.6 ms; 0.41.1 was 44.5 ms.
- Arknights in the 24 Hz run had a median of 23.5, which is limited by the instance's refresh-rate setting and is not a 0.42.0 number. The 1999 in-game 60-second frame interval at 24 Hz was 23.5 fps, likewise limited by the setting. Onmyoji did not get into the game (login page; the game said a new engine version was downloading in the background), so there is no frame rate. The Star Rail daily task item could not be completed because of a problem with the test account's environment.
- Passed: the suite's data verification, upgrade (0.41.1 → 0.42.0), execution bridge default, data disk, host IME and fetch-components items; the execution bridge item exited with code 4 the first time and passed 11 reruns; both test roots were upgraded from 0.41.1 by range (17 files downloaded, 37.9% of the whole package); the launch arguments and the volume button for sound on and off; the screenshot button; the "actual frame rate" section of the problem report; no crash at the Star Rail title screen or in 1999; no fatal or hang in the emulator log; normal shutdown.
- Known issues: a leftover adb blocked package replacement (P3); an ERROR line from `wglReleasePbufferDC` at every boot (P3); the window name read by UI automation is sometimes "Emulator" (P3, later [#250](https://github.com/ModAVD/ModAVD/issues/250)); the execution bridge sometimes exits with code 4 (later [#248](https://github.com/ModAVD/ModAVD/issues/248)).

:::

## 0.41.1 (2026-11-16)

**Conditions**: instance A, 1080p with a window, 6 GB / 6 cores, 45 Hz. Before the run whole-machine CPU was about 6.5% and free physical memory 23.9 GB; at 14:07 three qemu processes were open at once, CPU 28.9% and free physical memory 12.2 GB. This release has only the frame interval at the Star Rail title screen, with no game task frame rate and no resource-use data.

| Scene | Frame rate | Median frame interval | p95 | Notes |
|---|---|---|---|---|
| Star Rail title screen, 60 seconds | 21.5 fps | 44.5 ms | 66.8 ms | 1371 frames, none over 100 ms; graphics quality not kept |

::: details Regression results

- Passed: upgrade to 0.41.1 (preparing by range took only 19.9 MB, 6.6% of the whole package); boot no longer goes "desktop, then black screen again"; no taskbar; the display-mode preset in the boot log, written back by the guard within about 1 second after a simulated crash; no SIGSEGV on the way to the Star Rail title screen; the "actual frame rate" section of the problem report; no fatal in the emulator log; normal shutdown in 12.0 seconds; the suite's data verification, upgrade, execution bridge default, execution bridge, data disk, host IME and fetch-components items; creating an instance with 8 GB / 4 cores / 1080p; a cold start no longer shows "desktop, then boot animation again".
- Not done: the first boot of a newly created instance, resolutions other than 1080p, the Star Rail Bilibili server.
- No known issues are listed in this release's results.

:::

## 0.41.0 (2026-11-15)

**Conditions**: an instance on one test root, 720p, 60 Hz, headless, one at a time (later the other test root also had one open); each item was measured for only 1–1.5 minutes with 3 samples, on a title screen or an update prompt rather than a task loop, so treat it as reference. One everyday-use instance was running on the host, with 6.8–24.7 GB of free physical memory. Graphics quality, memory and cores, and resource use were not kept.

| Game · screen | Frame rate median | 1% low | GPU 3D (median / max) | Notes |
|---|---|---|---|---|
| 1999 · title screen | 61.9 | 50.0 | 4.6% / 5.1% | |
| Arknights · title screen | 62.0 | 58.8 | 3.1% / 3.4% | The instance with a window did not reach the title screen and stayed at "Getting updates…" |
| Honkai Impact 3rd · up to the resource download prompt | 61.7 | 37.0 | 3.8% / 4.3% | |
| Star Rail (normal mode) · up to the version update prompt | 30.4 | 27.8 | 8.2% / 8.8% | Game locked to 30 |
| World of Airports · with a window | 30.4 | 28.6 | 1.2% / 2.7% | Game locked to 30 |

::: details Regression results and known issues

- Passed: upgrade from 0.40.3 (preparing by range took only 18 files, 38.2% of the whole package; a manual overwrite upgrade also passed); 5 headless boots (13.5–18.1 seconds) and normal shutdowns in 5.9–10.3 seconds; a picture and touch on an instance with a window; the title bar maximise and restore buttons; creating an instance (6 GB / 6 cores, 1080p, data disk grown to 256 GB automatically); the instance still boots when the shared-memory screenshot is held and the resolution is changed; the capture library's key and text interfaces; four games with no crash, no device loss and no black frames; the suite's data verification, upgrade, execution bridge default, execution bridge, data disk, host IME and fetch-components items; privacy scan with 0 failures.
- Failed: recording the clock source at boot (unreadable in all 5 boots; reading it in the guest needs root).
- Known issues: the Arknights instance with a window stayed at "Getting updates…" and the cause was not found; Honkai Impact 3rd stayed at the opening logo for 3 minutes on its first launch (not reproduced); one `Compose target is null` line at shutdown in the execution bridge item; the emulator watched at shutdown lingers 15–20 seconds longer (an old problem).
- Not tested: booting through AUTO-MAS, real downloads, clicking "Update" in the manager window, Endfield and Onmyoji (not installed on the test machine).

:::

## 0.40.3 (2026-11-14)

**Conditions**: a newly created instance, headless, 720p, 60 Hz, 4 GB / 4 cores. No frame-rate or resource-use data, only the functional regression.

- Passed: creating an instance took 185 seconds and the data disk was grown to 256 GB automatically; a new instance's language and time zone follow the host (en-US, Europe/Berlin); capture library key and text input; clicking "Update" in the manager (with a fake 0.40.4 package) hands over to the command line after confirmation, the two instances are stopped, and the version is correct after the update; starting the manager 6 times in a row exits automatically each time without a pop-up; the Defender detection count is the same before and after; the final package has 304 files with 0 differences.
- Known issue: an older manager had "Update" blocked by `modavd.exe` while an instance was open; see ModAVDManager#164 for the fix.

## 0.40.2 (2026-11-13)

**Conditions**: headless, 720p, 60 Hz, 6 GB / 4 cores. No frame-rate or resource-use data, only the functional regression.

- Passed: `update install` took 1.1 seconds with 304 files and 0 differences; an old 64 GB data disk was grown to 256 GB automatically; boot 15.7 seconds, 39.0 seconds in total.

## 0.40.1 (2026-11-12)

**Conditions**: headless, 720p, 60 Hz, 4 GB / 4 cores. No frame-rate or resource-use data, only scattered functional records.

- Passed: upgraded with the command-line `update install` that ships with 0.40.0, the package has 304 files with 0 differences; a new instance booted in 27.3 seconds; MaaCore connected in 3.9 seconds with 0 screenshot failures; preparing by range took only 19.5 MB, 6.5% of the whole package.

## 0.40.0 (2026-11-12)

**Conditions**: one headless and one with a window, 720p (the disk-growth item used a temporary 6 GB / 6-core 1080p instance), 60 Hz, 6 GB / 4 cores. At most 2 test instances at a time, and free host physical memory was 24–31 GB. The frame rates are 1–4 samples of static or menu screens, for reference only; there is no P10, and graphics quality and resource use were not kept.

| Game · screen | Frame rate median | 1% low | Samples | GPU 3D |
|---|---|---|---|---|
| Arknights · title screen | 60.6 | 58.8 | 2 | 1.5% |
| Arknights · title screen, instance set to 45 fps | 45.8 | 43.5 | 2 | 1.1% |
| 1999 · title screen | 61.6 | 52.6 | 2 | 4.4% |
| Star Rail (normal mode) · version update prompt | 30.4 | 24.7 | 2 | 6.9% |
| Honkai Impact 3rd · resource download prompt | 53.9 | 31.9 | 2 | 1.2% |
| World of Airports · airport | 29.1 | 23.9 | 4 | 1.4% |

::: details Regression results and known issues

- Passed: update by range (113 MB fetched, 37.7% of the 301 MB package); upgrade; start and shutdown (headless 28–37 seconds in total, with a window 37–45 seconds, normal shutdown 4.7–10 seconds); window touch; safe shutdown; boss key; frame-rate setting 1–60 (61 refused); the Arknights download disk (15317 MB, about 91 MiB/s); automatic disk growth and a given size; cold start of five games; the capture library's five MaaCore tasks in 11.1 minutes; the suite's execution bridge default, execution bridge, data disk, fetch-components and host IME items (all 20 channel checks passed); privacy scan with 0 failures.
- Not tested: real logout / restart / shutdown; automatic disk growth through AUTO-MAS; real downloads; the manager window; Endfield and Onmyoji.
- Known issues (not blocking): a new instance takes 5.3–5.5 GB and the cause was not found (P3); once after MaaCore finished, `modavd stop` fell back to the forced path (P3); the Bluetooth process crashes 3–4 times at every boot.

:::

## 0.39.1 (2026-11-10)

**Conditions**: headless, 720p, 60 Hz, 6 GB / 4 cores, one instance only. Host: Windows 11 25H2 (26200), Ryzen 9 7950X3D, 63 GB of memory, RTX 4070 SUPER plus an AMD integrated GPU. The frame rates are short samples (6 samples); graphics quality and resource use were not kept.

| Game | Frame rate median | 1% low | Samples | GPU 3D (median / max) |
|---|---|---|---|---|
| Arknights | 62.0 | 58.8 | 6 | 1.9% / 2.1% |
| World of Airports | 30.4 (game locked to 30) | 29.4 | 6 | 2.2% / 3.0% |

Crashes, ANRs, DEVICE_LOST and VK_ERROR were all 0.

- Passed: `update install` (304 files staged, 20 seconds of staging plus 2.3 seconds of installing); boot, execution bridge verification, the host IME as default; normal shutdown in 8.0 seconds; the suite's fetch-components (23 seconds), execution bridge default, data disk, upgrade (0.39.0 → 0.39.1, data kept) and host IME (all 20 channel checks passed) items; three builds of the manager with the same hash, no Defender findings.
- This release has no results summary and no list of known issues.

## 0.39.0 (2026-11-08)

**Conditions**: one instance open on each of the two test roots, one headless (6 GB / 6 cores) and one with a window (6 GB / 4 cores), 720p, Arknights at 60 fps and World of Airports locked to 30; one more test instance was open at the same time, host CPU averaged 68% (a single point at 04:16), free physical memory 14–25 GB. The frame rates are short samples of the main screen or a scene; there is no P10, and graphics quality and resource use were not kept.

| Game · scene | Frame rate median | 1% low | Samples | GPU 3D |
|---|---|---|---|---|
| Arknights · main screen and base | 59.8 | 47.6 | 28 | Median 1.5%, max 7.3% |
| World of Airports · Innsbruck airport | 30.4 | 27.8 | 22 (a 13-minute rerun) | Not kept |

::: details Regression results and known issues

- Passed: upgrades from 0.38.2 / 0.38.1 / 0.38.0 (including the suite's upgrade item); the start and shutdown main path (headless 42–48 seconds in total, with a window 44 seconds, normal shutdown 5–8 seconds); disk read and write data verification with 0 wrong bytes; the 12.8 GB Arknights whole-package download (all md5 correct); temporary cache cleanup; World of Airports reaching the airport (4 VK_ERROR_DEVICE_LOST before the fix); the GLES 3.2 switch; MAA, capture library and MaaFramework screenshots and clicks; GuestAngle smoke test; the suite's execution bridge default, execution bridge, data disk, host IME (20 checks) and fetch-components items; disk compaction; privacy scan with 0 failures; a real update from GitHub after publishing. Extra runs: cold starts of Honkai Impact 3rd, 1999 and Star Rail (normal mode).
- Not run: Onmyoji, Endfield, hard kill, the manager UI, a real Mirror Chan download.
- Known issues: [#89](https://github.com/ModAVD/ModAVD/issues/89) Arknights re-downloads the whole package (P2, the data on disk is correct); Star Rail crashes at startup in the default compatibility mode (GLES) on first install (P2, an old problem); [#2](https://github.com/ModAVD/ModAVD/issues/2) `disk trim` does not reclaim.

:::

## 0.38.2 (2026-11-06)

This release was only repackaged; the emulator is the same as 0.38.1, so only the changed parts were tested. There is no frame-rate or resource-use data. **Conditions**: instance 6 GB / 6 cores / 64 GB data disk / 1080p, at most two at a time, free host physical memory 24–31 GB.

- Timings: creating 223 seconds, boot 38 seconds, normal shutdown 6.3 seconds; `stop --all` 6.0 seconds for one and 6.6 seconds for two; boot after the upgrade 69 seconds.
- Passed: fetching components (a new root starting empty; the command line installed adb and the system image in 37 seconds); the Google Play Store component (1.41 GB downloaded in 32 seconds, five files identical one by one); the smoke test (create, headless boot, execution bridge verification, host IME as default, normal shutdown); installing and uninstalling through the Play Store; upgrade from 0.38.1 (5 seconds, data identical KB by KB) and from 0.38.0 (the suite's upgrade item 389 seconds, disk grown to full, execution bridge installed automatically); no leftover processes after `stop --all`; diagnostic mode; no user name, computer name or path in `report-config` and `collect-info`; the package contents compared with 0.38.1 differ only by six removed script files, and the privacy scan had 0 failures; after publishing, a real download from GitHub of 279.2 MB in 15 seconds.
- Not run: the Mirror Chan download (needs a CDK), the manager UI (only the command line was used), a boot with a window, a real Mac.
- Known issues: diagnostic mode gives a false alarm when `sdk\platform-tools` is a link (P3); `report-config` lists the IME and a launcher app on old instances as games (P3); the guest time zone is GMT, one hour behind the host (earlier releases were not checked).

## 0.38.1 (2026-11-05)

There are only smoke-test and upgrade records, with no summary conclusion and no frame-rate or resource-use data. **Conditions**: instance 6 GB / 6 cores / 64 GB data disk / 1080p / 60 fps, a single instance.

- Passed: creating an instance with the 0.38.1 package took 178 seconds, boot 33 seconds, screen 1920×1080, execution bridge installed, normal shutdown 6.3 seconds; after upgrading from 0.38.0 the boot was normal and the normal shutdown took 5.1 seconds; fetching components (the command line installed two items in 43 seconds).
- No result: the from-scratch test on a laptop (only the steps were written).

## 0.38.0 (2026-11-05)

**Conditions**: one instance open on each of the two test roots, plus an everyday-use instance on the host; new instances default to 1080p. The frame rates are summary values after each item was judged, with no P10; the refresh rate, in-game limit, graphics quality and memory and cores were mostly not kept (the Arknights instance was 6 GB / 4 cores). While the Onmyoji courtyard was measured the processor performance peaked at 116%, and 118% for Endfield, with turbo on.

| Game · task | Frame rate median | Samples | Notes |
|---|---|---|---|
| Onmyoji · courtyard | 59.7 | Not kept | Three Soul battles 57.8 / 58.4 / 58.2, outside battles 44.5 (slowest frame 1513 ms) |
| Arknights · MAA start screen and Integrated Strategies | 59.3 | 3 | The driver did not pass (the game was stuck at "Getting updates…"), so the frame rate only counts as meeting the bar |
| 1999 · lobby | 60.2 / 61.0 | 2 | Loading screen 44.6 / 45.0; regular battles 54.7 (8 samples) |
| Star Rail · Simulated Universe, 15 min | 42.8 | 34 | Other instances were open on the machine; the previous release measured alone on the same instance that morning was 43.0 |
| Endfield · MaaEnd visit friends, base, daily rewards | 34.7 | 11 | |

::: details Baseline, regression results and known issues

- Comparison with the previous release (0.37.0): Onmyoji courtyard 59.7 vs 53.9, Arknights 59.3 vs 36.2, 1999 battles 54.7 vs 58.1, Star Rail 42.8 vs 48.2, Endfield 34.7 vs 25.4. The 0.37.0 baseline was measured with turbo off and this release with turbo on, so the conditions differ and the comparison is for reference only; for Star Rail, two runs of the same release already differ by 13–22%.
- Resource use: in the Arknights monitor lines qemu used 2.67 / 1.92 cores and GPU 3D was 3.7% / 2.0%; in the 1999 lobby qemu used about 1.1 cores and GPU 3D was 2.4–4.9%. The rest was not kept.
- On the day of the 11-05 regression the USB enclosure of the E: drive reported resets (15:47–16:02), which affected boot speed in that period; none appeared after the computer was restarted.
- Passed: per-app proxy; the 1080p default for new instances and cancelling a creation in progress; the window title uses the instance name, and safe shutdown by clicking × in 6.8 seconds; data disk compaction (busy states while booting and compacting, hard links and symbolic links refused); the overlay's backing path is rewritten automatically after the root is moved; replacing the package is refused while an instance is open; execution bridge install and remove, data disk creation and growth, host IME 20 checks; upgrade from 0.37.1 (disk 64 → 80 GB, execution bridge installed automatically); H.264 and VP9 decoding verified frame by frame; the gfxstream sync comparison tests all passed; the start and shutdown main path.
- Failed or not done: the Arknights MAA driver did not pass; of the 4 MaaEnd items for Endfield 3 succeeded (the failing daily rewards is a known problem of the automation tool); FAT32 / exFAT disk creation was tested only on NTFS.
- Known issues: replacing the package right after shutdown is wrongly judged as in use (P2, ModAVDManager#77 has a fix); [#89](https://github.com/ModAVD/ModAVD/issues/89) Arknights re-downloads the whole package; after a snapshot load the decoder produces no frames and the guest timer sometimes stops.

:::
