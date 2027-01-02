# Connecting automation tools

Find the tool you use and follow its instructions:

| Your tool | Where to look | Screenshots |
|---|---|---|
| AUTO-MAS | [AUTO-MAS](#auto-mas) | Shared memory, set up for you |
| MAA | [Connect MAA to ModAVD](./maa) | Shared memory |
| MaaFramework tools such as M9A and MaaEnd | [Connect MaaFramework tools to ModAVD](./maafw) | Shared memory |
| The ALAS family: AzurPilot, ALAS, SRC | [Connect ALAS-family scripts to ModAVD](./alas) | AzurPilot: shared memory. ALAS and SRC: ADB |
| Other tools that work over ADB, your own scripts | [Other tools](#other) | Whatever the tool supports |

A screenshot takes a millisecond or two from shared memory, and a few hundred milliseconds over ADB.

## What you need to fill in {#basics}

Whatever the tool, it asks for the same few things:

- **Connection address** (also called ADB address or serial): `127.0.0.1:<port>`. Click the **A** mark on the instance card in the manager to copy it. The default is `20001 + 10 × number`: instance 0 is `127.0.0.1:20001`, instance 1 is `127.0.0.1:20011`.
- **ADB path**: `<ModAVD root>\sdk\platform-tools\adb.exe`. The root is the folder that holds `ModAVD.exe`.
- **Resolution**: change it in the instance settings; it applies from the next boot. New instances are 1080p landscape; the ALAS family only accepts 1280×720, so choose that for it.

Start the instance first, or the tool has nothing to connect to.

## AUTO-MAS {#auto-mas}

The oldest AUTO-MAS version that works is listed under [Requirements](./#requirements). When both need an update, update AUTO-MAS first, then ModAVD.

### Stable version (5.9)

1. Open "Emulators".
2. If you have no emulator configuration yet, click "Add manually" and set "Type" to "Automatic detection (recommended)". If you already have such a configuration, use it.
3. In that configuration click "Manage emulators" → "Add ModAVD (test)", choose the folder you extracted in step 1 of [Install](./install), and click "Check".
4. When everything under "PC checks" passes, click "Add". You can now manage the instances in this folder from AUTO-MAS.

In this version MAA and MFW scripts can use ModAVD; SRC and general scripts cannot select a ModAVD instance.

If an item under "PC checks" does not pass, follow the hint:

- adb or the system image is missing: open `ModAVD.exe`, click "Components" → "Download", then click "Check" again. The `补全组件.bat` file the hint may tell you to double-click no longer comes with the package.
- Virtualization does not pass: see [Install](./install#_3-turn-on-virtualization).

### Test version (5.10)

ModAVD support is now a plugin, and you add it in a different place:

1. Open "Plugin center" → "Market" and install "ModAVD Emulator Adapter".
2. Open "Game management", click "Add game", and set "Adapter plugin" to "ModAVD Emulator Adapter".
3. Set "ModAVD installation folder" to the folder you extracted in step 1 of [Install](./install), and click "Save".
4. In your script's settings, set "Emulator / Client" to the entry you just added, then pick the instance under "Instance / Device".

## MAA {#maa}

In MAA, pick "ModAVD" as the "Connection Preset". If you run MAA on its own, follow [Connect MAA to ModAVD](./maa), which also covers letting MAA start and stop the instance; if you use AUTO-MAS, there is nothing to set up — AUTO-MAS does it for you.

## Other tools {#other}

- **Tools that work over ADB**: fill in the connection address and ADB path as described [above](#basics).
- **Your own scripts**: start and stop instances and change settings with the [command line](../reference/cli); AI tools use [MCP](../reference/mcp). For screenshots and taps you can call the [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) library directly; the package has it as `extras\modavd_extras.dll`.
- **Tools that only know MuMu's screenshot interface**: if the tool lets you type in the MuMu folder and the instance number yourself, set the folder to `<ModAVD root>\mumu-shim`, and screenshots go through ModAVD's shared memory. See [Older MAA: set it up as MuMu](./maa#mumu) for how.
