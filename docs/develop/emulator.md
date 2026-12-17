# 模拟器本体

**改什么**：AOSP 模拟器的 qemu、gfxstream（图形）、crashpad 三个仓库上的补丁。每个版本的补丁在 ModAVD 仓库的 `patches/<仓库>/<系列>/`，对应清单在 `manifests/`。新引擎的补丁在 `patches/next/`；经典引擎 0.54 起固定在 0.53.0，不再重编。

## 环境

详见[从源码构建](./build)：

- Visual Studio 2022 生成工具 17.14：C++ 桌面生成工具、ATL、MFC、Windows 10 SDK 19041 / Windows 11 SDK 22621；
- Python 3.12、Git for Windows、[repo 工具](https://gerrit.googlesource.com/git-repo/)，都放进 PATH；
- 打开 Windows 开发人员模式（Git 和 repo 要创建符号链接）；
- Git 关闭换行转换、打开符号链接和长路径（`core.autocrlf=false`、`core.symlinks=true`、`core.longpaths=true`）；
- 选一个短的源码目录，留足空间，建议放在 SSD 上：新引擎约 27 GiB，窗口程序约 25 GB，重编经典引擎约 110 GB（经典引擎 0.54 起不再重编，见[从源码构建](./build)）。

硬件要求（推荐和最低配置）见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 拿源码、改补丁 {#patches}

1. 先开 issue，写清要改什么、为什么。
2. 拿源码：在 ModAVD 仓库目录里运行 `python scripts/checks.py patches --work <一个还不存在的目录>`。它从 android.googlesource.com 浅取 AOSP 基准，回放 `patches/` 里当前版本的补丁，每条补丁系列生成一个仓库，如 `qemu-0.47.0`。

   也可以直接克隆打好补丁的仓库 [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu)、[ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream)、[ModAVDCrashpad](https://github.com/ModAVD/ModAVDCrashpad)。每个版本有一个 `release/0.<N>` 分支（比如 `release/0.47`），源码树和回放出来的一样，比如 `git clone -b release/0.47 https://github.com/ModAVD/ModAVDQemu.git`。完整历史约 400 MB，只要最近的提交可以加 `--depth 100`。
3. 进要改的仓库，**先把提交身份改成你自己的**，因为脚本给这几个仓库设的是维护者的身份：

   ```
   git config user.name "<你的名字或化名>"
   git config user.email "<你的 GitHub noreply 邮箱>"
   ```

4. 改完提交，用 `git format-patch -<提交数>` 导出。把 `.patch` 附在 issue 里，或者开一个只加 `incoming/<主题>/*.patch` 的 PR。
   - 补丁直接就是要收的样子：基于当前系列，作者是你的 noreply 邮箱，没有 `Co-authored-by`；测试脚本别放进补丁本身，写在 PR 说明里或放 `incoming/<主题>/tests/`。CI 会检查这几条。
   - 要改的地方维护者会在 PR 里说，请你自己更新。审过就合并，合并即收录：维护者用 `git am` 原样收进下一版，署名保留；发版时补丁并进 `patches/` 的新系列，`incoming/` 里的这一份随之删掉。
5. 不要求你会编译或跑回归。维护者审完会在自己的电脑上编、测。

只回放补丁不需要编译环境；要编出能跑的模拟器，照[从源码构建](./build)。

## 验证

- 编出来以后，在装了 WHPX 和 Vulkan 驱动的机器上开实例，跑真实游戏；
- 图形相关的改动要在不同显卡上看。维护者只有 AMD CPU 加 NVIDIA 显卡这一种配置，所以这部分特别缺人；
- 改到磁盘 IO 路径、关机流程的（块设备、写盘、sync 相关，数据盘格式，客体回写参数），维护者会跑硬杀回归。

## 上游

通用的修复以后可能投 google/gfxstream 或 AOSP Gerrit，上游要求作者本人签 Google CLA，到时会先问你。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
