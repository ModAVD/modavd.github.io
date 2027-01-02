# 许可证与源码

## ModAVD 仓库里的内容

- **除 `package/`、`assets/` 和 `patches/` 下的 `.patch` 补丁以外**（README 等文档、`docs/`、`scripts/`、`tools/`、`.github/` 等）：Apache License 2.0，见仓库根目录的 [LICENSE](https://github.com/ModAVD/ModAVD/blob/main/LICENSE)。Copyright 2026 qiyinxi。文件头另写了许可证的按文件头。
- `package/`（随包脚本）按 AGPL-3.0-or-later。
- 补丁按各自所改文件的许可证，见[补丁](#补丁)。
- `assets/` 下的图片和程序图标见[图标与美术](#图标与美术)。

本站的文档同样按 Apache License 2.0 发布。

## ModAVD 自己的程序

整包里这些程序是 ModAVD 写的：

| 程序 | 许可证 | 源码 |
|---|---|---|
| 管理器 `ModAVD.exe`、命令行 `tools\modavd.exe` | AGPL-3.0-or-later | [ModAVDManager](https://github.com/ModAVD/ModAVDManager) |
| 宿主输入法 `components\modavd-ime.apk` | AGPL-3.0-or-later | [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) |
| 启动预读 `modavd-prefetch`、新引擎执行桥库 `bridge-next\` | AGPL-3.0-or-later | [ModAVDBridge](https://github.com/ModAVD/ModAVDBridge) |
| 执行桥安装脚本 `tools\modavd-bridge.ps1` | AGPL-3.0-or-later | ModAVD 仓库的 [`package/`](https://github.com/ModAVD/ModAVD/tree/main/package) |
| 截图库 `extras\modavd_extras.dll`、MuMu 兼容外壳 `mumu-shim\` | LGPL-3.0-or-later | [ModAVDExtras](https://github.com/ModAVD/ModAVDExtras) |
| 应用列表桌面 `components\com.modavd.applist_<版本码>.apk` | MIT，基于 [android-app-list](https://github.com/alexeygrigorev/android-app-list) | [ModAVDLauncher](https://github.com/ModAVD/ModAVDLauncher) |

分发 AGPL 的程序（改没改都算），或者把改过的版本放到网上给别人用，都要按同样的许可证提供对应源码。别的程序只是调用 `modavd.exe`、MCP 服务或管理器的本地接口，不受影响。

## 第三方应用和组件 {#third-party-apps}

随整包带着的：

| 组件 | 许可证 | 来源和源码 |
|---|---|---|
| ARM64 转译层 Digitalis（`sdk\emulator\engine-next\digitalis\`） | 多数是 Apache-2.0，bionic 部分多为 BSD | [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis)，由上游 [Digitalis](https://github.com/DigitalisX64) 加 ModAVD 的补丁编成；组件里的 `SOURCES.json` 列出每个上游项目和提交 |
| KernelSU 内核模块 `kernelsu.ko`（`engine-next\kernelsu\`） | GPL-2.0-only | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU) 为 ModAVD 用的安卓内核编译，对应源码和补丁见那个仓库的 THIRD_PARTY.md |
| KernelSU 的 `ksuinit`、`ksud` 和管理应用（`engine-next\kernelsu\`） | GPL-3.0-or-later | 上游 [KernelSU](https://github.com/tiann/KernelSU) 原件 |
| 系统安装器 InstallerX-Revived（`components\installerx-revived.apk`） | GPL-3.0-only | 上游 [InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived) 原件，源码可从 [ModAVDInstallerX](https://github.com/ModAVD/ModAVDInstallerX/releases) 下载。新建的安卓 17 实例默认用它，已有的可以[自己换](./apps#installerx)；[带执行桥的安卓 14 实例](../archive/#installerx)也用它 |
| 社区版管理器界面 `ModAVD-NuxtUI(beta).exe`、`ModAVD-FlutterUI(beta).exe`（0.59.0 及以前在整包里，之后的版本只在 full 包里） | AGPL-3.0-or-later | [ModAVD-NuxtUI](https://github.com/ModAVD/ModAVD-NuxtUI)、[ModAVD-FlutterUI](https://github.com/ModAVD/ModAVD-FlutterUI) |

不随包、只给安卓 14 实例按需下载的：

| 组件 | 许可证 | 来源 |
|---|---|---|
| [安卓 14 用的 KernelSU](../archive/kernelsu)：`kernelsu.ko` | GPL-2.0-only | [ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) 的 Release |
| 同上：`ksuinit`、`ksud`、`KernelSU.apk`、`meta-overlayfs.zip` | 前三个 GPL-3.0-or-later，`meta-overlayfs.zip` 是 GPL-3.0 | [KernelSU](https://github.com/tiann/KernelSU) 和 [meta-overlayfs](https://github.com/KernelSU-Modules-Repo/meta-overlayfs) 的 Release |

## 补丁

每个补丁按它所改文件的许可证发布，与上游文件头一致。逐组的许可证见 [patches/BASE.md](https://github.com/ModAVD/ModAVD/blob/main/patches/BASE.md)。

- 模拟器引擎：[`patches/engine/`](https://github.com/ModAVD/ModAVD/tree/main/patches/engine) 下的 goldfish（启动器）、QEMU、gfxstream（图形）和 libslirp（网络）。
- 窗口程序：[`patches/window/`](https://github.com/ModAVD/ModAVD/tree/main/patches/window)，改的是 AOSP 的 `platform/external/qemu`。改 QEMU 本体文件和带 GPL-2.0 文件头的文件的按 GPL-2.0，改带 Apache-2.0 文件头的文件的按 Apache License 2.0。
- gfxstream 的补丁按 Apache License 2.0。

## Release 里的程序

模拟器和窗口程序含有 QEMU（GPL-2.0）、FFmpeg 和 x264（GPL-2.0 或更新版本，静态链接）、Qt（LGPL-3.0）、GLib 和 7-Zip（LGPL-2.1 或更新版本）等第三方组件，含 QEMU 的程序整体按 GPL-2.0 发布。每个组件的许可证见包里的 `LICENSES\NOTICE.txt`，社区界面的见 full 包里的 `LICENSES\ModAVD-community-NOTICE.txt`（0.59.0 及以前是包里的 `LICENSES\ModAVD-NuxtUI-NOTICE.txt` 和 `LICENSES\ModAVD-FlutterUI-NOTICE.txt`），摘要见 [THIRD_PARTY.md](https://github.com/ModAVD/ModAVD/blob/main/THIRD_PARTY.md)。

## 源码

同一个 Release 的源码包（`ModAVD-<版本>-sources.zip`）里的 `SOURCES.txt` 逐个说明里面的文件和它们的来历。大致有这几类：

- 窗口程序和磁盘工具用到的 AOSP 仓库在编译时的确切版本，和它们的仓库清单；
- FFmpeg、x264、7-Zip、GLib、Qt、libvpx 等第三方库，以及 SeaBIOS、iPXE 固件的源码；
- `modavd-src.tar.xz`：上面两张表里 ModAVD 自己的程序、Digitalis 和 KernelSU 的构建仓库、社区版管理器界面在这一版用的源码；
- InstallerX-Revived 的源码。

打好补丁的模拟器源码在下面这些仓库里，是 AOSP 的历史加上 ModAVD 的补丁。`<N>` 是整包版本号的第二位，`<版本>` 是完整的版本号：

| 仓库 | 是什么 | 分支 | 标签 |
|---|---|---|---|
| [ModAVDGoldfish](https://github.com/ModAVD/ModAVDGoldfish) | 启动器 | `release/0.<N>` | `v<版本>` |
| [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | 引擎用的 QEMU 11 | `next/release/0.<N>` | `next-v<版本>` |
| [ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream) | 图形转发 | `next/release/0.<N>` | `next-v<版本>` |
| [ModAVDLibslirp](https://github.com/ModAVD/ModAVDLibslirp) | 网络 | `next/release/0.<N>` | `next-v<版本>` |
| [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | 窗口程序 | `release/0.<N>` | 确切提交见 ModAVD 的 [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml) |

第三方库的源码另在 [ModAVDFFmpeg](https://github.com/ModAVD/ModAVDFFmpeg)、[ModAVDx264](https://github.com/ModAVD/ModAVDx264)、[ModAVD7Zip](https://github.com/ModAVD/ModAVD7Zip) 和 [ModAVDQt](https://github.com/ModAVD/ModAVDQt) 存了一份。自己编译见[从源码构建](../develop/build)。

## Google 的组件

adb 和系统镜像不在 Release 里，由管理器里的「下载组件」（或 `tools\modavd.exe components fetch`）从官方渠道下载，受《Android 软件开发套件许可协议》约束，下载前要你同意。

## 图标与美术

- ModAVD 仓库 `assets/` 下的图片（横幅、头像、社交预览图），以及编进程序里的图标（模拟器、窗口程序和 `ModAVD.exe` 的程序图标、窗口图标，管理器页面里的图片），是 ModAVD 自己的图标和美术，**不在任何代码或文档许可证的授权范围内**。
- 首页和「[游戏最低配置](./players)」等页面上的游戏图标来自各游戏的应用商店页面，归各自的厂商所有，只用来让人认出是哪个游戏。
- 如有版权问题，请通过 [Issues](https://github.com/ModAVD/ModAVD/issues) 或邮件 qiyinxi@foxmail.com 联系，我们会立即处理。
