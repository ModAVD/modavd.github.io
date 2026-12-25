# 各平台的引擎和客体

ModAVD 在每个平台上都分两层：宿主上的**引擎**，和跑在虚拟机里的**客体**安卓。管理器三个平台共用一份代码，引擎和客体各平台不一样。这一页按各仓库 `main` 的实现写，没发版的会标出来。

Windows 上经典引擎（Android 14 实例）的进程和组件细节见[整体架构](./architecture)。

## 两层怎么分 {#layers}

- **引擎**是宿主上的几个程序：
  - 启动器拼好参数、准备好磁盘，再拉起 QEMU；
  - QEMU 借宿主系统的虚拟化（WHPX、KVM、HVF）让客体的代码直接在 CPU 上跑，并给客体提供 virtio 虚拟硬件：磁盘、网卡、输入、内存气球；
  - gfxstream 的宿主端把客体发来的绘制指令交给宿主显卡。
- **客体**是一整套安卓，从内核到应用，来自 Google 的系统镜像。镜像文件不改，要加的东西在开机时按实例加。
- 两层之间只经虚拟硬件和显卡管道打交道。**管理器**在宿主上，经 adb 和模拟器控制台管理客体。

下面这张图可以切换平台。实色框是 ModAVD 自己编或打了补丁的，虚线框是原样拿来用的。

<PlatformArch lang="zh" />

## Windows x64 {#windows}

- **状态**：正式发布，整包是 `ModAVD-<版本>-win-x64.zip`。新建实例只有 Android 17；已有的 Android 14 实例继续用经典引擎。
- **引擎是自编的**：启动器来自 AOSP 的 goldfish，虚拟机是上游 QEMU 11，再加 gfxstream，三份源码都带 ModAVD 的补丁（ModAVD 仓库的 `patches/next/`）。怎么编见[从源码构建](./build)，迁移经过见[新引擎迁移记录](../archive/next-migration)。
- **窗口是单独的程序**：引擎不带窗口运行，管理器另外拉起 `fishtank.exe` 显示画面、送输入。
- **客体**：Google Play 版的 Android 17 镜像（API 37.0，x86_64）。内核、系统分区、转译层都是镜像自带的，文件不改。
- **开机时按实例加的**：每台实例有自己的 ramdisk，开机时装入 KernelSU 内核模块；模块在应用进程启动之前挂上需要的补丁。可选的[执行桥](../archive/bridge)也经模块装。

## Linux x64（实验性） {#linux}

