# 接入自动化工具

先找到你用的工具，照对应的说明配：

| 你用的工具 | 看哪里 | 截图 |
|---|---|---|
| AUTO-MAS | [AUTO-MAS](#auto-mas) | 读共享内存，自动配好 |
| MAA | [用 MAA 连 ModAVD](./maa) | 读共享内存 |
| MFW 系：M9A、MaaEnd 等用 MaaFramework 做的工具 | [用 MFW 系工具连 ModAVD](./maafw) | 读共享内存 |
| ALAS 系：AzurPilot、ALAS、SRC | [用 ALAS 系脚本连 ModAVD](./alas) | AzurPilot 读共享内存，ALAS 和 SRC 走 ADB |
| 别的经 ADB 连接的工具、自己写的脚本 | [其他工具](#other) | 看工具自己支持什么 |

读共享内存一张截图一两毫秒，走 ADB 要几百毫秒。

## 连接时要填的东西 {#basics}

不管用哪个工具，要填的都是这几样：

- **连接地址**（也叫 ADB 地址、Serial）：`127.0.0.1:<端口>`。在管理器里点实例卡片上的「A」标记就复制下来。默认是 `20001 + 10 × 编号`：0 号 `127.0.0.1:20001`，1 号 `127.0.0.1:20011`。
- **ADB 路径**：`<ModAVD 根目录>\sdk\platform-tools\adb.exe`。根目录就是 `ModAVD.exe` 所在的文件夹。
- **分辨率**：在实例设置里改，下次开机生效。新建的实例默认 1080p 横屏；ALAS 系只认 1280×720，要改成 720p。

实例要先开机，工具才连得上。

## AUTO-MAS {#auto-mas}

AUTO-MAS 的最低版本见[适用环境](./#适用环境)。两边都要更新时，先更新 AUTO-MAS，再更新 ModAVD。

### 正式版（5.9）

1. 打开「模拟器管理」。
2. 还没有模拟器配置的话，点「手动添加模拟器」，把「模拟器类型」选成「自动识别（推荐）」；已经有这种配置的直接用它。
3. 在这个配置里点「管理模拟器」→「添加 ModAVD（内测）」，选[安装](./install)第 1 步解压的文件夹，点「检查」。
4. 「电脑检查」全部通过后点「添加」，就可以在 AUTO-MAS 里管理这个目录下的实例。

这一版里能用 ModAVD 的是 MAA 和 MFW 脚本，SRC、通用脚本选不了 ModAVD 的实例。

「电脑检查」里哪一项没通过，就按提示处理：

- 缺 adb 或系统镜像：打开 `ModAVD.exe`，点「组件」→「下载组件」，下完再点「检查」。提示里要双击的「补全组件.bat」已经不随包带了。
- 虚拟化没通过：见[安装](./install#_3-开启虚拟化)。

### 测试版（5.10）

ModAVD 改由插件支持，入口也换了：

1. 打开「插件中心」→「市场」，安装「ModAVD 模拟器适配」。
2. 打开「游戏管理」，点「添加游戏」，「适配插件」选「ModAVD 模拟器适配」。
3. 「ModAVD 安装目录」选[安装](./install)第 1 步解压的文件夹，点「保存」。
4. 在托管里把「模拟器 / 客户端」选成刚添加的这一项，再在「实例 / 设备」里选实例。

## MAA {#maa}

MAA 在「连接配置」里直接选「ModAVD」。单独用 MAA 的照[用 MAA 连 ModAVD](./maa)配，那一页也写了怎么让 MAA 开关实例；用 AUTO-MAS 的不用看，AUTO-MAS 会自动配好。

## 其他工具 {#other}

- **经 ADB 连接的工具**：照[上面](#basics)填连接地址和 ADB 路径。
- **自己写的脚本**：开关实例、改设置用[命令行](../reference/cli)；AI 工具用 [MCP](../reference/mcp)；截图和点击可以直接调 [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) 这个库，随包的文件是 `extras\modavd_extras.dll`。
- **只认 MuMu 截图接口的工具**：能自己填 MuMu 安装路径和实例编号的，把路径填成 `<ModAVD 根目录>\mumu-shim`，截图就走 ModAVD 的共享内存，配法参照[旧版 MAA：按 MuMu 配](./maa#mumu)。
