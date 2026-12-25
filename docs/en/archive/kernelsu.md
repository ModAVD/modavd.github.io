# KernelSU (Android 14, experimental)

The Android 17 new engine uses bundled KernelSU. You do not need to download the classic components described below. Root access for individual apps is off by default; see [KernelSU on the new engine](../guide/next-engine#kernelsu) for its controls.

## Optional KernelSU for existing Android 14 instances {#classic}

KernelSU gives apps in Android root access and can install KernelSU modules. ModAVD enables it only on the instance you choose: it builds a separate boot image (ramdisk) with KernelSU for that instance and leaves the shared system image alone, so other instances are not affected. Only the Android 14 (API 34) image on Windows x86_64 is supported.

**Windows from 0.54.0:** The **Components** page hides this option if there are no classic instances. Where classic instances already exist, these components are still downloadable and marked “For Android 14 instances only”. Ending Android 14 image downloads does not affect this download.

## Enabling it

1. Get the components: click **Components** in the manager's top bar and click **Download** in the **KernelSU** row under **Optional components**; or run `tools\modavd.exe components fetch --kernelsu`. While the components are not all there, the **KernelSU** page in an instance's settings says so, and **Download in Components** there leads to this row too.
   - It downloads five files: the kernel module `kernelsu.ko`, plus `ksuinit`, `ksud`, `KernelSU.apk` and `meta-overlayfs.zip`. Each one is checked against a built-in size and SHA-256, and they go into `sdk\kernelsu\` in the root folder.
   - If you already have the five files, click **Choose files…** in the same row, or run `components import-ksu <file or folder>…`. A `kernelsu.ko` you built yourself also needs `--lkm-sha256 <SHA-256>` and must match the full kernel version.
2. Click **⋯** on the instance's card → **KernelSU**, then **Enable**. The manager cold-boots the instance twice to activate the module system; the first time it may first check the guest data with the stock image. While the instance is running you are asked first (**Shut down and enable**); afterwards it is running or off again, as before. On the command line it is `ksu <i> install`, and `ksu <i> status` shows the state.
3. Install modules: click **Install modules…** on the **KernelSU** page. You can pick several `.zip` files at once; they are installed in dependency order and take effect after one cold boot. While the instance is running, the same page lists the installed modules and uninstalls them one by one. On the command line, `ksu <i> module install <zip>… [--no-reboot]` installs, `ksu <i> modules` lists the installed ones, and `ksu <i> module remove <id> [--no-reboot]` removes one.

## Risks

- Modules run as root in Android. Only use modules from sources you trust.
- With it enabled, the guest's existing root traces are still there, and there are more: the KernelSU manager app, the kernel module and so on. Games and apps may detect them, and some games refuse to run or penalize the account because of it.

## Known issues

- An instance with it enabled takes a few extra seconds to shut down each time (unmounting `/data` times out during Android's shutdown), and runs an extra disk check at its next start. No data loss was seen in testing; the cause is still being investigated, see [ModAVD/ModAVD#309](https://github.com/ModAVD/ModAVD/issues/309).
- With it enabled, system calls are slower (each about 12–25% slower), so the instance performs somewhat worse than without it. The effect on game frame rates has not been measured yet, see [ModAVD/ModAVD#311](https://github.com/ModAVD/ModAVD/issues/311). For performance measurements and benchmarks, use an instance without KernelSU.

## Removing it

- On the **KernelSU** page, click **Turn off KernelSU**, or run `ksu <i> uninstall`, to go back to the stock boot. The apps and data in the guest are kept by default.
- To also delete the KernelSU app and its grants, tick **Also delete the KernelSU app and its grants (cannot be undone); installed modules are kept** when you confirm, or run `ksu <i> uninstall --purge --yes`. Where KernelSU is already off and this data is left, the page offers **Delete leftover data**.
- If the instance no longer starts after enabling it, shut it down, then turn it off as above.

The kernel module comes from the official releases of [ModAVD/ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases), built for the kernel of ModAVD's system image; the other four files come from KernelSU and meta-overlayfs. ModAVD also mirrors original upstream KernelSU files under `upstream-v` tags in the same repository; older managers may download those files directly from upstream. None of the five files is in the package; they are downloaded only when you use the feature. For licenses, see [Licenses and source code](../guide/license#third-party-apps).
