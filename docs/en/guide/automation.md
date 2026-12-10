# Connecting automation tools

ModAVD connects to AUTO-MAS, MAA and other tools that work over ADB: see [AUTO-MAS](#auto-mas) for AUTO-MAS, [MAA](#maa) for MAA and [Other tools](#other) for the rest.

## AUTO-MAS {#auto-mas}

Check the release notes for your ModAVD version to find a compatible AUTO-MAS version.

1. Open **模拟器管理** (Emulator Management).
2. If you have no emulator configuration yet, click **手动添加模拟器** (Add emulator manually) and set the emulator type to **自动识别（推荐）** (Auto-detect (recommended)). If you already have such a configuration, use it.
3. In that configuration click **管理模拟器** (Manage emulators) → **添加魔改 AVD（内测）** (Add ModAVD (beta)), choose the folder you extracted in step 1 of [Install](./install), and click **检查** (Check).
4. When all the computer checks pass, click **添加** (Add). You can now manage the instances in this folder from AUTO-MAS.

If an item under **检查** (Check) does not pass, follow the hint. If virtualization does not pass, see [Install](./install#_3-turn-on-virtualization).

## MAA {#maa}

MAA currently only knows MuMu's screenshot interface, so it is set up as MuMu: ModAVD ships a MuMu-compatible shell (`mumu-shim`), screenshots go through its shared memory and taps through MaaTouch. If you run MAA on its own, follow [Connect MAA to ModAVD](./maa); if you use AUTO-MAS, there is nothing to set up — AUTO-MAS does it for you.

## Other tools {#other}

For other tools that connect over ADB, use the address you copy from **ADB** at the right end of the configuration line on the manager's instance card. Scripts that start and stop instances or change settings should use the [command line](../reference/cli); AI tools should use [MCP](../reference/mcp).
