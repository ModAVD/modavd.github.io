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
- Screenshots and taps: the bundled capture library works as usual, and automation tools need no configuration change.
- Memory: 3 GB, 4 GB or 6 GB, 6 GB by default.
- Clone works, and a clone is still of the new type.

## Creating one {#create}

- Manager: choose “New engine (preview)” in the create-instance form.
- CLI: `modavd create --engine next`; the other options are as before.
- Before the first use you need the Android 17 system image, about 2 GB. If it is missing, the create form offers a download entry; on the CLI it is `modavd components fetch --engine next`.
- While creating, the manager starts the instance once to initialize it and then shuts it down, the same as the existing type.

## Known gaps {#known-gaps}

The first release does not have:

- *Honkai: Star Rail*, *Arknights: Endfield* or *Onmyoji*.
- The host IME.
- Online growth or compaction of the data disk, and the download disk.
- KernelSU, the Google Play Store or key mapping.

GLES 3.2 reporting and the rotation button have not been checked item by item. The first release makes no promise about performance compared with the existing type.

## Old instances cannot be converted in place {#migrate}

An instance of the new type can only be created new. An instance of the existing type cannot be turned into the new type in place; to use the new type, create one and move the games over, as described in [Apps and games](./apps#from-old-instance).

The game data of the two types is separate: deleting one instance affects only that instance.

## Before going back to an older version {#downgrade}

::: warning Before going back to an older version
An older manager does not know the new type and shows a running new-type instance as “Shut down”. Before going back to an older ModAVD, delete all instances of the new type.
:::
