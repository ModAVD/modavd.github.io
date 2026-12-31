# 升级

## 在管理器里更新 {#update}

0.54.0 及以后的版本都这样更新：点顶栏的「设置」，在「更新」里点「更新」。管理器会下载并核对新版，关掉开着的实例，换好文件，再自己重新打开。

- 实例、游戏和登录状态都在 `avd\` 里，更新不动它。组件不用重新下载，AUTO-MAS 里也不用重新添加。
- 更新源在同一处选：GitHub，或 Mirror 酱（要填 CDK）。它决定从哪里下载。
- 0.59.0 之后的版本，不管选哪个更新源，有没有新版本都以 Mirror 酱为准，查不到时才看 GitHub。GitHub 上先出了更高的版本时，会另外提示「GitHub 已发布 …，Mirror 酱尚未同步」。0.59.0 及以前的版本按所选的更新源查。
- 0.59.0 之后的版本，两个更新源用的都是标准包，已装的社区界面不会跟着升级，见[社区界面](#community-ui)。
- <a id="home-screen"></a>有安卓 14 实例的，更新会留下本机的经典引擎，见[安卓 14 老实例](../archive/#keep)。

用命令行时，先关掉所有实例，右键托盘图标点「退出」关掉管理器，再在根目录运行：

```powershell
.\tools\modavd.exe update install
```

更新中途断了，运行 `.\tools\modavd.exe update recover`，它会补完或退回上次的更新。

## Linux 整包 {#linux}

Linux x64 整包只能在管理器里更新：先保存游戏进度，运行根目录里的 `./modavd-gui`，在「设置」→「更新」里点「更新」。

- 每次都从 GitHub 下载整包，不能用 Mirror 酱。
- `sdk`、`avd` 和 `mas-avd.json` 不动。
- 命令行不能更新，只能用 `./modavd update check` 查有没有新版。
- 提示不能自动更新时，不要把新包直接解压到旧包上，照[手动更新 Linux 整包](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/maintenance.md#手动更新-linux-整包)做。

## 预览版 {#preview}

重编了引擎或窗口的版本，正式发布前可能先出预览版，版本号写成 `0.<Y>.<Z>-beta.<K>`，目前只有 Windows 整包。预览版可能还没做完上机测试，更新前请先备份重要的实例和数据。

在管理器「设置」→「更新」→「更新通道」选「预览版」，之后就会在正式版和预览版里取较新的一个。这个设置只管当前的安装目录，默认是「正式版」。

- 正式版发布后，直接在管理器里更新过去就行。
- 换回「正式版」不会降级：现在装着的预览版会留着，等有更新的正式版再更新。等不及的话，从 [Releases](https://github.com/ModAVD/ModAVD/releases/latest) 下载正式版，解压到新的文件夹里用，原来的目录留着。
- 「设置」里没有「更新通道」的管理器，不要在原目录里换上预览版。先更新到最新的正式版，或者把预览版解压到新的文件夹里用。
- 命令行只想这一次查预览版，加 `--channel beta`：`.\tools\modavd.exe update check --channel beta`。

用预览版遇到问题，[提 issue](https://github.com/ModAVD/ModAVD/issues) 时写明完整的版本号。

## 0.53.0 及更早的版本 {#from-old}

<a id="update-guards"></a><a id="从内测包升级"></a>这些版本不能在管理器里直接更新到现在的版本。先照下面的[手动换包](#manual)换到 [0.56.0](https://github.com/ModAVD/ModAVD/releases/tag/v0.56.0) 整包，再在管理器里更新。内测包（例如 `ModAVD-37.2.10-mas25`）也这样升级。

## 手动换包 {#manual}

::: warning 有安卓 14 实例时，最多手动换到 0.56.0
0.56.1 起的整包不带经典引擎。手动换上去，安卓 14 实例就开不了机；要在管理器里更新。
:::

1. 关掉所有实例，右键托盘图标点「退出」关掉管理器。稍等半分钟，确认任务管理器里没有 `qemu-system-x86_64` 进程。
2. 删掉根目录里的 `sdk\emulator\`。只删这一个文件夹，`avd\` 和 `sdk\` 下的其他文件夹都不要动。
3. 把新包（分两个包的版本用标准包）整个解压到根目录，同名文件一律替换。压缩包里没有外层文件夹；「全部解压缩」默认会新建一个文件夹，要把目标改成根目录。提示文件被占用时，等一会儿再重试。
4. 打开 `ModAVD.exe`，在「设置」的「更新」里核对当前版本，然后照常开机。

## 社区界面 {#community-ui}

社区界面是社区维护的管理器界面：`ModAVD-NuxtUI(beta).exe` 和 `ModAVD-FlutterUI(beta).exe`。0.59.0 之后，它们只在 GitHub 的 full 包（`ModAVD-<版本>-win-x64-full.zip`）里，不随更新升级。更新到 0.59.0 之后的版本时：

| 从哪个版本更新 | 已装的社区界面 |
|---|---|
| 0.56.0 及以后 | 原样保留，停在原来的版本 |
| 0.55.2 及更早 | 会被移除，可以照下面的步骤取回 |

实例和数据都不受影响。更新或取回社区界面：

1. 右键托盘图标点「退出」关掉管理器，社区界面开着的也关掉。
2. 从 [ModAVD Releases](https://github.com/ModAVD/ModAVD/releases) 下载 full 包，版本要和本机的整包相同，解压到另一个文件夹。0.59.0 及以前只有一个包 `ModAVD-<版本>-win-x64.zip`，社区界面就在里面，下它就行。
3. 把里面的 `ModAVD-NuxtUI(beta).exe`、`ModAVD-FlutterUI(beta).exe` 和 `ui` 文件夹复制到安装目录，同名文件一律替换。只复制这三样，不要用整个包覆盖安装目录。

## 哪些会换，哪些不动 {#files}

| 路径 | 升级时 |
|---|---|
| `ModAVD.exe`、`tools\`、`sdk\emulator\`、`components\`、`extras\`、`mumu-shim\`、`LICENSES\`、`modavd-manifest.json` | 换成新包里的 |
| `avd\` | **不动**。实例、游戏和登录状态都在这里 |
| `ModAVD-NuxtUI(beta).exe`、`ModAVD-FlutterUI(beta).exe`、`ui\` | 从 0.56.0 及以后更新到 0.59.0 之后的版本时不动，见[社区界面](#community-ui) |
| `sdk\platform-tools\`、`sdk\system-images\` | 不动。新版要求的版本变了时，管理器的「组件」会提示下载 |
| `mas-avd.json`、`logs\` | 不动 |

## 退回旧版本 {#downgrade}

<a id="退回旧版本"></a>旧版本的管理器不认识安卓 17 实例。先把实例都正常关机，把旧版本解压到另一个目录里用，保留当前的根目录。要在同一个根目录里退版，先看[退回旧版本之前](./next-engine#downgrade)。

根目录里有安卓 14 实例、要退回 0.36.0 以前的，还要先[卸掉执行桥](../archive/bridge#downgrade)。

## 版本号怎么读 {#version}

<a id="版本号怎么读"></a>整包版本号写成 `0.<Y>.<Z>`：

- 0 表示还在内测；
- 重编新引擎时，或有需要单独区分的大改动时，加中间那位 Y；
- 只换窗口程序、管理器或组件时，加最后一位 Z；
- 后面带 `-beta.<K>` 的是这个版本的[预览版](#preview)，比同号的正式版旧。

管理器和各组件有自己的版本号，和整包的不同。本机的整包版本在管理器「设置」的「更新」里看。
