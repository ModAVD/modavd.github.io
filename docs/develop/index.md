# 参与 ModAVD

ModAVD 只有一个维护者，回复可能要几天。大一点的改动请先开 issue 商量，没商量过的大 PR 可能不合。

这一页是各仓库共用的完整规则。各部分要什么环境和硬件，见[分区一览和通用要求](./overview)；用 AI 工具时选什么模型，见[用 AI 工具协助](./ai)。

issue、PR、评论和提交说明用中文或英文都可以。

## 按你会的找入口

| 你会的 | 能做什么 | 要什么环境 | 从这里开始 |
|---|---|---|---|
| 不写代码，会玩游戏 | 在自己的电脑上跑游戏，报能不能跑、帧率怎么样 | 能装 ModAVD 的 Windows 10 / 11 电脑 | [游戏实测和兼容性报告](./testing)，已经测过的在[这张表](./testing#tested-games) |
| 写文档、翻译 | 改错漏、校对英文 | 浏览器就够；本地预览要 Node.js 24 | [文档和本站](./docs) |
| Go | 管理器和命令行：建实例、开关机、下载组件、界面（页面是原生 JS / CSS） | Go（版本和 `go.mod` 的 `toolchain` 行完全一致）、Windows；只编译和跑单测 4 核、8 GB 内存就够 | [管理器和命令行](./manager)；[管理器的 issue](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aarea%3Amanager) |
| Java（Android） | 宿主输入法：电脑上打字直接送进安卓 | JDK、两件 Android SDK 组件（共约 1 GB） | [宿主输入法](./ime) |
| PowerShell、Python | 发版和编译工具、CI 检查 | PowerShell 7、Python 3.12 | ModAVD 仓库的 [`tools/`](https://github.com/ModAVD/ModAVD/tree/main/tools) 和 [`scripts/`](https://github.com/ModAVD/ModAVD/tree/main/scripts)，先开 issue 商量 |
| C / C++（QEMU、图形、Vulkan、ARM 转译） | 引擎、窗口程序和转译层的补丁 | 只交补丁不要求会编；自己编要多少硬盘见[从源码构建](./build) | [模拟器本体](./emulator)、[ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis)；[模拟器本体的 issue](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aarea%3Aemulator) |
| macOS、Linux | 把 ModAVD 移到别的平台：管理器的平台层、窗口、打包 | 对应平台的电脑 | [各平台的引擎和客体](./platforms)、[#27 多平台总体安排](https://github.com/ModAVD/ModAVD/issues/27)；[macOS 的 issue](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aplatform%3Amacos) |

第一次来，在[全部开放的 issue](https://github.com/ModAVD/ModAVD/issues) 里按标签挑一件；范围看不明白的，先在那条 issue 里问。

## 最需要的：在你的电脑上试

维护者有两台测试机，都是 Windows 11、AMD CPU，显卡一台是 NVIDIA 独显，一台是 AMD 核显。最缺这些配置的实测：Intel CPU，Intel 显卡，AMD 独显，笔记本双显卡，Windows 10，16 GB 内存。只想试一下显卡能不能用：新建一台实例，带窗口开机，看能不能进桌面、画面正不正常，再关机重开一次。有问题就[新开 issue](https://github.com/ModAVD/ModAVD/issues/new/choose)，写上显卡型号和驱动版本，附上问题包。

1. 照[安装](../guide/install)装好，在管理器里建一台实例、开机，装上你玩的游戏玩一会儿；用 AUTO-MAS 的，在 AUTO-MAS 里添加，跑一轮日常任务。
2. 在管理器的「问题反馈」里点「复制配置信息」（或运行 `tools\modavd.exe report-config`），用 ModAVD 仓库的「[游戏和应用兼容性](https://github.com/ModAVD/ModAVD/issues/new?template=02-compat.yml)」模板新开 issue，把它贴到「配置信息」一栏，再选结果、写上测了什么。

这份输出不带用户名、电脑名、完整路径和游戏账号，可以直接公开贴。详见[游戏实测和兼容性报告](./testing)。

## 报问题

- 各组件的问题都在 ModAVD 仓库的 [Issues](https://github.com/ModAVD/ModAVD/issues) 提：模拟器本体、管理器和命令行、宿主输入法、本站等。开 issue 时选上是哪个组件。
- 附「导出日志」生成的问题包（管理器的「问题反馈」，或 `tools\modavd.exe collect-info`）。哪些能公开贴、崩溃转储怎么私下发，见[反馈问题](../guide/feedback)。
- 贴日志前，把路径里的 `C:\Users\<你的用户名>` 换成 `%USERPROFILE%`。
- AUTO-MAS 的界面、任务、调度问题，请到 [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS/issues) 提。
- 安全问题不要公开发，请发邮件到 qiyinxi@foxmail.com。

## 改文档和代码

- **先说一声**：动手前在 issue 里说要改什么、为什么；issue 已经指派给谁，就是有人在做。
- **从自己的 fork 开 PR。** 新注册的 GitHub 账号第一次提 PR 时，CI 要维护者批准后才会跑。
- **文档**：本站和各仓库 README 里写错、写得不清楚的地方，直接提 PR。中英成对的文档（`X.md` 和 `X.en.md`、本站的 `docs/` 和 `docs/en/`）在同一个 PR 里都改；只会写一种语言的，在 PR 里说一声，由维护者补上。见[文档和本站](./docs)。
- **组件**：在[对应的组件仓库](./overview#component-releases)提 PR，issue 仍开在 ModAVD 仓库。合入后由维护者发组件版本，下一版整包带上。
- **模拟器补丁**：先开 issue，再照[模拟器本体](./emulator#patches)导出补丁，附在 issue 里，或者开一个只在 `incoming/engine/<主题>/`（引擎）或 `incoming/window/<主题>/`（窗口程序）里加补丁的 PR。只对某个平台有效的补丁，标题用平台前缀（Windows 的 `whpx:`、`file-win32:`，mac 的 `hvf:`、`macos:`），主题名也带上平台。
- **ModAVD 仓库里的目录**：
  - `patches/` 由维护者从 `incoming/` 收录，新补丁放 `incoming/`；
  - `manifests/`、`release/` 是发版工具（`tools/pubrel/`）写的，不直接改，有问题先开 issue。例外是窗口程序的源码清单 `manifests/window.xml`，它是手写的；
  - `tools/`、`scripts/`（发版工具也用这一份）：改动先开 issue 商量。改了 `tools/pubrel/` 或 `scripts/`，在本地跑 `python -I tools/pubrel/test_release.py --work <全新临时目录>`；
  - `package/`：随包发出的脚本，写法见[随包脚本](./package)；
  - 本机路径不写进仓库，用参数或本机配置，见 [`tools/README.md`](https://github.com/ModAVD/ModAVD/blob/main/tools/README.md)。
- **`scripts/privacy.py`** 在 ModAVD、ModAVDManager、ModAVDHostIME、ModAVDExtras 和本站的仓库里是逐字节相同的一份，CI 会比对。要改先改 ModAVD 的，再原样复制到其余四个；各仓库自己的例外写在 `scripts/privacy-allowlist.json`。
- **workflow**：第三方 action 钉到 40 位提交 SHA，不用自托管 runner，不用 `pull_request_target`。`mirrorchyan_*.yml` 由 Mirror 酱官方维护，照原样保留。唯一用了 `pull_request_target` 的是 ModAVD 的 `auto_labels.yml`：它给 fork 来的 PR 加标签，不检出也不运行 PR 里的代码。
- **引擎不在 GitHub CI 编译**：源码和产物放不进免费机器，自托管 runner 又会让外部 PR 在那台机器上执行任意命令。想帮忙验证构建，照[从源码构建](./build)在自己的电脑上编，把结果贴到 issue。
- **跨仓库的改动**（协议、版本、整包集成）：在相关仓库的 PR 里分别写明基线、依赖和测了什么。

## PR 怎么审、怎么合 {#review-and-merge}

各仓库的 `main` 只能通过 PR 进。ModAVD、ModAVDManager、ModAVDHostIME、ModAVDExtras、ModAVDDigitalis 和本站的合并走 GitHub 的合并队列。ModAVDKernelSU 和 ModAVDLauncher 没有队列，GitHub 也不拦检查没过的 PR，合并的人自己确认 CI 全绿。

- **改了什么**。第一句说用户遇到了什么、现在有什么变化。小修复一两句话就够了。引擎或窗口补丁请注明源码仓库、分支和基准提交。
- **需要注意的地方**。有兼容限制、数据风险或默认设置变化时，说明影响和恢复办法。跨仓改动互相链接 PR，写明合并顺序、能否搭配旧版、是否需要同时发布。没有特别要说明的可删除本节。
- **怎么验证的**。先写结果和没测的部分，再附实际命令。性能优化在相同条件下交替比较几轮。涉及数据盘、升级或开关机时，说明正常操作和中断恢复的结果。文档改动写核对过的页面、链接或操作步骤。截图和长日志先脱敏，可以折叠。
- **关联 issue**。对应的 issue 单独写一行 `Refs ModAVD/ModAVD#<编号>`，在别的仓库里也写全称。ModAVD 仓库的 PR 会从 issue 自动复制类型和 `area:*` 标签。
- 用过 AI 的 PR，正文必须按任务写明模型名称、版本和实际推理强度。见[最低推理强度和填写示例](./ai#ai-pr)。
- **不写 `Fixes`、`Closes`**：issue 不在合并时关。合并的人给 issue 打上 `0-pending-release`，带着这个修复的版本发布时才关。文档、测试、CI 这类不随安装包发的改动，合并时直接关。
- **更新说明**：用户看得见的改动，在同一个 PR 里加一个 `changelog.d/<名字>.<feat|fix|change|remove>.md`，正好两行（第一行中文，第二行英文，中间不空行），两行说的是同一件事，写法见各仓库的 `changelog.d/README.md`。中文那行进发版公告的中文部分（也同步到 Mirror 酱和 AUTO-MAS），英文那行进 GitHub 发布页的英文部分。不会写中文就只写英文那行，在 PR 里说一声（检查会报少了中文那行），由维护者补上中文。
- **检查**：PR 上的 CI 全绿才能合。CI 跑什么见各仓库的 `.github/workflows/`，本地能跑的先在本地跑过。
- **审查**：动了高风险路径的 PR，GitHub 会自动请负责人审查，审过再合。高风险路径列在各仓库的 `.github/CODEOWNERS`：workflow、CI 检查和隐私扫描本身、发版和签名、组件下载和整包更新、推进客体的程序、数据盘、模拟器补丁。其余的 PR 不要求审批，CI 绿了就能合。
- **问题分级**：审查里提出的问题按 P0–P3 分。P0、P1、P2 合并前修完；P3 不挡合并，合并后挂 issue。
- **合并**：点「Merge when ready」把 PR 放进合并队列。队列在最新的 `main` 上再跑一遍检查，过了自动 squash 合并，所以分支不用自己追 `main`。有写权限的人自己点；没有的，CI 绿了以后由维护者点。没有合并队列的仓库，先并入最新的 `main`，等 CI 全绿后由有写权限的人合并。PR 标题会成为 `main` 上那个提交的标题，要能单独看懂。
- **实机测试**：发版前的回归只测维护者自己这一版的改动和固定的回归套件，不会专门测别人 PR 里的改动，所以**维护者以外的人提的 PR，要在合并前测完整**：
  - 只改文档、CI 或测试时，写相应的检查结果即可，不用启动实例。其他改动请记录实际运行的命令，长记录可折叠。
  - 界面、启动、输入、截图等实例上能看出来的改动，要在实例测过，写明场景和结果，附脱敏日志或截图。
  - 测试环境可从「问题反馈 → 复制配置信息」或 `tools\modavd.exe report-config` 的输出中摘录。只保留相关的系统版本、CPU 和显卡，去掉无关的应用列表和私人信息。补上报告没列出的 ModAVD 和引擎版本、实例分辨率、内存和核数。
  - 没写，或者只写一句「测过了」，维护者会请你补上，补齐前不合。
  - 动了核心路径的（数据盘、整包更新和换包、所有实例都走的开机 / 关机），要由作者自己上机测过才合，不留到发版前。可能丢数据、坏盘的，维护者合并前还会在自己的实例上再测一遍。
  - 只有重编了引擎或窗口的版本才做发版回归。维护者自己对引擎和窗口的改动在那时一起测，其余的核心改动也在合并前上机测过；回归查出问题按 PR 去找，必要时先 revert 那个合并提交，修好再提。
- **没做完的大功能**可以分几个 PR 进 `main`，前提是有开关、默认关着；做完、实机测过再默认打开。

## 署名与许可

- 署你自己的名字或化名，邮箱建议用 GitHub 的 noreply 地址（`<编号>+<登录名>@users.noreply.github.com`，在 GitHub 的邮箱设置里能看到）；不写 `Co-authored-by`。收进来后保留你的署名，发版说明里会致谢。
- 你的改动按所改文件的许可证进来，见[许可证与源码](../guide/license)；新文件的版权行写你的名字或化名。不用签 CLA，`Signed-off-by` 可加可不加。
- 可以用 AI 工具，但改动要让 AI 自己测过，你为它负责。给 AI 工具看的规矩在 ModAVD 仓库根目录的 [AGENTS.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.md)（英文版 [AGENTS.en.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.en.md)），Codex、Claude Code 等会自己读 `AGENTS.md`。见[用 AI 工具协助](./ai)。
- 通用的修复以后可能投到 Google 上游（AOSP、google/gfxstream），上游要求作者本人签 Google CLA。到时会先问你，不愿意就只留在 ModAVD。
- 图片、图标类改动先开 issue，写明来源和许可证；同人图和来源说不清的图不收。

## 自己测试时

自己测试时要守的通用要求（关实例先 sync、adb 不用 5037、用测试账号），见[分区一览和通用要求](./overview#所有分区都适用的要求)。

## 其他

想帮着整理 issue（复现、合并重复、打标签），可以找维护者要 Triage 权限。
