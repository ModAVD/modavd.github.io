# Bundled scripts

**What you change**: the scripts that ship in the ModAVD package, in [`package/`](https://github.com/ModAVD/ModAVD/tree/main/package) of the ModAVD repository. The only script in the package now is `modavd-bridge.ps1`, in the package's `tools\` folder. It is byte-identical to the file shipped in the package:

| File | What it does |
| --- | --- |
| `modavd-bridge.ps1` | Installs, removes or checks the arm64 execution bridge on an instance; see [Development: arm64 execution bridge](./bridge#installing-into-an-instance) |

Fetching the components, collecting a problem report and copying the configuration info are not bundled scripts; they are in the manager and the CLI. To change them, send a PR to [ModAVDManager](https://github.com/ModAVD/ModAVDManager); see [Manager and CLI](./manager).

## Writing rules

- They must also run on the Windows PowerShell 5.1 that ships with Windows, because it is the default on users' machines:
  - save `.ps1` files as UTF-8 with BOM;
  - `.gitattributes` makes this directory store files as they are, with no line-ending conversion. When you send a PR, keep the file's original line endings and BOM: the bytes in the repository are the bytes in the release package.
- No hard-coded local paths. adb goes only through the private port in `mas-avd.json` in the ModAVD root folder and never touches 5037.
- Before restarting or shutting down, run `adb shell sync` first, then end the emulator.

## Hardware

To run it for real on an installed ModAVD, you need to start an instance; for the hardware requirements, see the table in [Areas and common requirements](./overview#hardware-by-area).

## Verification

Run `modavd-bridge.ps1` with PowerShell 5.1 on Windows 10 and 11, and under different system languages.

## Delivery

Open an issue to say so first, then send a PR. Once merged, it ships with the next Release, and the release notes will say so. The license is AGPL-3.0-or-later.

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