- **状态**：管理器的 `main` 已经支持（[ModAVDManager#551](https://github.com/ModAVD/ModAVDManager/pull/551)），还没有整包，也没发过版。要自己编管理器，自己准备 SDK。
- **引擎是官方的**：直接调用官方 SDK 里的 `emulator`（现在要求 37.3.10），没有 ModAVD 的补丁。虚拟化用 KVM，窗口是模拟器自带的。管理器把这类实例也记作 `next`，意思是 Android 17 这一类实例；它和 Windows 上自编的引擎不是同一套程序：这个包里的 QEMU 是经典引擎那条 2.12 分支，不是 Windows 上用的 QEMU 11。
- **客体**：和 Windows 用同一份 Google Play 版 Android 17 镜像，原样使用。没有 KernelSU、执行桥和客体库补丁，也没有克隆和离线磁盘工具。
- **在试的**：换用自己集成 Digitalis 转译器的 Android 17 AOSP 镜像（[ModAVDManager#554](https://github.com/ModAVD/ModAVDManager/pull/554)，草稿）；独立窗口和按键映射（[ModAVD-FlutterUI#7](https://github.com/ModAVD/ModAVD-FlutterUI/pull/7)）。转译层以后可能整个换过去，先在 Linux 上试。

## macOS（Apple Silicon） {#macos}

- **状态**：管理器已经支持，在真机上用官方模拟器开过实例；打包工具在 ModAVD 仓库的 `ports/macos`。还没发过包。
- **引擎是经典引擎**：现在能跑的是没改过的官方模拟器，按 ModAVD 补丁自编的核心还在做。窗口是模拟器自带的。
- **签名**：不买 Apple Developer ID、不做公证。包里的程序用 ad-hoc 签名，QEMU 带上使用 Hypervisor.framework 的权限，用户第一次打开时自己放行（[ModAVD#30](https://github.com/ModAVD/ModAVD/issues/30)）。
- **客体**：Android 15（API 35）的 Google APIs 镜像，arm64-v8a。宿主和客体都是 ARM64，ARM64 的应用直接运行，不经转译层，也就不需要执行桥。
- **在做的**（都还是草稿）：
  - 自编核心的构建收据，装配和验包时核对核心的身份（[ModAVD#545](https://github.com/ModAVD/ModAVD/pull/545)）；
  - 管理器和核心分开装：SDK、实例数据留在工作区，核心单独放（[ModAVDManager#376](https://github.com/ModAVD/ModAVDManager/pull/376)）；两者配对后先试启，出问题退回上一组（[ModAVDManager#375](https://github.com/ModAVD/ModAVDManager/pull/375)）；
  - 新建实例时用缓存好的 ART 基线派生数据盘，优先用 APFS 克隆（[ModAVDManager#378](https://github.com/ModAVD/ModAVDManager/pull/378)）；
  - 不依赖安卓镜像的 Hypervisor.framework 手动验收（[ModAVD#546](https://github.com/ModAVD/ModAVD/pull/546)）。
- 还没有 Android 17。

## 对照 {#compare}

| | Windows x64 | Linux x64 | macOS（Apple Silicon） |
|---|---|---|---|
| 状态 | 正式发布 | 实验性，没有整包 | 没发过包 |
| 引擎 | 自编：goldfish、QEMU 11、gfxstream，带补丁 | 官方 SDK 的模拟器（经典引擎，QEMU 2.12），原样 | 经典引擎：官方模拟器，自编的核心在做 |
| 虚拟化 | WHPX | KVM | Hypervisor.framework |
| 窗口 | 单独的 `fishtank.exe` | 模拟器自带 | 模拟器自带 |
| 客体镜像 | Android 17，Google Play，x86_64 | 同 Windows | Android 15，Google APIs，arm64-v8a |
| ARM64 应用 | 经镜像自带的转译层 | 经镜像自带的转译层 | 直接运行 |
| KernelSU、执行桥 | 有 | 没有 | 没有 |
| 整包更新 | 有 | 没有 | 代码已有，还没有可更新的包 |

各平台的分工见 [ModAVD/ModAVD#27](https://github.com/ModAVD/ModAVD/issues/27)。

## 预期的架构 {#target}

三个平台打算往同一套东西收：管理器共用；Windows 和 Linux 用同一份自编引擎的源码和补丁，按平台各编一份；窗口都用 fishtank；客体都是不改文件的 Android 17 Play 镜像，要加的东西经 KernelSU 模块在开机时挂上去。

<TargetArch lang="zh" />

- **Linux 换成自编的新引擎**，和 Windows 用同一份源码和补丁，不再用官方 SDK 的包。不用官方的新一代预览包，是因为那样截图共享内存、不联网这些补丁都没有。
- **Linux 要先接上 KernelSU**：转译库、执行桥、要 root 的开机设置都经模块做。
- **转译库不用另编镜像**。用哪个转译库是应用进程启动前才定的，所以可以经 KernelSU 模块把另一套转译库挂到 Play 镜像上。换成 Digitalis 要等上机看过效果再定。
- **窗口**：Windows 的 `fishtank.exe` 改成独立的包，不再借经典引擎目录里的库；Linux 的窗口进同一套补丁，按平台编。
- **经典引擎**：Windows 从 0.56.1 起整包不带，已经装好的在更新时保留，老实例照常能开。
- **发版和编译**：各平台在主仓库各发各的 Release，用 tag 前缀区分；引擎、窗口和组包都搬到 GitHub 上编，本机只留上机回归。
- **macOS** 的引擎、窗口和客体镜像还没定。
