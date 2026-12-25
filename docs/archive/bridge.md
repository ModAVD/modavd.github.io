# arm64 执行桥（已停止开发）

执行桥让一部分只有 arm64 版本的游戏能在安卓 14 实例上跑。它已经停止开发，[ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) 仓库已归档；装过桥的安卓 14 实例照常能用。安卓 17 默认用 Digitalis 转译，一般不用装桥，装过的见[新引擎的可选执行桥](#next-bridge)。

## 老实例的经典执行桥 {#classic-bridge}

经典引擎的桥默认只对 8 个包生效：《阴阳师》的 `com.netease.onmyoji` 和它的 6 个渠道包，再加《如鸢》国服 `com.lingxigames.yuan.cn`。0.36.0 起随 Release 主包提供，装在 `sdk\emulator\resources\modavd\`。

::: info 不碰游戏
执行桥**不修改、不打补丁、不绕过游戏或它的加固库，也不干预任何完整性或防篡改校验**。这是转译层的兼容性工程：让游戏自己装的钩子正确执行并返回。Intel Houdini 本来就是这么做的，同一个游戏在 Houdini 上就能跑。执行桥本身不改 Google 的转译层。只有经典引擎（Android 14）的 x86_64 实例会用管理器在本机生成的转译库补丁。原始镜像不变，补丁副本不随包分发。
:::

## 为什么需要它

x86_64 镜像靠 Google 的转译层跑 arm64 应用：系统库保持原生 x86_64，只转译应用自带的 arm64 库。

游戏的加固库会把系统库里一些函数入口改成指向它自己的 arm64 代码。真机上两边都是 arm64，没问题；在 x86_64 镜像上，原生代码一跳进 arm64 代码就崩，因为转译层只支持「转译代码调原生」，不支持反过来。执行桥用转译层自己导出的接口补上了这条路。原理、信号顺序和构建方法见归档仓库的 [bridge/README.md](https://github.com/ModAVD/ModAVDBridge/blob/main/bridge/README.md)。

## 只对名单里的游戏生效

- 经典执行桥的名单现在是 8 个包：《阴阳师》的 `com.netease.onmyoji` 和它的 6 个渠道包，再加《如鸢》国服 `com.lingxigames.yuan.cn`。
- 名单外的应用在进程启动后把执行桥改过的地方都撤回原样，行为和没装桥时一样。

## 装进实例

- **经典实例从 0.36.0 起不用自己装**：用管理器 `ModAVD.exe` 或命令行 `tools\modavd.exe start` 开机时，新建的和已有的实例都会自动带好桥。开机流程做完后桥还没装就装上，没生效就关机冷启动，最多三轮。第一次开机要多 1–2 分钟。
- 装好以后照常开机就行（管理器、命令行或 AUTO-MAS 都可以），桥一直在。
- 只用 AUTO-MAS 开机、从没用管理器开过的实例，这一版还不会自动装：用管理器把它开一次机就行。
- 桥装在实例自己的 system / vendor 覆盖层里，不动 Google 的原始镜像。
- 升级整包后，桥的文件和新包里的不一样时，下次由管理器或命令行开机时自动更新，多冷启动一次。
- 0.44.0 修了只有 arm64 版本的游戏起子进程时，子进程偶尔卡死或崩溃的问题。

实例里的系统安装器会换成 InstallerX-Revived，见[安卓 14 老实例](./#installerx)。

## 不想要桥

- 对已有实例运行 `tools\modavd.exe bridge <编号> uninstall`，之后开机都不再自动装（再 `install` 就恢复）；
- `start --no-bridge` 只管这一次；
- 只读检查用 `bridge <编号> verify`（实例要开着）。

## 退回 0.36.0 以前的版本之前 {#downgrade}

先在每一台安卓 14 实例上运行一次 `tools\modavd.exe bridge <编号> uninstall`，看到结果是「没装」再换包。不先卸就退版，那台实例的系统属性会指着一个已经不存在的库，所有只有 arm64 版本的应用都跑不起来，界面上也看不出来。

## 新引擎的可选执行桥 {#next-bridge}

执行桥已停止开发，一般不用装：0.57.0 起，Windows 新引擎默认用 Digitalis 转译，用不了时退回 Google 转译。

**0.54.0 起**，Windows 新引擎 Google Play 实例也可装桥。需要启用 KernelSU，且整包带齐新引擎的两件执行桥库。带库不等于给实例装桥。先正常关机，再对该实例运行 `modavd bridge <编号> install`。管理器会启动它、核对执行桥是否加载，再正常关机。复制实例不会继承启用状态。

启用后默认只对明日方舟官服（`com.hypergryph.arknights`）生效，不沿用经典引擎的游戏名单。没有装桥的实例不受影响。

- 不想用时，关机后点「⋯」→「执行桥」，点「停用并开机」，恢复原厂转译。停用后，只能通过命令行重新安装。
- 开机回到原厂路径并标为待恢复时，卡片按钮是「停用并开机」。它会用原厂转译开机，不删应用数据。只有告警、没有待恢复时，仍可在下次冷启动重试。

源码在 ModAVDBridge 仓库（已归档）的 [`bridge/`](https://github.com/ModAVD/ModAVDBridge/tree/main/bridge)，按 AGPL-3.0-or-later 发布。
