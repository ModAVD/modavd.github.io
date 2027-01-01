# Privacy

Here "the emulator" means the programs under `sdk\emulator\` in the package: the emulator engine and the window program that shows its screen. They run on your Windows. The Android system and the apps in it are a separate matter; see below.

## The emulator does not contact Google in the background

The official Android Emulator contacts Google's servers in the background. ModAVD removes all of that:

| Behavior of the official build | ModAVD |
|---|---|
| Uploads usage statistics (including an installation ID, the system version and the usage events of the session) to `play.googleapis.com`, according to the settings or with `-metrics-collection` | Not uploaded, and no installation ID is created or read, even with that option |
| After a crash, uploads the crash dump to `clients2.google.com` according to the settings | Not uploaded. The dump stays on this machine |
| At boot (at most once per 4 hours), contacts `dl.google.com` with the installation ID, the system and the version to check for updates | No check |
| At boot, downloads feature flags from `dl.google.com` | Not downloaded. It uses the local cache or the copy shipped in the package |

The changes are in [`patches/engine/goldfish/`](https://github.com/ModAVD/ModAVD/tree/main/patches/engine/goldfish) in the ModAVD repository, in the patches whose titles start with `MAS local`. The matching patches for the window program are in [`patches/window/`](https://github.com/ModAVD/ModAVD/tree/main/patches/window).

**Exception**: F1 in the emulator window opens the extended controls. Their Location page fetches a map key from `dl.google.com` and loads Google Maps; if you do not open that page, nothing is contacted. The links on the Help, Feedback and similar pages open in a browser only when you click them.

The `-metrics-to-file` and `-metrics-to-console` options still work. They write the statistics to a local file or the console only when you give them explicitly.

## Android and its apps use the network as usual

The Android system, games, and the Google Play services in the image all go online as usual through the emulator's virtual network. That is their own traffic, just like on a phone. The emulator neither blocks nor changes it.

### The connectivity check may use Xiaomi's address {#captive-portal}

Android contacts a Google address to find out whether it is online. When that address cannot be reached (as on networks in mainland China), the manager replaces it with Xiaomi's `https://connect.rom.miui.com/generate_204`; otherwise games think there is no network. From then on Xiaomi can see the check requests and your IP address.

To use another address, write an HTTPS address you trust that returns HTTP 204 in `modavd.toml` in the instance folder. It takes effect at the next start:

```toml
[guest]
captive_portal_https_url = "https://probe.example.com/generate_204"
```

### A public DNS server is used when none of the PC's answers {#public-dns}

On Windows, from 0.61.2 on, the manager asks each of the PC's own DNS servers for `www.microsoft.com` before every start to see whether it answers. When none does, it also asks `223.5.5.5` (Alibaba Cloud), `119.29.29.29` (Tencent Cloud DNSPod), `8.8.8.8` (Google) and `1.1.1.1` (Cloudflare), and gives Android the one that answers first. Until the instance shuts down, that server can see the names Android looks up and your IP address. As long as one of the PC's own servers works, no public one is used.

To never use a public server, turn the check off in `modavd.toml` in the instance folder. It takes effect at the next start:

```toml
[emulator]
next_dns = "off"
```

## Android trusts this PC's adb automatically {#adb-key}

On Windows, Android 17 instances with an unencrypted data disk and KernelSU on (the default for new ones) add this PC's adb public key to Android's list of trusted computers at every start. Scripts and tools such as MAA can then connect without anyone having to click **Allow** in Android.

- The key comes from `%USERPROFILE%\.android\adbkey.pub` of the current Windows user, without the user name and computer name in that file. The private key is not read.
- Keys of other computers in the list are not changed.

To stop this, turn it off in `modavd.toml` in the instance folder. It takes effect at the next start:

```toml
[guest]
next_control = "off"
```

With it off, the manager can only shut the instance down through adb, so there is no normal shutdown while adb cannot connect. Keys that are already in the list stay there. To remove them, choose **Revoke USB debugging authorizations** in Android's developer options.

## Crash dumps stay on this machine {#crash-dumps}

