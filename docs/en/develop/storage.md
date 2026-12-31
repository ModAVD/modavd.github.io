# Disks and data

This page explains which files make up an Android 17 instance, how the data disk grows, how copying and deletion work, how disk space is reclaimed, what a ModAVD update touches and what it does not, and how much data is lost when the process is killed. The code is mainly in `internal/avd`, `internal/emu/disk`, `internal/emu/clonetree`, `internal/emu/reclaim` and `internal/update` of [ModAVDManager](https://github.com/ModAVD/ModAVDManager).

For the files of Android 14 instances, see [the archive](../archive/classic-engine#storage).

## The root folder and one instance {#layout}

```mermaid
flowchart TD
  subgraph root["The ModAVD root folder"]
    SDK["sdk\<br/>emulator\engine-next\ (the engine), emulator\window\ (the window)<br/>platform-tools\, system-images\ (fetched components)"]
    AVD["avd\<br/>mas_#60;i#62;.ini<br/>mas_#60;i#62;.avd\"]
    CFG["mas-avd.json<br/>(each instance's settings)"]
    OTHER["components\, logs\, shader-cache\,<br/>guest-patches\, runtime\, tools\"]
  end
  subgraph inst["mas_#60;i#62;.avd\"]
    INI["config.ini, modavd.toml"]
    DATA["userdata.img.qcow2<br/>the data disk (writable)"]
    UB["userdata.img<br/>blank base disk (sparse)"]
    KEY["encryptionkey.img.qcow2<br/>the key disk (writable)"]
    WIN["modavd-keymap.json<br/>modavd-recordings\library.json"]
  end
  AVD --> inst
  DATA -.->|"backing (read-only)"| UB
  KEY -.->|"backing (read-only, shared by all instances)"| IMG["sdk\system-images\…\encryptionkey.img"]
```

- **The data disk** is a pair of files, and an instance does not start without both. `userdata.img` is the blank ext4 disk the engine creates on the first boot; it is made at the full size, but as a sparse file. `userdata.img.qcow2` is the writable layer on top of it. Games, login state, settings and the KernelSU modules are all in the writable layer.
- **The key disk**: `encryptionkey.img.qcow2` is a very small writable layer on the `encryptionkey.img` of the system image. If that image is lost or replaced, the instance does not start, so its SHA-256 is checked before every start.
- **The system disk**: instances use the images in `sdk\system-images\` directly and read-only, and have no system disk files of their own. Instances with an unencrypted `/data` use a copy in `guest-patches\`, which is shared too.
- **Key mapping and recordings**: `modavd-keymap.json` holds the key mapping profiles, and `modavd-recordings\library.json` holds the recordings, at most 128 of them and 8 MiB.
- There is no SD card image (`hw.sdCard=no`).
- `mas-avd.json` uses the same format as AUTO-MAS; each instance's settings are under `instances.<i>` (memory, DPI, the per-app proxy, app keep-alive, the boss key, and so on). Switches for investigating problems are in `modavd.toml` in the instance's folder.

## How big the data disk is {#size}

- **Automatic** (default): 256 GB. It is a sparse file and takes only what is written.
- **Manual**: 16–512 GB, can only grow.
- Warnings: when /data has less than 5 GB or 10% free; for instances in automatic mode, when the host drive has less than 20 GB free.

To grow the disk, the instance has to be off with KernelSU on, and its drive has to be NTFS or ReFS. It takes three steps:

1. Saving the setting runs a check first: the format, the backing disk, snapshots, and free space (about the size in use plus 5%, plus 2 GB);
2. Before the next start, the manager uses `qemu-img` to convert the writable layer into a copy, `userdata.cmp`, enlarges it, verifies that the content matches, and then replaces the original file;
3. After Android has booted, `resize2fs` grows the file system online.

If step 2 fails and the original disk is intact, the instance starts at its old size, and its state says why it did not grow.

## Copying an instance {#clone}

- The source instance must be off. The new instance takes the number after the highest one in use, or an earlier gap when there is none left; the ports and adb serials are new.
- `config.ini` is copied as is, only `avd.id`, `avd.name` and the display name change; this instance's settings in `mas-avd.json` are copied as is, dropping state that belongs to the instance such as the creation record, diagnostics and the boss key.
- The disks are copied in full, and the two instances share no writable file. Only the parts of `userdata.img` that hold data are written, so its holes are kept; the key disk keeps its backing in the system image. The key mapping profiles and the recordings are copied too. Snapshots, lock files and the files the engine rewrites at every start are not copied.
- On Windows, a sparse source file is flushed to disk before the copy looks up which parts hold data: right after a shutdown, NTFS can leave out parts that are not written yet. If the flush fails, the copy stops.
- **The Android device identifiers (Android ID, GSF ID) are copied as they are**, on purpose: changing them would make games log out. So a copied instance comes with the original games and login state.
- Before starting, free space of at least the copy size + 2 GB is required; on failure or cancellation, the half-copied files are deleted.

## Deleting {#delete}

The instance must be off, and all of its locks must be obtainable (running, being created, or its disk being compacted all report "busy"). The directory is deleted directly, not into the recycle bin: an instance of tens of GB in the recycle bin on the same drive would not free any space. After deleting, a check runs, and an error is reported if anything is left.

## Reclaiming disk space {#reclaim}

When files are deleted in the guest, `userdata.img.qcow2` on the host does not shrink by itself. It takes a trim and then a compaction:

```mermaid
flowchart LR
  subgraph online["While running: trim"]
    T1["sm idle-maint run in the guest<br/>(FITRIM)"] --> T2["virtio-blk DISCARD<br/>(only on the data disk)"]
    T2 --> T3["qcow2 marks these clusters free"]
  end
  subgraph offline["While off: compact the disk"]
    C1["qemu-img check"] --> C2["convert to a new file"]
    C2 --> C3["compare to verify they match"]
    C3 --> C4["atomic replace"]
  end
  T3 --> C1
```

- **Trim (while running)**:
  - Free clusters are used again by later writes, so the file stops growing, but it does not get smaller;
  - After boot, each instance automatically requests a trim at most once every 24 hours; the CLI's `disk <i> trim` and the MCP's `trim_disk` can also request one;
  - "Success" means the request was sent; it does not wait for the guest to finish.
- **Compacting the disk (while off)**: `disk <i> compact` on the CLI.
  - First `qemu-img check`; if the estimated saving is less than 16 MiB or 1% of the space used, it is skipped;
  - Otherwise convert makes a new file, compare verifies the content matches, then it is replaced atomically. The original disk is untouched until the replacement succeeds;
  - Both files are checked once more right before the replacement. If either has changed, it stops and leaves the copy `userdata.cmp` and the mark `userdata.cmp.keep`; `error.details.reason` is `compact_image_changed`;
  - While the mark is there, the instance cannot be started, copied or exported. Back up the whole instance folder first, check the data, and then remove the mark;
  - This requires NTFS or ReFS.
- **Free up space**: the button of that name in the manager and `disk <i> reclaim` on the CLI do both steps in a row: start the instance headless if it is off, trim and wait until the guest is done (up to 5 minutes), shut down, compact, and start it again if it was running before.

## When updating ModAVD {#upgrade}

- **Replaced**: `sdk\emulator` is replaced entirely, along with the other program files in the package; `mas-avd.json` only changes `components.emulator` and the update record. In a root folder with Android 14 instances, the classic engine that is already installed is kept.
- **Untouched**: `avd` (all instances), `downloads`, `logs`, `shader-cache`, `guest-patches`, and everything under `sdk\` except `emulator` (the system images, platform-tools).
- All instances must be off when the package is swapped. The KernelSU module and Digitalis inside an instance are updated automatically at later starts; see [Startup and shutdown](./boot#modules).

## How much is lost when the process is killed {#hard-kill}

- **Write-through data disk**: the guest sees a data disk without a write cache (`write-cache=off`). Before a write request completes, both the data and the qcow2 mapping have been handed to Windows, so force-killing qemu loses no completed write and does not corrupt the qcow2 metadata.
- **Host crash or power loss**: the engine does not force Windows to flush the data disk file. Writes still in Windows' cache are lost, including those the guest has already fsynced.
- **Guest dirty page writeback**: changed from Android's default 30 seconds / 5 seconds to 2 seconds / 1 second, so data spends less time in the guest's page cache.
- **Console kill and ending the process both skip the Android shutdown**: data written after the sync that is still in the guest's page cache is lost. A normal shutdown syncs first and then runs the Android shutdown; see [Startup and shutdown](./boot#stop).
- **The download disk**: for downloads that fsync often, such as in *Arknights* and *Arknights: Endfield*, the download folder is on an ext4 image of its own that commits every 3 seconds. After a hard kill it returns to the last commit, losing at most about 3 seconds of download progress.
