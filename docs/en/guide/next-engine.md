# New engine (preview)

An instance in ModAVD has one of two types:

- **Classic instances**: the classic engine + Android 14 (API 34).
- **New-engine instances**: Google's next-generation emulator engine + Android 17 (API 37).

In 0.53.0, both types are still available when you create an instance. **The next release, which is not yet out, will only create Android 17 instances. Existing Android 14 instances will keep working.**

Both types can live in the same ModAVD, each running on its own without affecting the other. This page is about the new type; it is still a preview, and the first release supports only part of what the existing type does.

## Differences from the existing type {#differences}

| Item | Existing type | New type (preview) |
| --- | --- | --- |
| Engine | Classic engine | New engine |
| Android version | Android 14 (API 34) | Android 17 (API 37) |
| When creating in 0.53.0 | Default | Optional |
| Features | The full set | Only part of it in the first release, see below |

The new type draws its screen in a separate window program: open it when you want a window, or attach it after the instance has started; closing the window is a safe shutdown.

## What the first release supports {#supported}

- Games: *Arknights* and *Reverse: 1999*. Other games have not been tested.
- Hardware rendering by default; if the graphics driver has problems you can switch to software rendering, which makes games slow.
- Screenshots and taps: the bundled capture library and touch interface can be reused, but the new instance has its own ADB address and instance number, so change them to the new instance's in your automation tool.
- Memory: 3 GB, 4 GB or 6 GB, 6 GB by default.
- Typing Chinese in the window with your PC's input method: the host IME is installed and set as default at boot; a keyboard you picked yourself is kept.
- The Google Play Store is included: the image is Google's official Android 17 Google Play release build (`google_apis_playstore`, user build), and it comes with the Google Play Store and Play services.
- Importing games from an instance of the existing type, with an estimated time shown first; see [Apps and games](./apps#from-old-instance).
- Cloning an instance of the new type.
- Data disk prefetch at boot, as on the existing type.

## Creating one {#create}

**Next release:** The manager will create Android 17 only, as will `modavd create`, HTTP `POST /api/instances`, and creation via MCP. Existing scripts can keep using `--engine next`; `--engine classic` will no longer be accepted. Cloning a classic instance also creates an Android 14 instance and will no longer be available. Cloning Android 17 instances is unchanged. Existing Android 14 instances can still be started, stopped and configured, and you can import their games into Android 17.

- **Manager in 0.53.0:** choose “New engine (preview)” in the create-instance form.
- CLI: `modavd create --engine next`. Installing the execution bridge by default and `--data-gb auto` (automatic data disk growth) apply to the classic engine only; the new engine has neither. When creating on the CLI, leaving out the data disk size or passing `auto` both give a fixed 256 GB; pass `--data-gb N` at creation for another size. The default in the manager's create form is 64 GB. The data disk size is fixed once created (see the known gaps below). Memory comes in 3 GB, 4 GB or 6 GB only; the other options have not been checked one by one.
- Before the first use you need to download the Android 17 Google Play release system image, about 2.2 GB. The create form offers a download entry; on the CLI it is `modavd components fetch --engine next`.
- While creating, the manager starts the instance once to initialize it and then shuts it down, the same as the existing type.

## KernelSU comes with the package {#kernelsu}

- The ModAVD package includes KernelSU (ksud, ksuinit and the kernel module); creating and booting instances needs no network download. There is no `su` in the system image.
- At boot, the manager uses it for the settings ModAVD itself needs root for, such as the system library fixes some games need for compatibility.
- Root is only for the ADB shell; no app gets root by default, and no KernelSU manager app is installed in the instance.
- There is no "grant root to an app" for now.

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

The first release does not have:

- *Honkai: Star Rail*, *Arknights: Endfield* or *Onmyoji*.
- Data disk: the instance page shows the data disk details (logical size, host usage, sparseness). Growing, compacting or reclaiming space, and the download disk, are still missing. The data disk size is fixed when the instance is created (64 GB by default in the manager's create form, 256 GB when the CLI is given no size). Its space on your PC only grows: old files that game updates delete are not given back, though it never grows past the disk size.
- Key mapping or the boot cover.
- Per-app proxy, app keep-alive or diagnostic mode.

Also:

- When the manager stops an instance with a window open, the window takes about 10 seconds longer to close.
- Only tested on one NVIDIA graphics card.
- GLES 3.2 reporting and the rotation button have not been checked item by item.
- The first release makes no promise about performance compared with the existing type.

## Old instances cannot be converted in place {#migrate}

An instance of the new type can only be created new. An instance of the existing type cannot be turned into the new type in place; to use the new type, create one and move the games over, as described in [Apps and games](./apps#from-old-instance).

The game data of the two types is separate: deleting one instance affects only that instance.

## Before going back to an older version {#downgrade}

::: warning Before going back to an older version
An older manager does not know the new type and shows a running new-type instance as “Shut down”.

- Shut down all instances of the new type normally first, and check that they are shut down.
- Install the older version in a different folder and keep the current root: the new-type instances and their data stay there as they are.
- If you really must go back in the same root: first copy the whole running root somewhere else as a backup and check that it can be restored, and only then consider going back. Deleting an instance removes its instance folder (with the games and data inside it), the `.ini` file with the same name and the instance record in the root (`mas-avd.json`); the manager lists instances from the `.ini` file and those records, so keeping only the instance folder cannot bring an instance back. Do not delete anything until you have confirmed the backup can be restored.
:::