- Location: `<root folder>\runtime\next\tmp\emu-dev-crash-<version>.db\`.
- Old dumps are deleted at boot once they are about 7 days old or the total exceeds 64 MiB.
- Contents: the thread stacks of the emulator process, memory fragments and local paths, which contain the Windows user name.
- If you do not want to keep them, shut down all instances and delete this folder.

## Bundled scripts and programs

- **Downloading components** (**Download** in the manager, or `tools\modavd.exe components fetch`): connects to the network only when you click it or run it. It contacts the download source you chose (automatic: googledownloads.cn, mirrors.cloud.tencent.com and dl.google.com in turn), to download the license agreement list, adb and the system image. The requests carry only ordinary download information (the user agent is `ModAVDManager/<version>`) and no identifier. The process is logged in `logs\fetch-components.log` in the folder. The download source you chose is stored only on your computer.
- **Export logs** (**Problem reports** in the manager, or `tools\modavd.exe collect-info`): only reads files and packs them on this machine. It does not connect to the network and does not upload anything. It reads the emulator and AUTO-MAS logs and the crash dumps, and takes a screenshot of a running instance. It does not touch the instances' disk images, or the `config` and `data` folders where AUTO-MAS stores account passwords. Whether to send the zip is up to you. Do not upload crash dumps publicly; if you want to send them, send them by email, see [Report a problem](./feedback).
- **Copy configuration info** (same place, or `tools\modavd.exe report-config`): only gathers the computer configuration and the games installed in the instances on this machine, copies it to the clipboard and shows it. It does not connect to the network. Read it before you post it.
- **The manager `ModAVD.exe`**: starts a local server that listens only on 127.0.0.1. The pages are embedded in the program. What connects to the network: downloading components above and the optional components, checking for and installing updates (opening **Settings** checks once, contacting both MirrorChyan and GitHub in versions after 0.59.0, and the source you chose in 0.59.0 and earlier, then GitHub if MirrorChyan gives no answer), and the [usage count](#usage-count) below.
- **Phone access** (off by default): once on, the manager also accepts connections from paired phones, which connect to the computer directly within the same local network only, over unencrypted HTTP; see [Phone access](./manager#phone). The settings and paired phones are stored in `%LOCALAPPDATA%\ModAVD\phone-<hash of the root folder>.json`, with only a hash of each phone's key and of each public network you allowed. The names and addresses of phones are written only to the log on this computer and are left out of exported logs; pairing codes, pictures and typed text are never logged.
- **The host IME**: requests no permissions, stores no data, and does not log the text typed.

## Usage count {#usage-count}

The manager reports the items below when a start attempt ends, whether it succeeds or fails, failed pre-launch checks included. It is on by default.

| What is reported | Possible values | What it is for |
|---|---|---|
| ModAVD version | for example `0.55.2` | Telling which version the rest is about |
| Android version | 14 / 17 | Deciding when to stop supporting Android 14 |
| Whether the data disk is encrypted | yes / no | Deciding when to remove data disk encryption |
| System and architecture | Windows 10 / Windows 11 / macOS / Linux, x64 / arm64 | Deciding how far to support each platform |
| GPU maker | NVIDIA / AMD / Intel / Qualcomm / Apple / other / unknown | Deciding whose GPU problems to fix first |
| Start result | success, or a fixed error code (such as `insufficient_memory`, `hypervisor_access_denied`, `graphics_driver_too_old`, `graphics_card_too_old`, `launch_spawn_failed`, `emulator_crashed_before_boot`, `emulator_exited_before_boot`, `emulator_exited_during_setup`, `kernelsu_setup_failed`, `precheck_path`, `precheck_acceleration`, `precheck_disk`, `precheck_data_encryption`, `precheck_disk_backing`) | Seeing which start failures are most common |
| Environment | `production`, `development` or `test` | Keeping everyday use separate from development and regression tests |
| Random user ID | A 128-bit ID generated at random on this computer when it first sends a report for that environment | Estimating how many system accounts encountered the same problem in each environment |

The manager, the command line and all installations on this computer share the same reporting settings for each system account. Each environment has its own ID. It stays the same across months and upgrades, so reports from that account in the same environment can be linked over time. The ID is stored in `boot-count-<environment>.id` in the user's settings folder, for example `%LOCALAPPDATA%\ModAVD\boot-count-production.id` on Windows.

- **Environment** — Starts from regression scripts always count as `test`. Otherwise, development builds from source, PR previews and root folders with a non-default `portBase` count as `development`. All other starts count as `production`.
- **Not reported** — User name, computer name, installation ID, instance names, paths, port numbers, installed games, GPU and processor models, error messages, logs, screenshots and crash dumps. The manager does not read hardware serial numbers to generate the ID.
- **Frequency** — For each system account and environment, the manager reports the same combination of Android version, disk encryption and start result at most once per UTC day (versions up to 0.61.1 report at most once a month, without the environment or the random user ID). Only your computer keeps track of which combinations it has reported. Failed reports are dropped without a retry and do not affect startup. One person may use several accounts, and several people may share an account. These reports cannot tell us the actual number of people or the percentage of successful starts.
- **Recipient** — [Sentry](https://sentry.io/privacy/) stores reports on servers in the United States for 90 days. Only ModAVD maintainers can view them. Like any website, Sentry sees your IP address when receiving the report. The records we receive contain neither your IP address nor a location derived from it.
- **Turning it off** — In the manager, turn off **Settings → General → Send usage statistics** to clear the locally stored IDs. If you turn reporting back on, the next report will use a new ID. If you only use the command line, writing `{"enabled":false}` to `%LOCALAPPDATA%\ModAVD\boot-count.json` stops reporting but leaves existing IDs in place.
- **After you turn it off** — Both methods also stop reports from the command line and AUTO-MAS. A report that already passed the final check may still be sent. Reports already sent stay on the server until they expire and are automatically deleted.

## What else we can see

Besides the usage count above, all we can see is what you post yourself in Issues, the problem reports you send to the feedback email, and what you submit on the "Lowest settings per game" page.

### Lowest settings per game {#player-reports}

What you fill in on [that page](./players) is passed to the Feishu form when you open it, and is saved in a Feishu Base table only when you click 匿名提交 (Submit anonymously). Only the maintainers can see the whole table. Like any website, Feishu sees your IP address.

For what this site publishes, see [What becomes public](./players#public). To withdraw a report, tell us which one it is in one of the ways listed in [Report a problem](./feedback).

This site is a set of static pages on GitHub Pages. It has no analytics scripts and loads no fonts from other sites. GitHub keeps its own access logs; see GitHub's privacy statement.
