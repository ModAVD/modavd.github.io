# Bundled scripts

[`package/`](https://github.com/ModAVD/ModAVD/tree/main/package) in the ModAVD repository holds a single script, `modavd-bridge.ps1`, which installs, removes and checks the [execution bridge](../archive/bridge) on Android 14 instances. It must also run on the PowerShell 5.1 that ships with Windows; for how to write and submit changes, see [package/README.en.md](https://github.com/ModAVD/ModAVD/blob/main/package/README.en.md).

Fetching components, exporting logs and copying the configuration info are in [the manager and CLI](./manager); send changes there.
