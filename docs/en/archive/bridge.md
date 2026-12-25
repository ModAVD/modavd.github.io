# The arm64 execution bridge (no longer developed)

The bridge lets some arm64-only games run on Android 14 instances. It is no longer developed and the [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) repository is archived; Android 14 instances that have it keep working. Android 17 translates with Digitalis by default and normally does not need the bridge. If you installed it there, see [the optional bridge on the new engine](#next-bridge).

## Classic bridge for existing instances {#classic-bridge}

The classic bridge applies by default to 8 packages: the official *Onmyoji* build `com.netease.onmyoji` and its 6 channel builds, plus `com.lingxigames.yuan.cn`, the CN build of 如鸢. From 0.36.0 it ships with the main Release package, installed in `sdk\emulator\resources\modavd\`.

::: info It does not touch the game
The bridge **does not modify, patch or bypass the game or its hardening libraries, and does not interfere with any integrity or anti-tamper check**. This is compatibility work on the translation layer: it makes the hooks the game installs itself execute and return correctly. Intel Houdini already works this way, and the same game runs on Houdini. The bridge itself does not change Google's translation layer. Only x86_64 instances on the classic engine (Android 14) use a copy of the translator library patched locally by the manager. The original image stays intact and the patched copy is never distributed.
:::

## Why it is needed

x86_64 images run arm64 apps through Google's translation layer: the system libraries stay native x86_64, and only the arm64 libraries that ship with the app are translated.

A game's hardening library redirects the entry points of some functions in the system libraries to its own arm64 code. On a real device both sides are arm64, so this is fine. On an x86_64 image, the native code crashes as soon as it jumps into arm64 code, because the translation layer only supports translated code calling native code, not the other way round. The bridge fills this gap using the interfaces the translation layer itself exports. For how it works, the signal order and how to build it, see [bridge/README.en.md](https://github.com/ModAVD/ModAVDBridge/blob/main/bridge/README.en.md) in the archived repository.

## Only for games on the list

- The classic bridge’s list is currently 8 packages: the official *Onmyoji* build `com.netease.onmyoji` and its 6 channel builds, plus `com.lingxigames.yuan.cn`, the CN build of 如鸢.
- For apps not on the list, after the process starts, everything the bridge changed is reverted, so they behave the same as when the bridge is not installed.

## Installing into an instance

- **Classic instances have not needed manual installation since 0.36.0**: when you start an instance with the manager `ModAVD.exe` or the CLI `tools\modavd.exe start`, both new and existing instances get the bridge automatically. If the bridge is not installed after the startup sequence finishes, it is installed; if it does not take effect, the instance is shut down and cold-booted, up to three rounds. The first boot takes 1–2 minutes longer.
- Once it is installed, start instances as usual (from the manager, the CLI or AUTO-MAS); the bridge stays in place.
- An instance that has only ever been started by AUTO-MAS and never by the manager is not installed automatically in this version: start it once with the manager.
- The bridge is installed in the instance's own system / vendor overlay and does not touch Google's original image.
- After a package upgrade, if the bridge files differ from the ones in the new package, the bridge is updated automatically the next time the manager or the CLI starts the instance, with one extra cold boot.
- 0.44.0 fixed the occasional hang or crash of a child process started by a game that only has an arm64 build.

The system installer in the instance is replaced by InstallerX-Revived; see [Android 14 instances](./#installerx).

## If you do not want the bridge

- For an existing instance, run `tools\modavd.exe bridge <index> uninstall`; after that, starts no longer install it automatically (run `install` again to restore it);
- `start --no-bridge` applies to that one start only;
- For a read-only check, use `bridge <index> verify` (the instance must be running).

## Before going back to a version earlier than 0.36.0 {#downgrade}

Run `tools\modavd.exe bridge <number> uninstall` once on each Android 14 instance, and swap the package only when the result says 没装 (not installed). If you go back without uninstalling, that instance keeps a system property pointing to a library that no longer exists. Every app that only has an arm64 build then fails to run, and nothing in the interface shows why.

## Optional bridge on the new engine {#next-bridge}

The bridge is no longer developed and you normally do not need it: from 0.57.0 the new engine on Windows translates with Digitalis by default and falls back to Google's translator if it cannot be used.

From **0.54.0**, Windows new-engine Google Play instances can use the bridge too. KernelSU must be enabled and the release package must include both new-engine bridge libraries. Bundled libraries do not install the bridge in any instance. Shut down the target instance before running `modavd bridge <index> install`. The manager starts it, checks that the bridge loaded, then shuts it down normally. Cloning does not carry over that choice.

Once enabled, the bridge applies by default only to the official CN build of *Arknights* (`com.hypergryph.arknights`), not the classic engine's game list. Instances without the bridge are not affected.

- To switch back to the stock translator, shut the instance down, open **⋯** → **Execution bridge** and click **Start without it**. Once it is off, the bridge can only be installed again from the command line.
- If boot falls back to the stock translator and the instance is marked for recovery, its card offers **Start without it**. This starts with the stock translator without deleting app data. If there is only a warning and recovery is not pending, the next cold boot can retry.

The source is in the [`bridge/`](https://github.com/ModAVD/ModAVDBridge/tree/main/bridge) folder of the archived ModAVDBridge repository, under AGPL-3.0-or-later.
