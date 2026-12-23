# Privacy

Here "the emulator" means the program under `sdk\emulator\` in the Release package, which runs on your Windows. The Android system and the apps in it are a separate matter; see below.

## The emulator does not contact Google in the background

The official Android Emulator contacts Google's servers in the background. ModAVD removes all of that:

| Behavior of the official build | ModAVD |
|---|---|
| With `-metrics-collection`, it uploads usage statistics (including an installation ID, the system version and the usage events of the session) to `play.googleapis.com` | Not uploaded. `-metrics-collection` is treated as `-no-metrics` |
| On a crash, it uploads the crash dump to `clients2.google.com` according to the settings, and in windowed mode may pop up a question | Not uploaded, nothing asked. The dump stays on this machine |
| At every boot (once per 4 hours for the same version), it contacts `dl.google.com` with the installation ID, the system and the version to check for updates | No check. The boot log has a line `Update check skipped: this build never checks for updates; upgrades come from whoever distributed it.` |
| Every 24 hours, it downloads feature flags from `dl.google.com` | Not downloaded. It uses the local cache or the copy shipped in the package. The boot log has a line `Feature patterns are not downloaded: this build never fetches them and keeps using the cached or shipped ones.` |

In testing we checked this with three methods at the same time: the emulator's libcurl verbose log (every HTTP request on the host side is recorded), a once-per-second pass over the process connection table, and the Windows DNS cache. Through boot, stress tests, clean shutdown and deliberate crashes, `emulator.exe`, the code of `qemu-system` itself and `crashpad_handler.exe` made no outside connections.

The matching changes are the patches in the latest version's folder under `patches/qemu/` of the ModAVD repository (for example `0.47.0/`) whose titles start with `MAS local` and that cover crash reports, usage statistics, the update check and feature flags (0036, 0038, 0039, 0045–0049).

**Exceptions**:

- In windowed mode, if you open the Location page in the extended controls window, it fetches a map key from `dl.google.com` and loads Google Maps. If you do not open this page, nothing is contacted, and headless runs do not have this page. The default slim toolbar has no button for opening the extended controls.
- The Street View feature of the virtual scene camera only turns on when you set an environment variable, and it is off by default. The Release package also does not include the virtual scene resource files.
- The links on the Help, Feedback and similar pages in the extended controls open in a browser only when you click them.

The `-metrics-to-file` and `-metrics-to-console` options still work. They write the statistics to a local file or the console only when you give them explicitly.

## Android and its apps use the network as usual

The Android system, games, and the Google Play services that come with the Google APIs system image all go online as usual through the emulator's virtual network. That is their own traffic, just like on a phone. The emulator neither blocks nor changes it.

## Crash dumps stay on this machine

- Location: `%TEMP%\AndroidEmulator\emu-crash-37.2.10-mas.db\`. You can move it elsewhere with the environment variable `ANDROID_EMU_CRASH_REPORTING_DATABASE`.
- The latest 5 are kept, and older ones are deleted automatically at boot. The number can be changed with `ANDROID_EMU_CRASH_REPORTS_TO_KEEP` (1 to 100).
- Contents: the thread stacks of the emulator process, a few memory fragments and local paths (the paths contain the Windows user name). It does not contain the full memory of the Android system, and it does not deliberately collect account passwords.
- If you do not want to keep them: adding `-crash-report-mode disabled` to the boot arguments turns crash recording off completely. To remove existing dumps, just delete the folder above.

## Bundled scripts and programs

- **Downloading components** (**Download** in the manager, or `tools\modavd.exe components fetch`): connects to the network only when you click it or run it. It contacts the download source you chose (automatic: googledownloads.cn, mirrors.cloud.tencent.com and dl.google.com in turn), to download the license agreement list, adb and the system image. The requests carry only ordinary download information (the user agent is `ModAVDManager/<version>`) and no identifier. The process is logged in `logs\fetch-components.log` in the folder. The download source you chose is stored only on your computer.
- **Export logs** (**Problem reports** in the manager, or `tools\modavd.exe collect-info`): only reads files and packs them on this machine. It does not connect to the network and does not upload anything. It reads the emulator and AUTO-MAS logs and the crash dumps, and takes a screenshot of a running instance. It does not touch the instances' disk images, or the `config` and `data` folders where AUTO-MAS stores account passwords. Whether to send the zip is up to you. Do not upload crash dumps publicly; if you want to send them, send them by email, see [Report a problem](./feedback).
- **Copy configuration info** (same place, or `tools\modavd.exe report-config`): only gathers the computer configuration and the games installed in the instances on this machine, copies it to the clipboard and shows it. It does not connect to the network. Read it before you post it.
- **The manager `ModAVD.exe`**: starts a local server that listens only on 127.0.0.1. The pages are embedded in the program. What connects to the network: downloading components above and the optional components, checking for and installing updates (opening **Settings** checks once), and the [usage count](#usage-count) below.
- **Phone access** (off by default): once on, the manager also accepts connections from paired phones, which connect to the computer directly within the same local network only, over unencrypted HTTP; see [Phone access](./manager#phone). The settings and paired phones are stored in `%LOCALAPPDATA%\ModAVD\phone-<hash of the root folder>.json`, with only a hash of each phone's key and of each public network you allowed. The names and addresses of phones are written only to the log on this computer and are left out of exported logs; pairing codes, pictures and typed text are never logged.
- **The host IME**: requests no permissions, stores no data, and does not log the text typed.

## Usage count {#usage-count}

Versions with a **Send usage statistics** switch (formerly **Usage count**) under **Settings → General** in the manager report the items below when a start attempt ends, whether it succeeds or fails, failed pre-launch checks included. It is on by default. Earlier versions report nothing.

| What is reported | Possible values | What it is for |
|---|---|---|
| ModAVD version | for example `0.55.2` | Telling which version the rest is about |
| Android version | 14 / 17 | Deciding when to stop supporting Android 14 |
| Whether the data disk is encrypted | yes / no | Deciding when to remove data disk encryption |
| System and architecture | Windows 10 / Windows 11 / macOS / Linux, x64 / arm64 | Deciding how far to support each platform |
| GPU maker | NVIDIA / AMD / Intel / Qualcomm / Apple / other / unknown | Deciding whose GPU problems to fix first |
| Start result | success, or a fixed error code (such as `insufficient_memory`, `hypervisor_access_denied`, `launch_spawn_failed`, `emulator_exited_before_boot`, `emulator_exited_during_setup`, `kernelsu_setup_failed`, `precheck_path`, `precheck_acceleration`, `precheck_disk`, `precheck_data_encryption`, `precheck_disk_backing`) | Seeing which start failures are most common |

- **Not reported**: user name, computer name, installation ID, instance names, paths, which games are installed, GPU and processor models, error messages, logs, screenshots and crash dumps.
- **How often**: the same combination of Android version, encryption and start result is reported at most once a month for each system user. Whether it was reported is remembered only on your computer. A report that cannot be sent is dropped, is not retried and does not affect the start.
- **Who receives it**: [Sentry](https://sentry.io/privacy/), on servers in the United States, kept for 90 days and visible only to the ModAVD maintainers. Like any website, Sentry sees your IP address while receiving the report, but the record we get stores neither the IP address nor a location derived from it.
- **How to turn it off**: **Settings → General → Send usage statistics** in the manager. Starts from the command line or AUTO-MAS then report nothing either. If you only use the command line, write `{"enabled":false}` to `%LOCALAPPDATA%\ModAVD\boot-count.json`.
- **What was already reported**: the records contain nothing that identifies you, so we cannot find and delete one person's records. They are deleted automatically when they expire.

## What else we can see

Besides the usage count above, all we can see is what you post yourself in Issues and the problem reports you send to the feedback email.

This site is a set of static pages on GitHub Pages. It has no analytics scripts and loads no fonts from other sites. GitHub keeps its own access logs; see GitHub's privacy statement.
