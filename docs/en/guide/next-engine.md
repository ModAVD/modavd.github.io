# New engine (preview)

An instance in ModAVD has one of two types:

- **The existing type**: the classic engine + Android 14 (API 34). The default, with the most features.
- **The new type (preview)**: the new engine (Google's next-generation emulator engine) + Android 17 (API 37). Optional.

Both types can live in the same ModAVD, each running on its own without affecting the other. This page is about the new type; it is still a preview, and the first release supports only part of what the existing type does.

## Differences from the existing type {#differences}

| Item | Existing type | New type (preview) |
| --- | --- | --- |
| Engine | Classic engine | New engine |
| Android version | Android 14 (API 34) | Android 17 (API 37) |
| Default | Yes | No, optional |
| Features | The full set | Only part of it in the first release, see below |

The new type draws its screen in a separate window program: open it when you want a window, or attach it after the instance has started; closing the window is a safe shutdown.

## What the first release supports {#supported}

- Games: *Arknights* and *Reverse: 1999*. Other games have not been tested.
- Only hardware rendering.
- Screenshots and taps: the bundled capture library and touch interface can be reused, but the new instance has its own ADB address and instance number, so change them to the new instance's in your automation tool.
- Memory: 3 GB, 4 GB or 6 GB, 6 GB by default.
- Typing Chinese in the window with your PC's input method: the host IME is installed and set as default at boot; a keyboard you picked yourself is kept.
- Adding or removing the Google Play Store: the store, Play services and GSF come from Google's official Android 17 Play image, an extra download of about 2.2 GB. In our test, *World of Airports* no longer reports error 10003 after installing them; whether other games can sign in has not been tested.
- Importing games from an instance of the existing type, with an estimated time shown first; see [Apps and games](./apps#from-old-instance).
- Cloning an instance of the new type.
- Data disk prefetch at boot, as on the existing type.

## Creating one {#create}

- Manager: choose “New engine (preview)” in the create-instance form.
- CLI: `modavd create --engine next`. Installing the execution bridge by default and `--data-gb auto` (automatic data disk growth) apply to the classic engine only; the new engine has neither. When creating on the CLI, leaving out the data disk size or passing `auto` both give a fixed 256 GB; pass `--data-gb N` at creation for another size. The default in the manager's create form is 64 GB. The data disk size is fixed once created (see the known gaps below). Memory comes in 3 GB, 4 GB or 6 GB only; the other options have not been checked one by one.
- Before the first use you need the Android 17 system image, about 2 GB. If it is missing, the create form offers a download entry; on the CLI it is `modavd components fetch --engine next`.
- While creating, the manager starts the instance once to initialize it and then shuts it down, the same as the existing type.

## Known gaps {#known-gaps}

The first release does not have:

- *Honkai: Star Rail*, *Arknights: Endfield* or *Onmyoji*.
- Growing, compacting or reclaiming space on the data disk, and the download disk. The data disk size is fixed when the instance is created (64 GB by default in the manager's create form, 256 GB when the CLI is given no size). Its space on your PC only grows: old files that game updates delete are not given back, though it never grows past the disk size.
- KernelSU, key mapping or the boot cover.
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
