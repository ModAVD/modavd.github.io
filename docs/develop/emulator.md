# 模拟器本体

**改什么**：Windows 上的引擎和窗口程序。安卓 14 用的经典引擎不收补丁，见[归档](../archive/classic-engine)。

| 改哪里 | 源码仓库 | 分支 | 补丁（ModAVD 仓库） |
|---|---|---|---|
| 启动器和安卓专用的那一层 | [ModAVDGoldfish](https://github.com/ModAVD/ModAVDGoldfish) | `release/0.<N>` | `patches/engine/goldfish/` |
| 虚拟机（QEMU 11） | [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | `next/release/0.<N>` | `patches/engine/qemu/` |
| 图形 | [ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream) | `next/release/0.<N>` | `patches/engine/gfxstream/` |
| 用户态网络 | [ModAVDLibslirp](https://github.com/ModAVD/ModAVDLibslirp) | `next/release/0.<N>` | `patches/engine/libslirp/` |
| 窗口程序 `fishtank.exe` | [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | `release/0.<N>`，准确提交见 [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml) | `patches/window/qemu/` |

`<N>` 取编号最大的那个分支。仓库首页打开的不一定是它，克隆时用 `-b` 写明。

## 环境

- Git for Windows，关闭换行转换，打开符号链接和长路径（`core.autocrlf=false`、`core.symlinks=true`、`core.longpaths=true`）；
- 打开 Windows 开发人员模式，Git 要创建符号链接；
- 只交补丁的话有这些就够。要编出能跑的模拟器，工具和硬盘空间见[从源码构建](./build#next)。

硬件要求（推荐和最低配置）见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 拿源码、改补丁 {#patches}

1. 先开 issue，写清要改什么、为什么。
2. 按上表克隆要改的仓库，例如改虚拟机：

   ```powershell
   git clone --depth 100 -b next/release/0.<N> https://github.com/ModAVD/ModAVDQemu.git
   ```

   想从 AOSP 基准自己回放补丁，在 ModAVD 仓库目录里运行 `python scripts/checks.py patches --work <一个还不存在的目录>`。它会把所有补丁系列都回放一遍，每个系列生成一个仓库，提交身份是维护者的，改之前先换掉。
3. **把提交身份设成你自己的**：

   ```
   git config user.name "<你的名字或化名>"
   git config user.email "<你的 GitHub noreply 邮箱>"
   ```

4. 改完提交，用 `git format-patch -<提交数>` 导出。把 `.patch` 附在 issue 里，或者开一个只在 ModAVD 仓库的 `incoming/` 里加补丁的 PR：引擎的放 `incoming/engine/<主题>/`，窗口程序的放 `incoming/window/<主题>/`，两样都改的各放各的，主题名不能相同。
   - 补丁直接就是要收的样子：基于当前系列，作者是你的 noreply 邮箱，没有 `Co-authored-by`；测试脚本别放进补丁本身，写在 PR 说明里或放主题目录的 `tests/` 里。CI 会检查这几条。
   - 要改的地方维护者会在 PR 里说，请你自己更新。审过就合并，维护者收录时原样移进 `patches/engine/` 或 `patches/window/`，署名保留，`incoming/` 里的这一份随之删掉。
5. 不要求你会编译或跑回归。维护者审完会在自己的电脑上编、测。

## 验证

- 编出来以后，在装了 WHPX 和 Vulkan 驱动的机器上开实例，跑真实游戏；
- 图形相关的改动要在不同显卡上看。维护者手上只有 AMD 核显（Radeon 8060S）和 NVIDIA 独显（RTX 4070 SUPER）两台电脑，处理器都是 AMD。Intel 显卡、AMD 独显和笔记本双显卡特别缺人测；
- 改到磁盘 IO 路径、关机流程的（块设备、写盘、sync 相关，数据盘格式，客体回写参数），维护者会跑硬杀回归。

## 上游

通用的修复以后可能投 google/gfxstream 或 AOSP Gerrit，上游要求作者本人签 Google CLA，到时会先问你。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
