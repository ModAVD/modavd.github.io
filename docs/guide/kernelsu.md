# KernelSU（实验）

Android 17 新引擎用随包的 KernelSU，不用下载下文的经典组件。给单个应用 root 默认关闭，入口和开关见[新引擎的 KernelSU](./next-engine#kernelsu)。

## 老实例（安卓 14）的可选 KernelSU {#classic}

KernelSU 让安卓里的应用拿到 root，还能装 KernelSU 模块。ModAVD 只给你选的那一台实例启用：给它单独生成一份带 KernelSU 的启动镜像（ramdisk），不改全局的系统镜像，别的实例不受影响。只支持 Windows x86_64 上的 Android 14（API 34）镜像。

**0.54.0 起的 Windows**：没有经典实例时，组件面板不显示这项。已有经典实例的根目录仍能下载这套组件，标为「安卓 14 实例用」。停止提供 Android 14 镜像下载并不影响这项下载。

## 启用

1. 补全组件：点管理器顶栏的「组件」，在「可选组件」里点开「KernelSU 组件（实验）」，点「下载…」；或运行 `tools\modavd.exe components fetch --kernelsu`。组件还没齐时，在实例的「更多操作」里点「启用 KernelSU（实验）…」，管理器也会先带你到这一行。
   - 下的是五个文件：内核模块 `kernelsu.ko`，以及 `ksuinit`、`ksud`、`KernelSU.apk`、`meta-overlayfs.zip`，每个都按写死的大小和 SHA-256 核对，放在根目录的 `sdk\kernelsu\`。
   - 已经有这五个文件的，点同一行的「使用我自己的文件…」，或运行 `components import-ksu <文件或文件夹>…`。自己编的 `kernelsu.ko` 还要带 `--lkm-sha256 <SHA-256>`，并且要和内核版本完全对上。
2. 在实例的「更多操作」里点「启用 KernelSU（实验）…」。确认后管理器把这台实例冷启动两次，激活模块系统；第一次启用时可能先用原版镜像检查一次客体数据。实例原来关着的，做完再关上。命令行是 `ksu <i> install`，`ksu <i> status` 看状态。
3. 导入模块：在「更多操作」里点「导入 KernelSU 模块…」，可以一次选几个 `.zip`，按依赖顺序装好，冷启动一次生效。命令行是 `ksu <i> module install <zip>… [--no-reboot]`，`ksu <i> modules` 列出已装的，`ksu <i> module remove <id> [--no-reboot]` 移除。

## 风险

- 模块在安卓里以 root 运行，只用可信来源的。
- 启用以后，客体原有的 root 痕迹还在，还会多出 KernelSU 管理器应用、内核模块等痕迹。游戏和应用可能检测到，有的游戏会因此拒绝运行或处罚账号。

## 已知问题

- 启用的实例每次关机会多等几秒（安卓关机时 `/data` 卸载超时），下次开机会多做一遍磁盘检查。验证时没有看到丢数据，原因还在查，见 [ModAVD/ModAVD#309](https://github.com/ModAVD/ModAVD/issues/309)。
- 启用以后系统调用变慢（每次慢约 12–25%），这台实例的性能比不启用时低一些，对游戏帧率的影响还没量，见 [ModAVD/ModAVD#311](https://github.com/ModAVD/ModAVD/issues/311)。量性能、跑分时用没启用 KernelSU 的实例。

## 移除

- 在「更多操作」里点「移除 KernelSU…」，或运行 `ksu <i> uninstall`，恢复原版启动。默认留着客体里的应用和数据。
- 要连 KernelSU 专用的数据和应用一起清掉，勾上「同时清理管理器安装的 KernelSU 数据和应用（保留共享模块目录）」，或运行 `ksu <i> uninstall --purge --yes`。
- 启用后开不了机时，先关机，再照上面移除。

内核模块来自 [ModAVD/ModAVDKernelSU](https://github.com/ModAVD/ModAVDKernelSU/releases) 的正式发布，按 ModAVD 系统镜像的内核编译；另外四个文件来自 KernelSU 和 meta-overlayfs。ModAVD 也在同一个仓库用 `upstream-v` 标签镜像上游 KernelSU 的原样文件；旧版管理器可能仍直接从上游下载。这五个文件都不在整包里，用到时才下载。许可证见[许可证与源码](./license#third-party-apps)。