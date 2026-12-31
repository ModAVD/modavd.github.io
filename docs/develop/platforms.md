# 各平台的引擎和客体

ModAVD 在每个平台上都分两层：宿主上的**引擎**，和跑在虚拟机里的**客体**安卓。管理器三个平台共用一份代码，引擎和客体各平台不一样。Windows 的整包开箱就能用；Linux 从 0.61.0 起也有整包，但引擎和镜像要自己准备；macOS 还没有整包。

Windows 上的进程和组件细节见[整体架构](./architecture)。

## 两层怎么分 {#layers}

- **引擎**是宿主上的几个程序：
  - 启动器拼好参数、准备好磁盘，再拉起 QEMU；
  - QEMU 借宿主系统的虚拟化（WHPX、KVM、HVF）让客体的代码直接在 CPU 上跑，并给客体提供 virtio 虚拟硬件：磁盘、网卡、输入、内存气球；
  - gfxstream 的宿主端把客体发来的绘制指令交给宿主显卡；
  - 窗口是单独的程序，连到引擎上显示画面、送输入。
- **客体**是一整套安卓，从内核到应用，来自 Google 的系统镜像。镜像文件不改，要加的东西在开机时加。
- 两层之间只经虚拟硬件和显卡管道打交道。**管理器**在宿主上，经 adb 和模拟器控制台管理客体。Windows 上还有一条不经 adb 的客体通道，adb 连不上时也能保存数据、正常关机，见[客体里的组件](./architecture#guest)。

下面这张图可以切换平台。实色框是 ModAVD 自己编或打了补丁的，虚线框是原样拿来用的。

<PlatformArch lang="zh" />

## Windows x64 {#windows}

- **状态**：正式发布，整包是 `ModAVD-<版本>-win-x64.zip`；另有带社区界面的 `ModAVD-<版本>-win-x64-full.zip`，见[包里有什么](./architecture#package)。
- **引擎是自编的**：启动器来自 AOSP 的 goldfish，虚拟机是上游 QEMU 11，再加 gfxstream 和 libslirp，四份源码都带 ModAVD 的补丁（ModAVD 仓库的 `patches/engine/`）。怎么编见[从源码构建](./build)。
- **窗口**：`fishtank.exe`，自编，补丁在 `patches/window/`。
- **客体**：Google Play 版的 Android 17 镜像，x86_64。
- **开机时加的**：带 KernelSU 的 ramdisk，内容相同的实例共用一份；ModAVD 的 KernelSU 模块和 Digitalis 转译层装在每台实例自己的数据盘里，在应用进程启动之前挂上。见[开机和关机](./boot#modules)。

## Linux x64（实验性） {#linux}

- **状态**：0.61.0 起有整包 `ModAVD-<版本>-linux-x64.tar.gz`，在 [ModAVD 的 Releases](https://github.com/ModAVD/ModAVD/releases) 下载，带社区维护的 Flutter 管理器、命令行和窗口程序。解压到路径只含英文字符的新目录，运行 `./modavd-gui`。SDK 平台工具、模拟器、引擎和系统镜像要自己准备，步骤见包里的 `README.md`。没有 Linux 包的版本也照常发布，看每一版的附件。
- **更新**：在管理器的「设置」→「更新」里检查并安装，SDK、实例和配置都保留，每次下载整包。命令行只能查有没有新版，不能装。不要把新包直接解压到旧目录上。
- **引擎是官方的**：Google 新一代模拟器的 Linux 预览版（QEMU 11），原样使用，放在 `sdk/emulator/engine-next/`；常规 SDK 只提供 `qemu-img` 这类工具。虚拟化用 KVM。截图共享内存这些 ModAVD 自己加的功能，官方引擎里没有。
- **窗口**：Linux 版的 Fishtank 0.1.1，整包里带着，要 X11 或 XWayland。单独下载管理器的要自己装到 `ui/fishtank/`，没装只能无头开机。Windows 窗口的操作录制和回放、循环宏、滚轮和 F 键等扩展按键，Linux 上还没有。
- Linux 和 Windows 的**客体**都用 Android 17 x86_64 Google Play 镜像。Linux 整包自带 KernelSU 和 [Digitalis](https://github.com/ModAVD/ModAVDDigitalis)。
- **ARM64 转译**默认用 Digitalis，管理器会通过 KernelSU 自动加载它。Digitalis 不可用时，管理器会改用镜像自带的 Google 转译。首次安装或更新模块时，实例会自动多冷启动一次。
- **带 IBT 防护的电脑**：较新的 Intel 处理器（如 12 代酷睿）配 Linux 6.18 或更新的内核时，KVM 会把 IBT 防护交给安卓，随包的 KernelSU 模块遇到它会让安卓反复重启（[ModAVD#1045](https://github.com/ModAVD/ModAVD/issues/1045)）。管理器每次开机前先问 KVM，遇到这种电脑就不加载 KernelSU，改用 Google 转译并给出提示。这种电脑上不要写 `next_kernelsu = "on"`，写了仍会加载，只多一条警告。
- 启用 KernelSU 后，**客体的 ADB shell 有 root 权限**，普通应用默认没有。要同时关闭 KernelSU 和 Digitalis，打开实例目录里的 `modavd.toml`，在 `[guest]` 下设 `next_kernelsu = "off"`，下次冷启动生效。
- **机型预设**仍需在同一节写明 `next_kernelsu = "on"`，所以带 IBT 防护的电脑上用不了。用独立管理器时，还可以同时设 `next_linker_alias = true`，给 `linker64` 加旧符号名。
- **还没有**：复制实例、离线磁盘工具、给应用 root、客体库补丁、在线下载组件。

## macOS（Apple Silicon） {#macos}

- **状态**：没有 ModAVD 整包。管理器有几个版本带 `macos-arm64.zip`，在 [ModAVDManager 的 Releases](https://github.com/ModAVD/ModAVDManager/releases)。能跑起来的是本机验证用的测试包，装配方法见 ModAVD 仓库的 [Next 无头测试包](https://github.com/ModAVD/ModAVD/blob/main/docs/macos/NextHeadless.md)。
- **引擎是官方的**：Google 新一代模拟器的 Apple Silicon 预览版，原样使用，虚拟化用 Hypervisor.framework。
- **窗口**：默认无头开机。ModAVD 在做原生窗口 NextDisplay（Swift / AppKit + Metal），源码在 [`ports/macos/next-display`](https://github.com/ModAVD/ModAVD/tree/main/ports/macos/next-display)；自己编好、绑定到管理器以后才能用 `--window`。关掉它不会关机。
- **客体**：Android 17 Google Play 镜像，arm64-v8a，原样使用。宿主和客体都是 ARM64，ARM64 的应用直接运行，不需要转译层。
- **签名**：不买 Apple Developer ID、不做公证。程序用 ad-hoc 签名，用户第一次打开时自己放行（[ModAVD#30](https://github.com/ModAVD/ModAVD/issues/30)）。
- **还没有**：KernelSU、复制实例、离线磁盘工具、截图共享内存。
- 路线、验收清单和发行流程都在 ModAVD 仓库的 [`docs/macos/`](https://github.com/ModAVD/ModAVD/tree/main/docs/macos)。

## 对照 {#compare}

| | Windows x64 | Linux x64 | macOS（Apple Silicon） |
|---|---|---|---|
| 整包 | 有 | 有，引擎和镜像自己准备 | 没有 |
| 引擎 | 自编：goldfish、QEMU 11、gfxstream、libslirp，带补丁 | 官方预览版，原样 | 官方预览版，原样 |
| 虚拟化 | WHPX | KVM | Hypervisor.framework |
| 窗口 | `fishtank.exe`，随包 | Fishtank，随包 | NextDisplay，自己编、绑定 |
| 客体镜像 | Android 17，Google Play，x86_64 | 同 Windows | Android 17，Google Play，arm64-v8a |
| ARM64 应用 | 默认 Digitalis，用不了时退回 Google 转译 | 默认 Digitalis，用不了时退回 Google 转译 | 直接运行 |
| KernelSU | 随包，默认开 | 随包，按需自动加载 | 没有 |
| 截图共享内存 | 有 | 没有 | 没有 |

## 往哪里走 {#target}

- 各平台共用同一条补丁系列和同一套版本号，不给某个平台单开分支。平台专属的改动靠文件本身或 `#ifdef` 隔开。
- 客体都用不改文件的 Android 17 Google Play 镜像，要加的东西经 KernelSU 模块在开机时挂上去。

总体安排和各平台的分工见 [ModAVD/ModAVD#27](https://github.com/ModAVD/ModAVD/issues/27)。
