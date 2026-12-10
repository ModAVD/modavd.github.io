# 接入自动化工具

ModAVD 可以接 AUTO-MAS、MAA，以及其他经 ADB 连接的工具：AUTO-MAS 见[接入 AUTO-MAS](#auto-mas)，MAA 见 [MAA](#maa)，其他工具见[其他工具](#other)。

## AUTO-MAS {#auto-mas}

先看所用 ModAVD 版本的发布说明，确认兼容的 AUTO-MAS 版本。

1. 打开「模拟器管理」。
2. 还没有模拟器配置的话，点「手动添加模拟器」，把模拟器类型选成「自动识别（推荐）」；已经有这种配置的直接用它。
3. 在这个配置里点「管理模拟器」→「添加魔改 AVD（内测）」，选[安装](./install)第 1 步解压的文件夹，点「检查」。
4. 电脑检查全部通过后点「添加」，就可以在 AUTO-MAS 里管理这个目录下的实例。

「检查」里哪一项没通过，就按提示处理；虚拟化没通过见[安装](./install#_3-开启虚拟化)。

## MAA {#maa}

MAA 现在只认 MuMu 的截图接口，所以在 MAA 里按 MuMu 配：ModAVD 带一个 MuMu 兼容外壳 `mumu-shim`，截图走它的共享内存，点击走 MaaTouch。单独用 MAA 的照[用 MAA 连 ModAVD](./maa)配；用 AUTO-MAS 的不用看，AUTO-MAS 会自动配好。

## 其他工具 {#other}

别的经 ADB 连接的工具，用管理器实例卡片配置行右端「ADB」复制到的地址连。脚本要开关实例、改设置，用[命令行](../reference/cli)；AI 工具用 [MCP](../reference/mcp)。
