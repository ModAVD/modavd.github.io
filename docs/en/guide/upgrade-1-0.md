# Upgrade to 1.0

This page covers the official ModAVD 1.0 release on Windows. Check the [ModAVD releases page](https://github.com/ModAVD/ModAVD/releases) for the versions you need before starting. Do not use a test package to update an installation you rely on.

## Check your current version first {#upgrade-path}

- **0.53.0 or earlier:** Upgrade to **0.54** first, then use its updater to move to **1.0**. Do not skip 0.54. The 0.53.0 manager can finish downloading the 1.0 package before rejecting it as incompatible. It does not install the new package or delete your existing files or instances.
- **Already on 0.54:** Shut down all instances in the installation, including those started through AUTO-MAS. Back up the entire ModAVD root and make sure you can restore it, then update to 1.0 in the manager. Do not back up just the manager executable.

## What happens to existing Android 14 instances? {#existing-android-14}

| Your situation | What 1.0 does |
|---|---|
| A fresh install in an empty folder, or an update to a root with no Android 14 instances | The 1.0 Windows package includes only the new engine (Android 17). An update to this root also leaves only the new engine. |
| Updating a root that has Android 14 instances | Use the manager's updater. It keeps the installed classic engine so existing instances can start with their current engine, image and data. The 1.0 package itself does not supply the classic engine or replace a missing or damaged Android 14 image. |

Starting with 0.54, you cannot create Android 14 instances on Windows. Updating does not convert existing Android 14 instances to Android 17, and you do not have to delete them first. To move to Android 17, see [migrating from an existing instance](./next-engine#migrate). Check that the data you want to keep is available in the new instance before deciding whether to remove the old one. Importing games is not a complete backup of sign-in state or local data.

## Manual updates and recovery {#manual-and-recovery}

To move to 0.54 by hand, follow the [manual update steps](./upgrade#steps) using a full package compatible with your existing installation. Then use the 0.54 manager to update to 1.0. Do not extract the 1.0 package over an old root or delete the old emulator folder first. For a fresh 1.0 install, follow the [installation instructions](./install) and choose an empty folder.

If the updater refuses to continue, or an existing instance does not start after updating, do not delete the instance or remove its old components. Keep your backup and see [going back to an older version](./upgrade#going-back-to-an-older-version). Do not overwrite your backup with an incompatible new package. If you still need help, see [reporting a problem](./feedback) and include your current version and the error message.
