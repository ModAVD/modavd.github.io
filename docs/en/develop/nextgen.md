# Moving to the next-generation official emulator (preview)

::: info Where it stands
Work started on 2026-12-13. 0.51.0 (12-15) shipped the first preview; 0.52.0 (12-16) moved new-engine instances to the Google Play release system image, with the root ModAVD needs at boot now coming from the bundled KernelSU. The task list up to 1.0 is in the pinned [ModAVD#576](https://github.com/ModAVD/ModAVD/issues/576); the early investigation is in [ModAVD#299](https://github.com/ModAVD/ModAVD/issues/299). "What we found" below is from before work started; where it has gone stale, #576 wins.
:::

Google has put "Next Generation Android Emulator (Preview)" in the emulator's [changelog](https://developer.android.com/studio/releases/emulator). This page writes how it differs from the classic engine we use now, what we have found, how we plan to move, and what is still open.

## What the new-generation engine is {#what}

- Moves from the old QEMU 2 branch to upstream QEMU 11;
- The engine and the interface are split into several processes: qemu only runs the guest, the window is drawn by a separate Fishtank program, and the network is handed to netsimd;
- API 37 and above images use virtio-gpu plus gfxstream; GLES by default goes through ANGLE into Vulkan inside the guest first (GuestAngle), no longer through GLES translation on the host.

```mermaid
flowchart LR
  subgraph classic["The classic engine (what ModAVD uses now)"]
    direction TB
    CL["emulator.exe<br/>the launcher"] --> CQ["qemu-system-x86_64<br/>QEMU 2 branch<br/>window and gfxstream are both in this process"]
  end
  subgraph next["The new-generation engine (preview)"]
    direction TB
    NL["emulator.exe<br/>the launcher"] --> NQ["qemu-system-x86_64<br/>QEMU 11 + the goldfish plugin<br/>+ gfxstream"]
    NL --> NF["fishtank.exe<br/>the window"]
    NL --> NN["netsimd<br/>the network"]
  end
```

It is still only a preview: it is used by default only for phone devices with API 37.0 or above, started from Android Studio Canary; existing devices keep running on the classic engine, and the classic engine has no end-of-life date.

## What we have found {#findings}

- **The source is public and can be built yourself**: QEMU is on the `emu-main-next-v11.0` branch of `platform/external/qemu`, the launcher and the Android-related plugins are on the `emu-main-next` branch of `platform/hardware/generic/goldfish`, and gfxstream is the same branch as the classic engine. The build has moved to Bazel, with Windows in the build targets. We have built it; see [Building from source](./build#next).
- **Switching existing instances over means wiping data**: when the launcher sees that an instance last used the classic engine, it sends it back to the classic engine, unless the data is wiped.
- **No shared memory for screenshots**: MAA, MaaFramework and AUTO-MAS all rely on it for screenshots (see [Graphics and screenshots](./graphics)). In the new engine, the related command line options only have help text left; the shared memory cannot be found in any of the four main programs.
- **The manager cannot start new-engine instances now**: recognizing whether an instance is a custom build, finding the process, finding the window and shutting down are all written for the classic engine.
- **No benefit on memory**: guest memory on Windows is still committed in one block at boot, coroutine stacks as before, and gfxstream is the same. What our patches save on the classic engine is more than changing engines could save.
- **The patches QEMU 11 can save are concentrated on the block device side**: our 45 qemu-side patches checked against upstream 11.0.2: 11 can be dropped, 8 need remeasuring, 26 need to be moved. The droppable ones are in block devices, qcow2 and slirp buffers; almost all of the WHPX side needs to be moved, because the WHPX the new engine uses on x86 is a port of the classic one.
- **API 37 images**:
  - The translation layer has been replaced with Berberis. In September we tried API 37 on the classic engine; the proportion of *Honkai Impact 3rd* starting with a hang rose from about 7% to 20–25%; the patches made against the current translation layer need to be redone.
  - The guest Vulkan library has been replaced with the gfxstream code from Mesa: the fix made for *Honkai: Star Rail* is probably no longer needed; the one made for *Arknights: Endfield* still needs to be redone.
- **The classic engine can also start API 37 images**, so "only swap the image" can be measured separately first.

## How we migrate {#plan}

The approach decided:

1. Move the engine together with Android 17 (API 37); no "classic engine + API 37" transitional release is made — it is only used as an experimental control.
2. The first version is an optional preview, coexisting with the classic type. From 1.0, new instances can only be of the new type; existing Android 14 instances keep working; the classic engine is removed only when statistics show nobody opens Android 14 instances any more.
3. The shared memory for screenshots is implemented in the new engine (goldfish patch 0006); the bundled capture library needs no change.
4. The system image is the Google Play release build (user build, no `su`); the root ModAVD needs at boot comes from the bundled KernelSU, and our kernel module carries the "release the data disk reference" patch; by default no app gets root. With `next_kernelsu` under `[guest]` in the instance's `modavd.toml` set to `"off"`, it boots without KernelSU and the system is the stock one.
5. Old instances cannot be upgraded in place; the two kinds are handled separately:
   - Classic-engine Android 14 instances: create a new instance of the new type, then use "import from the old instance" to move the games over. That entry only accepts classic instances in the same install root, and moves only game installs and public resources; it does not keep logins.
   - New-engine (Android 17 preview) instances created with 0.51.x: from 0.52.0 they neither boot nor serve as the source of that import, and can only be deleted and created again (see [ModAVD#614](https://github.com/ModAVD/ModAVD/issues/614)). Before upgrading, while the old version can still boot, copy out anything that exists only inside the instance; if you have already upgraded, keep the old instance for now and do not delete it.

### What the first version must have {#must-have}

Of what was listed then, 0.51.0 and 0.52.0 have everything except Endfield, which the first release does not support.

| Item | Why it cannot be missing |
|---|---|
| The shared memory for screenshots | Without it MAA and AUTO-MAS cannot take screenshots. In the new engine it must be written fresh, or the capture library must switch to the official gRPC screenshots |
| Sends nothing out: no crash uploads, no statistics, no update checks, no feature-flag downloads | What ModAVD has always promised; see [Privacy](../guide/privacy) |
| The fix for the host crash when *Arknights: Endfield* starts | Without it Endfield cannot start; gfxstream is the same branch, so moving it is cheap |
| The manager can create, start, stop and recognize new-engine instances | If it cannot recognize them, it cannot start them |
| Being able to build the new engine yourself | All of the items above need code changes |
| The guest can get root, and the first boot does not hang | Boot tuning and screenshots both need root |

Rough estimate: 7–12 person-weeks for the first version; the most likely delays are setting up the Bazel build on Windows and the manager supporting a second instance type.

### Three comparison groups {#comparison}

To tell whether a change comes from the Android upgrade or the engine upgrade, three comparison groups are kept; do B first, then C:

```mermaid
flowchart LR
  A["A: the current ModAVD<br/>classic engine + API 34"] -->|"Only swap the image,<br/>measure the Android upgrade"| B["B: classic engine + API 37"]
  B -->|"Then swap the engine,<br/>measure the engine"| C["C: the new engine + API 37"]
```

The standard for "usable" (the acceptance plan from then): a new instance runs a subset of the release regression; boot, shutdown, writing data and reading it back after shutdown with no errors, and one run each of the *Arknights*, *Reverse: 1999*, *Honkai: Star Rail* and *Arknights: Endfield* tasks, with no crashes and the tasks running to the end. *Onmyoji* (which needs [the arm64 execution bridge](../guide/bridge)) and the host IME can be written up as known gaps for now. Old instances run the full regression as usual, with no regressions allowed.

So far (0.52.0) only *Arknights* and *Reverse: 1999* have been verified; *Honkai: Star Rail* and *Arknights: Endfield* have not, and the first release does not support Endfield.

It was later decided to ship only C; B was used only during the investigation to tell where a change came from.

### How old instances upgrade {#upgrade}

Made as "upgrade one instance": the old instance is kept until the user confirms there is no problem (a design draft, not implemented):

What was built is simpler: no in-place upgrade and no number swap; classic instances go through "create a new one and import from the old instance", and new-engine instances created with 0.51.x can only be deleted and created again (see item 5 under "How we migrate"). Below is the design draft from then, kept for the record.

```mermaid
flowchart TD
  S["The old instance is off"] --> P["Precheck: the package has the new engine and images, and there is enough disk"]
  P --> N["Create a new instance: reuse the resolution, memory, core count, SIM profile and other settings"]
  N --> T{"In-place upgrade:<br/>start with a write layer over the old data disk,<br/>never writing the old disk itself"}
  T -->|"Succeeds"| V["The new instance is marked 'to confirm';<br/>the old instance is kept as it is"]
  T -->|"Fails"| I["Import: both run,<br/>move install packages and resources app by app"]
  I --> V
  V --> U{"Open the games, run the tasks once,<br/>confirm there is no problem?"}
  U -->|"No problem"| W["The new instance takes the old instance's number;<br/>automation tasks bound to the number need no change"]
  W --> D["Ask once more, then delete the old instance"]
  U -->|"Problems"| R["Delete the new instance; the old instance stays in use"]
```

- Until the result is confirmed, the new instance only writes to a layer over the old data disk (or to a copy of it), never to the old disk itself, so if there is a problem the old instance can keep running as it was; once confirmed, the layer is merged in and the disk belongs to the new instance.
- If the in-place upgrade works, identities stored in the data disk such as login state are all kept; with import, some games need to sign in again. Import reuses the approach of [importing games from MuMu or LDPlayer](../guide/apps), treating the old instance as the source.
- The outward identity: the phone model and the Vulkan GPU name stay; the IMEI can be kept with a launch argument; the Android version and the serial number change; the GLES GPU name changes because of GuestAngle, and whether it can be turned off needs to be checked on a machine.
- So during the transition the package must carry both engines: the classic engine is needed to start the old instances and move data out, and to fall back if something goes wrong.

## What is decided and what is still open {#open}

Decided:

- It runs alongside the classic engine until 1.0; from 1.0 new instances can only be of the new type, and existing Android 14 instances keep working.
- Root: the bundled KernelSU, by default only for ModAVD's own boot steps.
- Data disk: with WHPX on Windows, the new engine's userdata is write-through (goldfish patch 0005), so a flush requested by the guest reaches the host file.

Still open:

- How the new engine's frame rate and CPU use compare with today's patched classic engine (E30 in #576).
- Game compatibility and hang rates under Berberis.
- Data safety on a hard kill or host power loss, which needs dedicated tests (for the classic engine see [Disks and data](./storage)).

## Progress {#when}

Work started on 2026-12-13; 0.51.0 (12-15) was the first preview and 0.52.0 (12-16) moved to the release image with KernelSU. For what comes next and who is on it, see [ModAVD#576](https://github.com/ModAVD/ModAVD/issues/576).