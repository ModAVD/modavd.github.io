# Disks and data

This page explains which files make up an instance, how copying and deletion work, how disk space is reclaimed, what a ModAVD update touches and what it does not, and how much data is lost when the process is killed. The code is mainly in `internal/avd`, `internal/emu` (`clone.go`, `disk.go`, `autogrow.go`, `autotrim.go`) and `internal/update` of [ModAVDManager](https://github.com/ModAVD/ModAVDManager).

## The root folder and one instance {#layout}

```mermaid
flowchart TD
  subgraph root["The ModAVD root folder"]
    SDK["sdk\<br/>emulator\ (the ModAVD emulator)<br/>platform-tools\, system-images\ (fetched components)<br/>playstore\, kernelsu\ (optional)"]
    AVD["avd\<br/>mas_#60;i#62;.ini<br/>mas_#60;i#62;.avd\"]
    CFG["mas-avd.json<br/>(each instance's settings)"]
    OTHER["components\, logs\, shader-cache\,<br/>guest-patches\, tools\"]
  end
  subgraph inst["mas_#60;i#62;.avd\"]
    INI["config.ini"]
    DATA["userdata-qemu.img.qcow2<br/>the data disk (writable)"]
    SYS["system.img.qcow2, vendor.img.qcow2<br/>the system disk overlays (written only with the bridge)"]
  end
  AVD --> inst
  DATA -.->|"backing (read-only)"| UB["userdata-qemu.img"]
  SYS -.->|"backing (read-only, shared by all instances)"| IMG["sdk\system-images\…"]
```

- **The data disk**: `userdata-qemu.img.qcow2` is a qcow2 overlay pressed on the read-only `userdata-qemu.img` in the same directory. Games, login state and settings are all here.
- **The system disk**: `system.img.qcow2` and `vendor.img.qcow2` are overlays; their backings are the system images shared by all instances in the root folder, and the original images are not touched. [The arm64 execution bridge](../archive/bridge), InstallerX and the Google Play Store are all installed in these two layers; `modavd-bridge-backings.json` records the backing images' paths, sizes and SHA-256, so a changed backing can be recognized.
- There is no SD card image (`hw.sdCard=no`); the cache partition is 66 MB.
- `mas-avd.json` uses the same format as AUTO-MAS, so instances created by either side can be opened by both; each instance's settings are under `instances.<i>` (memory, DPI, the execution bridge, the per-app proxy, app keep-alive, the boss key, and so on).

## How big the data disk is {#size}

- **Automatic** (default): 256 GB, a sparse file, taking only what is written. A 64 GB disk grown to 256 GB takes only about 1 GB more.
- **Manual**: 16–512 GB, can only grow.
- Growing happens in two steps: the emulator enlarges the image at start, and after Android has booted the manager grows the file system online with `resize2fs`. Disks created early on at 16 GB or less can only grow to about 30.4 GB.
- Warnings: when /data has less than 5 GB or 10% free; for instances with automatic disk growth, when the host drive has less than 20 GB free.

## Copying an instance {#clone}

- The source instance must be off. The new instance takes the smallest free number; the ports and adb serials are new.
- `config.ini` is copied as is, only `avd.id`, `avd.name` and the display name change; this instance's settings in `mas-avd.json` are copied as is, dropping state that belongs to the instance such as the creation record, diagnostics and the boss key.
- The disks are copied in full: absolute paths in the overlay chain are rewritten to relative paths with `qemu-img rebase -u`; a backing outside the source directory is flattened with `qemu-img convert` (except for the system disk overlays, whose backings are the shared images anyway).
- **The Android device identifiers (Android ID, GSF ID) are copied as they are**, on purpose: changing them would make games log out. So a copied instance comes with the original games and login state.
- Before starting, free space of at least the copy size + 2 GB is required; on failure or cancellation, the half-copied files are deleted.

## Deleting {#delete}

The instance must be off, and all of its locks must be obtainable (running, being created, or the bridge installing all report "busy"). The directory is deleted directly, not into the recycle bin: an instance of tens of GB in the recycle bin on the same drive would not free any space. After deleting, a check runs, and an error is reported if anything is left.

## Reclaiming disk space {#reclaim}

When files are deleted in the guest, the image files on the host do not shrink by themselves. ModAVD has two paths:

```mermaid
flowchart LR
  subgraph online["While running: trim"]
    T1["sm idle-maint run in the guest<br/>(FITRIM)"] --> T2["virtio-blk DISCARD<br/>(only on the data disk)"]
    T2 --> T3["punching holes in the image file on Windows<br/>(FSCTL_SET_ZERO_DATA)"]
  end
  subgraph offline["While off: compact the disk"]
    C1["qemu-img check"] --> C2["convert to a new file"]
    C2 --> C3["compare to verify they match"]
    C3 --> C4["atomic replace"]
  end
```

- **Trim (while running)**:
  - After boot, when the setup is done, each instance automatically requests at most once every 24 hours; the CLI's `disk <i> trim` and the MCP's `trim_disk` can also request manually.
  - The emulator must support discard (`/sys/block/vdc/queue/discard_max_bytes` greater than 0 in the guest).
  - "Success" only means the request was sent; it does not wait for the guest to finish.
  - On the emulator side: virtio-blk supports DISCARD, turned on only for the data disk (granularity 64 KiB, at most 64 MiB at a time; set `ANDROID_EMU_USERDATA_NO_DISCARD=1` to turn it off).
  - The Windows file layer makes the image a sparse file and punches holes when it receives a discard, so the space taken on the host shrinks along with it; on FAT32 and exFAT no holes are punched.
- **Compacting the disk (while off)**: done by **Free up space** in the manager, `disk <i> compact` on the CLI.
  - First `qemu-img check`; if the estimated saving is less than 16 MiB or 1% of the space used, it is skipped;
  - Otherwise convert makes a new file, compare verifies the content matches, then it is replaced atomically. The original disk is untouched until the replacement succeeds.
  - On Windows this requires NTFS or ReFS.

## When updating ModAVD {#upgrade}

- **Replaced**: `sdk\emulator` is replaced entirely, along with the other program files in the package; `mas-avd.json` only changes `components.emulator` and the update record.
- **Untouched**: `avd` (all instances), `downloads`, `logs`, `shader-cache`, `guest-patches`, and everything under `sdk\` except `emulator` (the system images, platform-tools, the store and KernelSU files).
- All instances must be off when the package is swapped. An instance's bridge files are updated and cold-started once at the next start if they differ from the new package's.

## How much is lost when the process is killed {#hard-kill}

- **Virtual disk write-through**: the emulator turns off virtio-blk's write cache (`write-cache=off`), so data the guest writes to the virtual disk goes directly into the host file; force-killing qemu does not corrupt the qcow2 metadata.
- **Guest dirty page writeback**: changed from Android's default 30 seconds / 5 seconds to 2 seconds / 1 second, shrinking the window of data lost on a hard kill from at most about 34 seconds to about 5 seconds.
- **Console kill and ending the process both skip the Android shutdown**: data written after the sync that is still in the guest's page cache is lost. A normal shutdown syncs first and then runs the Android shutdown; see [Startup and shutdown](./boot#stop).
- **The download disk** (downloads that fsync often, such as in *Arknights*): after a hard kill it returns to the last commit, losing at most about 3 seconds of download progress.
