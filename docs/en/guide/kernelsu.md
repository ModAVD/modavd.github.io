# KernelSU (experimental)

The Android 17 new engine uses bundled KernelSU. You do not need to download the classic components described below. Root access for individual apps is off by default; see [KernelSU on the new engine](./next-engine#kernelsu) for its controls.

## Optional KernelSU for existing Android 14 instances {#classic}

KernelSU gives apps in Android root access and can install KernelSU modules. ModAVD enables it only on the instance you choose: it builds a separate boot image (ramdisk) with KernelSU for that instance and leaves the shared system image alone, so other instances are not affected. Only the Android 14 (API 34) image on Windows x86_64 is supported.

**Next Windows release:** The component panel will hide this option if there are no classic instances. Where classic instances already exist, these components will still be downloadable and marked “for Android 14 instances.” Ending Android 14 image downloads does not affect this download.

## Enabling it

1. Get the components: click “Components” in the manager's top bar, unfold “KernelSU components (experimental)” under “Optional components” and click “Download…”; or run `tools\modavd.exe components fetch --kernelsu`. If the components are not all there when you click “Enable KernelSU (experimental)…” in an instance's “More actions”, the manager takes you to this row first as well.
   - It downloads five files: the kernel module `kernelsu.ko`, plus `ksuinit`, `ksud`, `KernelSU.apk` and `meta-overlayfs.zip`. Each one is checked against a built-in size and SHA-256, and they go into `sdk\kernelsu\` in the root folder.
   - If you already have the five files, click “Use my own files…” in the same row, or run `components import-ksu <file or folder>…`. A `kernelsu.ko` you built yourself also needs `--lkm-sha256 <SHA-256>` and must match the full kernel version.
2. In the instance's “More actions”, click “Enable KernelSU (experimental)…”. After you confirm, the manager cold-boots the instance twice to activate the module system; the first time it may first check the guest data with the stock image. An instance that was shut down is shut down again afterwards. On the command line it is `ksu <i> install`, and `ksu <i> status` shows the state.
3. Import modules: in “More actions”, click “Import KernelSU modules…”. You can pick several `.zip` files at once; they are installed in dependency order and take effect after one cold boot. On the command line, `ksu <i> module install <zip>… [--no-reboot]` installs, `ksu <i> modules` lists the installed ones, and `ksu <i> module remove <id> [--no-reboot]` removes one.

## Risks

- Modules run as root in Android. Only use modules from sources you trust.
- With it enabled, the guest's existing root traces are still there, and there are more: the KernelSU manager app, the kernel module and so on. Games and apps may detect them, and some games refuse to run or penalize the account because of it.

## Known issues

- An instance with it enabled takes a few extra seconds to shut down each time (unmounting `/data` times out during Android's shutdown), and runs an extra disk check at its next start. No data loss was seen in testing; the cause is still being investigated, see [ModAVD/ModAVD#309](https://github.com/ModAVD/ModAVD/issues/309).
- With it enabled, system calls are slower (each about 12–25% slower), so the instance performs somewhat worse than without it. The effect on game frame rates has not been measured yet, see [ModAVD/ModAVD#311](https://github.com/ModAVD/ModAVD/issues/311). For performance measurements and benchmarks, use an instance without KernelSU.

## Removing it

- In “More actions”, click “Remove KernelSU…”, or run `ksu <i> uninstall`, to go back to the stock boot. The apps and data in the guest are kept by default.
- To also clear the KernelSU data and app, tick “Remove the KernelSU data and app installed by Manager (keep the shared module directory)”, or run `ksu <i> uninstall --purge --yes`.
- If the instance no longer starts after enabling it, shut it down, then remove it as above.

The kernel module comes from the official releases of [ModAVD/ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases), built for the kernel of ModAVD's system image; the other four files come from KernelSU and meta-overlayfs. ModAVD also mirrors original upstream KernelSU files under `upstream-v` tags in the same repository; older managers may download those files directly from upstream. None of the five files is in the package; they are downloaded only when you use the feature. For licenses, see [Licenses and source code](./license#third-party-apps).