# Android 17 instances (new engine)

Every instance created on Windows runs Android 17 (API 37). It uses Google's next-generation emulator engine, called the "new engine" in the release notes, and the Google Play release system image, with the Play Store and Play services built in. If this is your first installation, start with the [quick start](./#quick-start).

A separate window program shows the screen. You can start an instance with a window, or run it in the background and open a window when you want to see it; see [The emulator window](./window).

## Creating one {#create}

- **Manager**: click **Create instance**; see [Creating an instance](./manager#create).
- **CLI**: `tools\modavd.exe create --title Daily --cpu 4 --memory 4G`; see [The CLI](../reference/cli#create).

Before the first one you need to download the Android 17 system image, about 2.2 GB; see [Download the components](./install#_2-download-the-components). During creation the instance starts once to initialize itself and is then shut down. One root folder holds at most 9 instances.

## Cores, memory and frame rate {#resources}

| Setting | Choices | Default |
| --- | --- | --- |
| Processor | 1–6 cores | 6 cores |
| Memory | 1024–8192 MB | 6144 MB |
| Frame rate | Common steps between 15 and 500 Hz | 60 Hz |
| Resolution | 1920 × 1080, 1280 × 720, 1080 × 1920, 720 × 1280 or a custom size (even numbers from 160 to 4096). A height above the width is portrait | 1920 × 1080 |

- The frame rate is the refresh rate of Android's screen. If a game locks its own frame rate, choose a multiple of it, for example 60 or 120 for a game locked at 60.
- 720p uses fewer resources. MAA needs landscape. After changing the resolution, set the same one in the automation tool.
- Since 0.64.3, portrait is a tall resolution instead of a separate orientation setting. Older portrait instances change over the next time they are shut down and started, and keep their apps, data and key mapping profiles.
- Memory that Android no longer uses goes back to Windows. To save more, turn on **Smart memory optimization** in the instance settings; games may stutter a little.
- By default the data disk grows with what is written to it, up to 256 GB. You can also set a limit of 16–512 GB, which can only be raised afterwards.

## ARM64 translator {#translator}

An instance runs x86_64 Android. Apps and games that only exist for ARM64 are run by a translator, by default the bundled [Digitalis](https://github.com/ModAVD/ModAVDDigitalis). When it cannot be used, the instance starts as usual with the Google translator from the image instead.

If a game does not open or keeps crashing, choose the other one under **System → ARM64 translator** in the instance settings and try again; the change takes effect at the next start after you save it. After the package is updated, the first start still uses the previous Digitalis, and the start after that uses the new one.

With **Auto**, a start that cannot use Digitalis uses Google instead, and later starts try Digitalis again. Only after three failures in a row does it stay on Google. To have it try again, choose **Google** under **ARM64 translator** and save, then choose **Auto** and save again; it takes effect at the next start. On the command line it is `tools\modavd.exe set <number> --next-translator auto`.

## Network {#network}

- Android shows a connected Wi-Fi network named `VirtWifi`, which is not metered. If your computer is on a metered connection, see [Common problems](./faq#metered).
- When Android's own connectivity check does not get through, the manager switches it to Xiaomi's address; see [Privacy](./privacy#captive-portal).
- To send only some apps through a proxy, see [Per-app proxy](./app-proxy).

## KernelSU and root {#kernelsu}

- KernelSU comes with the package; creating and starting instances downloads nothing for it. The manager uses it for the boot settings that need root, such as switching the translator, the per-app proxy and game compatibility fixes.
- Apps do not get root by default. If you need it, turn on **Let apps ask for root access** under **Root access for apps** in the instance settings, then grant it to specific apps in the KernelSU app inside Android.
- An app with root can read and change all data in the instance. Some games refuse to run, or penalize the account, when they detect the KernelSU app.
- Turning the switch off revokes all root access given so far and restarts a running instance.

For a completely stock system, write this in `modavd.toml` in the instance folder:

```toml
[guest]
next_kernelsu = "off"
```

From the next start there is no KernelSU, and the features above that need root are gone too. The file has other advanced switches as well, each explained in Chinese and English.

## Limits {#limits}

- <a id="rebuild-051"></a>Instances created with the 0.51.x preview can no longer be used; see [Common problems](./faq#rebuild-051).

## Existing Android 14 instances {#migrate}

Android 14 instances you already have can stay in the same root folder next to Android 17 instances, and their games can be moved over; see [the archive](../archive/#migrate).

## Before going back to an older version {#downgrade}

::: warning Older managers do not know Android 17 instances
They show a running Android 17 instance as “Shut down”.

- Shut down all instances normally first, and check that they are shut down.
- Extract the older version to a different folder and keep the current root folder; the instances and their data stay there as they are.
- If you really must go back in the same root folder, first copy the whole folder somewhere else as a backup and check that it can be restored. The manager lists instances from their `.ini` files and the records in `mas-avd.json`; deleting an instance removes its folder, with the games and data in it, and those records. Do not delete anything until you have confirmed that the backup can be restored.
:::

0.63.1 cannot read these key mapping features added in 0.64.0:

- the wheel, directional skills, and new keys such as the middle mouse button, the F keys, the numeric keypad and punctuation keys;
- macros that repeat, macros with **When pressed again** set to **Restart**, macros with a Back or Home step, and macros triggered by Ctrl, Shift or Alt alone.

If a single profile or macro uses one of them, 0.63.1 cannot read any key mapping profile of that instance. The instance still starts, the profile file is not damaged, and everything is back after you update again. If you want to keep using key mapping after going back, first export these profiles and macros in the 0.64.0 manager, then delete them from the instance.
