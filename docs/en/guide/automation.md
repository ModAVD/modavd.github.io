# Connecting automation tools

ModAVD connects to AUTO-MAS, MAA and other tools that work over ADB: see [AUTO-MAS](#auto-mas) for AUTO-MAS, [MAA](#maa) for MAA and [Other tools](#other) for the rest.

## AUTO-MAS {#auto-mas}

Check the release notes for your ModAVD version to find a compatible AUTO-MAS version. Before upgrading to the next ModAVD release, update the ModAVD adapter plugin in AUTO-MAS first.

1. Open **模拟器管理** (Emulator Management).
2. If you have no emulator configuration yet, click **手动添加模拟器** (Add emulator manually) and set the emulator type to **自动识别（推荐）** (Auto-detect (recommended)). If you already have such a configuration, use it.
3. In that configuration click **管理模拟器** (Manage emulators) → **添加魔改 AVD（内测）** (Add ModAVD (beta)), choose the folder you extracted in step 1 of [Install](./install), and click **检查** (Check).
4. When all the computer checks pass, click **添加** (Add). You can now manage the instances in this folder from AUTO-MAS.

If an item under **检查** (Check) does not pass, follow the hint. If virtualization does not pass, see [Install](./install#_3-turn-on-virtualization).

## MAA {#maa}

From v6.23.0 MAA can pick the "ModAVD" connection preset directly: screenshots come from the capture library in the ModAVD package, which reads the emulator's shared memory, and taps go through the same library or MaaTouch. If you run MAA on its own, follow [Connect MAA to ModAVD](./maa), which also covers letting MAA start and stop the instance; if you use AUTO-MAS, there is nothing to set up — AUTO-MAS does it for you.

## Other tools {#other}

For other tools that connect over ADB, use the address you copy from **ADB** at the right end of the configuration line on the manager's instance card. Scripts that start and stop instances or change settings should use the [command line](../reference/cli); AI tools should use [MCP](../reference/mcp). Tools that only know MuMu's screenshot interface can point their MuMu path at `<ModAVD root>\mumu-shim`, so screenshots also go through ModAVD's shared memory; see [Older MAA: set it up as MuMu](./maa#mumu) for how.
