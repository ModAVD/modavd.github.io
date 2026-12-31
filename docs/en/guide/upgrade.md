# Upgrade

## Update in the manager {#update}

Versions from 0.54.0 all update this way: open **Settings** in the top bar and click **Update** under **Update**. The manager downloads and checks the new version, shuts down running instances, replaces the files and reopens itself.

- Instances, games and sign-in state are in `avd\`, which an update does not touch. You do not need to download the components again or add anything again in AUTO-MAS.
- Choose the update source in the same place: GitHub, or MirrorChyan (needs a CDK). It decides where the download comes from.
- In versions after 0.59.0, whichever source you choose, MirrorChyan decides whether there is a new version; GitHub is used only when MirrorChyan gives no answer. When GitHub already has a higher version, the manager also says “… is out on GitHub but not on MirrorChyan yet”. 0.59.0 and earlier check the source you chose.
- After 0.59.0, both sources use the standard package, so community interfaces you have installed are not upgraded with it. See [Community interfaces](#community-ui).
- <a id="home-screen"></a>If you have Android 14 instances, the update keeps the classic engine on your computer. See [Android 14 instances](../archive/#keep).

On the command line, shut down all instances first, right-click the tray icon and choose **Exit** to close the manager, then run this in the root folder:

```powershell
.\tools\modavd.exe update install
```

If an update was interrupted, run `.\tools\modavd.exe update recover`. It finishes the last update or rolls it back.

## The Linux package {#linux}

The Linux x64 package is updated only in the manager. Save your progress in games, run `./modavd-gui` in the root folder and click **Update** under **Settings** → **Update**.

- It always downloads the whole package from GitHub. MirrorChyan cannot be used.
- `sdk`, `avd` and `mas-avd.json` are left alone.
- The command line cannot update it. `./modavd update check` only tells you whether there is a new version.
- If the manager says it cannot update by itself, do not extract the new package over the old one. Follow [Updating the Linux full package by hand](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/maintenance.md#updating-the-linux-full-package-by-hand).

## Previews {#preview}

A version with a rebuilt engine or window may come out as a preview before its release. Its version is written as `0.<Y>.<Z>-beta.<K>`, and it is currently available as the Windows package only. A preview may not be fully tested on real computers yet, so back up important instances and data before you update.

Open **Settings** → **Update** → **Update channel** in the manager and choose **Preview**. From then on you are offered the newer of the latest release and the latest preview. The setting applies to the current installation folder only; the default is **Release**.

- Once the release is out, update to it in the manager directly.
- Switching back to **Release** does not downgrade: the installed preview stays until a newer release is out. If you cannot wait, download the release from [Releases](https://github.com/ModAVD/ModAVD/releases/latest), extract it into a new folder and use it there, and keep the old folder.
- If **Settings** in your manager has no **Update channel**, do not put a preview into the same folder. Update to the latest release first, or extract the preview into a new folder and use it there.
- To look for previews just once on the command line, add `--channel beta`: `.\tools\modavd.exe update check --channel beta`.

If something goes wrong with a preview, give its full version number when you [open an issue](https://github.com/ModAVD/ModAVD/issues).

## 0.53.0 and earlier {#from-old}

<a id="update-guards"></a><a id="upgrading-from-a-beta-package"></a>These versions cannot update straight to the current one in the manager. First switch to the [0.56.0](https://github.com/ModAVD/ModAVD/releases/tag/v0.56.0) package with [Replacing the package by hand](#manual) below, then update in the manager. Beta packages (for example `ModAVD-37.2.10-mas25`) upgrade the same way.

## Replacing the package by hand {#manual}

::: warning With Android 14 instances, go no further than 0.56.0 by hand
Packages from 0.56.1 do not contain the classic engine. If you put one in by hand, Android 14 instances no longer start. Update in the manager instead.
:::

1. Shut down all instances, then right-click the tray icon and choose **Exit** to close the manager. Wait half a minute and check in Task Manager that there is no `qemu-system-x86_64` process.
2. Delete `sdk\emulator\` in the root folder. Delete only that folder; leave `avd\` and the other folders under `sdk\` alone.
3. Extract everything in the new package (the standard one, if that version has two) into the root folder and replace every file with the same name. The zip has no outer folder. **Extract All** creates a new folder by default, so change the destination to the root folder. If a file is in use, wait a little and try again.
4. Open `ModAVD.exe`, check the current version under **Update** in **Settings**, and start your instances as usual.

## Community interfaces {#community-ui}

The community interfaces are manager interfaces maintained by the community: `ModAVD-NuxtUI(beta).exe` and `ModAVD-FlutterUI(beta).exe`. After 0.59.0 they come only in the `-full` package on GitHub (`ModAVD-<version>-win-x64-full.zip`), and updates do not upgrade them. When you update to a version after 0.59.0:

| Updating from | Community interfaces you have installed |
|---|---|
| 0.56.0 or later | Kept as they are, at the version you have |
| 0.55.2 or earlier | Removed; the steps below bring them back |

Instances and data are not affected either way. To update the community interfaces or get them back:

1. Right-click the tray icon and choose **Exit** to close the manager. Close any community interface that is open too.
2. Download the `-full` package from [ModAVD Releases](https://github.com/ModAVD/ModAVD/releases), in the same version as the package on your computer, and extract it to another folder. 0.59.0 and earlier have a single package, `ModAVD-<version>-win-x64.zip`, with the community interfaces in it; download that one.
3. Copy `ModAVD-NuxtUI(beta).exe`, `ModAVD-FlutterUI(beta).exe` and the `ui` folder from it into the installation folder, replacing every file with the same name. Copy only these three; do not overwrite the installation folder with the whole package.

## What is replaced and what is left alone {#files}

| Path | On upgrade |
|---|---|
| `ModAVD.exe`, `tools\`, `sdk\emulator\`, `components\`, `extras\`, `mumu-shim\`, `LICENSES\`, `modavd-manifest.json` | Replaced with the ones in the new package |
| `avd\` | **Left alone.** Instances, games and sign-in state are here |
| `ModAVD-NuxtUI(beta).exe`, `ModAVD-FlutterUI(beta).exe`, `ui\` | Left alone when you update from 0.56.0 or later to a version after 0.59.0; see [Community interfaces](#community-ui) |
| `sdk\platform-tools\`, `sdk\system-images\` | Left alone. If a release needs other versions, **Components** in the manager asks you to download them |
| `mas-avd.json`, `logs\` | Left alone |

## Going back to an older version {#downgrade}

<a id="going-back-to-an-older-version"></a>Older managers do not know Android 17 instances. Shut all instances down normally, extract the older version to a different folder and use it there, and keep the current root folder. To go back in the same root folder, first read [Before going back to an older version](./next-engine#downgrade).

If the root folder has Android 14 instances and you are going back to a version before 0.36.0, [uninstall the bridge](../archive/bridge#downgrade) first as well.

## How to read the version number {#version}

<a id="how-to-read-the-version-number"></a>Package versions are written as `0.<Y>.<Z>`:

- 0 means it is still in beta;
- the middle number Y goes up when the new engine is rebuilt, or for a large change that needs to stand out;
- the last number Z goes up when only the window program, the manager or components change;
- with `-beta.<K>` at the end it is a [preview](#preview) of that version, older than the release with the same number.

The manager and the components have their own version numbers, separate from the package. The package version on your computer is shown under **Update** in the manager's **Settings**.
