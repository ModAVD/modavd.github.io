# Android 17 (new engine)

Android 17 (API 37) instances use Google's next-generation emulator engine and the Google Play release image. Start with the [quick start](./#quick-start) if this is your first installation.

**From 0.54.0, Windows only creates Android 17 instances.** Classic Android 14 instances already created still work and can share the same root folder. See [Existing Android 14 instances](#migrate) to keep them or to move games. On 0.53.0, choose “New engine (preview)” when creating an instance.

## Differences from the existing type {#differences}

| Item | New-engine instance | Existing classic instance |
| --- | --- | --- |
| Android version | Android 17 (API 37) | Android 14 (API 34, classic engine) |
| Creating on Windows from 0.54.0 | Only choice | No new classic instances; existing ones still work |
| Creating on Windows in 0.53.0 | Choose “New engine (preview)” | Can still be created |

The new type draws its screen in a separate window program: open it when you want a window, or attach it after the instance has started; closing the window is a safe shutdown.

## Using Android 17 {#supported}

- Games: the first preview checked that *Arknights* and *Reverse: 1999* could launch. For later tests, check the [results](../develop/test-results) for your version and engine rather than assuming old results define new-release compatibility.
- Hardware rendering by default; if the graphics driver has problems you can switch to software rendering, which makes games slow.
- Screenshots and taps: the bundled capture library and touch interface can be reused, but the new instance has its own ADB address and instance number, so change them to the new instance's in your automation tool.
- See [resource settings by release](#resources) for memory, cores and target refresh rate.
- Typing Chinese in the window with your PC's input method: the host IME is installed and set as default at boot; a keyboard you picked yourself is kept.
- The Google Play Store is included: the image is Google's official Android 17 Google Play release build (`google_apis_playstore`, user build), and it comes with the Google Play Store and Play services.
- Importing games from an instance of the existing type, with an estimated time shown first; see [Apps and games](./apps#from-old-instance).
- Cloning an instance of the new type.
- Data disk prefetch at boot, as on the existing type.

## Creating one {#create}

**Windows from 0.54.0:** [Downloading components](./install#_2-download-the-components) uses Android 17 by default. The manager creates Android 17 only, as do `modavd create`, HTTP `POST /api/instances`, and creation via MCP. Existing scripts can keep using `--engine next`; `--engine classic` is no longer accepted. Cloning a classic instance also creates an Android 14 instance and is no longer available. Cloning Android 17 instances is unchanged. Existing Android 14 instances can still be started, stopped and configured, and you can import their games into Android 17.

- **Manager in 0.53.0:** choose “New engine (preview)” in the create-instance form.
- **CLI in 0.53.0:** run `modavd create --engine next`. In 0.53.0 only classic instances can use the execution bridge. From 0.54.0, eligible new-engine instances can have the [bridge installed separately](./bridge#next-bridge); creating one does not install it. Version 0.53.0 added disk growth, compaction and space reclamation for the new engine. See the [release notes](https://github.com/ModAVD/ModAVD/releases/tag/v0.53.0).
- Before the first use you need to download the Android 17 Google Play release system image, about 2.2 GB. In the manager, while components are missing the **Create** button turns into **Download**; on the CLI it is `modavd components fetch --engine next`.
- During creation the manager starts the instance to initialize it, then shuts it down. From **0.54.0**, ADB recovery can run on any new-engine boot, not just during setup. It triggers only after 10 continuous seconds of ADB returning `unauthorized`. If another instance on the same private ADB server is online, the manager reports an error instead of restarting the server. Shut those instances down normally before retrying. Otherwise, the manager restarts the private server once. If authorization still fails after the restart, the manager reports why. If the emulator exits on its own during creation, the manager reports a failure rather than a cancellation. To investigate, [export a problem report](./feedback).

## Instance resources and idle memory {#resources}

From **0.54.0**, you can set 1–6 CPU cores and 1024–6144 MB when creating or configuring an instance. In the manager, choose them from the lists, for example 1536 MB for memory. Choose a target refresh rate from presets between 15 and 500 Hz. The defaults are 6 cores, 6144 MB and 60 Hz. Presets apply when you set a new target; an existing valid target will not be overwritten. These settings are not measured game frame rates. See [CLI options](../reference/cli#create). In 0.53.0, the new engine offers only 3, 4 or 6 GB of memory and defaults to 6 GB.

From **0.54.0**, Windows new-engine Google Play instances can return memory pages Android reports as free to Windows when KernelSU is enabled and the bundled engine supports free-page reporting. This does not shrink the instance's configured memory or the host's committed memory. To disable only this feature, set `next_balloon = "off"` under `[guest]` in the instance's `modavd.toml`, then cold-boot it. You do not need to turn off KernelSU. Leaving it out or using `"auto"` follows the release default.

## KernelSU comes with the package {#kernelsu}

- The ModAVD package includes KernelSU (ksud, ksuinit and the kernel module); creating and booting instances needs no network download. There is no `su` in the system image.
- At boot, the manager uses it for the settings ModAVD itself needs root for, such as the system library fixes some games need for compatibility.
- Apps in Google Play instances do not get root by default. If needed, turn on **Let apps ask for root access** under **Root access for apps** in the instance's settings, then grant it to specific apps in the bundled KernelSU manager app. Turning it off revokes all root access given so far and restarts a running instance.
- From **0.54.0**, ModAVD keeps a KernelSU manager app you upgraded. See the **KernelSU app** row on the **Root access for apps** page (shown when access is on and the instance is running), or run `modavd app-root <index> status`. If it cannot be checked, the status is unknown; the list no longer polls for the app. A pending grant cleanup remains visible if the configuration is invalid. A likely typo or a key in the wrong section will not trigger automatic revocation and restart.

For a completely stock system, write this in `modavd.toml` in the instance folder:

```toml
[guest]
next_kernelsu = "off"
```

The next boot then has no KernelSU. The cost is that the root-dependent boot settings are skipped and some game compatibility fixes are missing. The default is `"auto"` (which currently means on).

## Instances created with 0.51.x must be rebuilt {#rebuild-051}

New engine (Android 17) instances created with 0.51.x no longer start after upgrading to 0.52.0; the manager tells you to delete them and create new ones. The upgrade itself does not delete instances, but data that exists only inside an instance (unsynced saves, screenshots, downloaded files) has to be exported by you first.

- **Still on 0.51.x and the instance still starts**: export the data you want to keep from inside the instance first, then upgrade to 0.52.0, then delete the instance and create a new one. Once upgraded, it is too late to export from the guest: the new manager refuses such instances before they start.
- **Already on 0.52.0**: do not delete yet. Follow [Before going back to an older version](#downgrade). Going back is not guaranteed to restore anything, and these docs make no such promise. Before touching anything, back up the whole running root and check that the backup can be restored.

Classic (Android 14) instances are not affected.

See [ModAVD/ModAVD#614](https://github.com/ModAVD/ModAVD/issues/614) on GitHub for details.

## Known gaps {#known-gaps}

This records the initial preview, not the feature list for 0.53.0. See the [0.53.0 release notes](https://github.com/ModAVD/ModAVD/releases/tag/v0.53.0) for changes to data disks, the boot cover and the per-app proxy, among others.

The first release did not have:

- *Honkai: Star Rail*, *Arknights: Endfield* or *Onmyoji*.
- Data disk: the initial preview showed the disk details (logical size, host usage, sparseness). It did not offer disk growth, compaction, space reclamation or the download disk. The data disk size is fixed when the instance is created (64 GB by default in the manager's create form, 256 GB when the CLI is given no size). Its space on your PC only grows: old files that game updates delete are not given back, though it never grows past the disk size.
- Key mapping or the boot cover.
- Per-app proxy, app keep-alive or diagnostic mode.

Also:

- When the manager stops an instance with a window open, the window takes about 10 seconds longer to close.
- Only tested on one NVIDIA graphics card.
- GLES 3.2 reporting and the rotation button have not been checked item by item.
- The first release makes no promise about performance compared with the existing type.

## Existing Android 14 instances {#migrate}

You can still start, stop and configure existing classic instances and use the images and components already installed. From 0.54.0, Windows no longer creates or clones classic instances, or downloads Android 14 images. When updating to a new-engine-only package, the 0.54.0 updater keeps the classic engine that is already installed, so old instances still start. Do not manually copy a new-engine-only package over a root that has classic instances. The 0.53.0 updater refuses such a package. See [upgrade checks](./upgrade#update-guards).

- **Keep using it:** You do not need to convert or delete the instance. From 0.54.0, on Windows the graphical manager shows the migration prompt once per Windows user when starting a classic instance, not once per instance. Close the prompt to keep using it; startup is not paused.
- **Move to Android 17:** Create and start an Android 17 instance in the same ModAVD root. Click **⋯** on its card → **Import games**, and select the local classic instance and the games. See [Import games](./apps#from-old-instance).
- Import moves app packages and readable game resources, not sign-in state or saves in app-private storage. Sign in yourself and check your games and resources in the new instance before deciding whether to remove the old one. The two instances have separate data; this does not convert an old instance in place.

## Before going back to an older version {#downgrade}

::: warning Before going back to an older version
An older manager does not know the new type and shows a running new-type instance as “Shut down”.

- Shut down all instances of the new type normally first, and check that they are shut down.
- Install the older version in a different folder and keep the current root: the new-type instances and their data stay there as they are.
- If you really must go back in the same root: first copy the whole running root somewhere else as a backup and check that it can be restored, and only then consider going back. Deleting an instance removes its instance folder (with the games and data inside it), the `.ini` file with the same name and the instance record in the root (`mas-avd.json`); the manager lists instances from the `.ini` file and those records, so keeping only the instance folder cannot bring an instance back. Do not delete anything until you have confirmed the backup can be restored.
:::
