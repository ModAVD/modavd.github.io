# 升级

升级就是关掉所有实例后，把新的 Release 包整个解压到旧的根目录（例如 `D:\ModAVD`），覆盖同名文件。实例、游戏和登录状态都在 `avd\` 里，新包里没有这个文件夹，不会被动到；AUTO-MAS 里也不用重新添加。

包根有 `ModAVD.exe`（管理器）和 `tools\` 里的 `modavd.exe`（命令行）、`modavd-bridge.ps1`，`components\` 里有宿主输入法 `modavd-ime.apk` 等。只换 `sdk\emulator\` 会少了它们。

## 哪些会换，哪些不动

| 路径 | 升级时 |
|---|---|
| `sdk\emulator\` | 模拟器本体，用新包里的覆盖。覆盖不会删掉新版拿掉的文件；想顺便清掉，解压前先删掉旧的这个文件夹（见步骤 3） |
| `ModAVD.exe`（管理器） | 用新包里的覆盖 |
| `tools\`：`modavd.exe`（命令行）、`modavd-bridge.ps1`（arm64 执行桥的安装 / 卸载 / 检查） | 用新包里的覆盖。旧的 `tools\` 里如有 `fetch-components.ps1`、`collect-info.ps1`、`report-config.ps1`（旧包留下的），用 `modavd update` 升级会自动删掉，手动覆盖时会留着，不碍事，可以自己删 |
| `components\`：`de.jrpie.android.launcher_57.apk`（µLauncher）、`modavd-ime.apk`（宿主输入法）、`installerx-revived.apk`（系统安装器，见 [arm64 执行桥](./apps#installerx)） | 用新包里的覆盖 |
| `LICENSES\`、`modavd-manifest.json` | 用新包里的覆盖 |
| `说明.txt`（旧包根里如有，是旧包留下的） | 新包里没有，用法看管理器和本站。用 `modavd update` 升级会自动删掉，手动覆盖时会留着，可以自己删 |
| `补全组件.bat`、`收集问题信息.bat`、`复制配置信息.bat`（旧包根里如有，是旧包留下的） | 新包里没有，三件事在管理器和命令行里做（见[安装](./install)和[反馈问题](./feedback)）。用 `modavd update` 升级会自动删掉这三个文件，手动覆盖时会留着，不碍事，可以自己删 |
| `avd\` | **不动**，新包里没有这个文件夹。实例、游戏和登录状态都在这里 |
| `sdk\platform-tools\`、`sdk\system-images\` | 不动，新包里也没有。新版要求的版本变了时，Release 说明里会写，届时在管理器里再点「补全组件」，或运行 `tools\modavd.exe components fetch` |
| `mas-avd.json`、`logs\` | 不动。这是 AUTO-MAS 和模拟器自己写的 |

## 步骤

1. 关掉所有实例：AUTO-MAS 里开的，以及管理器 `ModAVD.exe` 里开的；开着 `ModAVD.exe` 的话，也把它的窗口关掉。稍等半分钟，模拟器的附属进程退出要十几秒；确认任务管理器里没有 `qemu-system-x86_64` 进程。
2. 下载新的 Release 包。压缩包里没有外层文件夹，`sdk\`、`tools\` 这些直接在压缩包的根上。
3. （可选）想顺便清掉新版拿掉的旧文件，先删掉旧根目录里的 `sdk\emulator\`。只删这一个文件夹，`avd\` 和 `sdk\` 下的其他文件夹都不要动。
4. 把新包整个解压到旧的根目录，遇到同名文件一律替换。右键「全部解压缩」默认会新建一个和压缩包同名的文件夹，要把目标改成旧的根目录；用 7-Zip 时也是选旧的根目录作目标，不要用「解压到 <包名>\」。覆盖时提示文件被占用，是模拟器的附属进程还没退出，再等一会儿重试。
5. 打开 `sdk\emulator\source.properties`，确认 `Pkg.BuildId` 是新版本号（例如 `0.44.0`）。
6. 不用重新下载组件，AUTO-MAS 里也不用重新添加，照常开机即可。

## 从内测包升级

内测包（例如 `ModAVD-37.2.10-mas25`）自带 adb 和系统镜像，和「补全组件」下载的是同一版本，所以：

- 按上面的步骤把新包整个解压到内测包的根目录。内测包里没有的文件（例如 `LICENSES\`、`ModAVD.exe`）会一起放进去；
- 不需要再补全组件。在命令行里运行 `tools\modavd.exe components fetch` 也没关系，它会显示组件都已齐全并跳过。

内测包里的旧实例可以直接用新版开机。

## 退回旧版本

::: warning 先卸执行桥
退回 0.36.0 以前的版本之前，先在每一台实例上运行一次 `tools\modavd.exe bridge <编号> uninstall`，看到结果是「没装」再换包。

不先卸就退版，那台实例可能变成系统属性指着一个已经不存在的库，所有只有 arm64 版本的应用都跑不起来，界面上也看不出来。
:::

## 版本太旧时

AUTO-MAS 会检查模拟器的版本号（`Pkg.BuildId`），太旧时拒绝开机并提示更新。按上面的步骤换成新版即可。

## 版本号怎么读

版本号写成 `0.<Y>.<Z>`：

- 0 表示还在内测；
- 中间那位 Y 只在模拟器重新编译时加；
- 只换管理器、截图库这些组件、模拟器没重新编译时，加最后一位 Z；
- `Pkg.BuildId` 写的是模拟器那次重新编译对应的版本号 `0.<Y>.0`，例如 0.44.0 的是 `0.44.0`；只换组件的 `0.44.x` 里也还是 `0.44.0`。
