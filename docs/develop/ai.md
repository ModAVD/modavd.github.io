# 用 AI 工具协助

可以用 AI 工具写代码、查问题。规矩只有两条：

- **改动要让 AI 自己测过**：编译、跑单元测试，能开实例的就开实例看结果，在 PR 里写明测了什么、结果如何。
- **不要把账号、密钥、私人路径交给 AI 工具。**

## 按活选模型

| 什么活 | Claude | GPT（Codex） |
|---|---|---|
| 模拟器本体、执行桥、崩溃根因 | Opus 5.5，推理开高 | GPT-6 Astra，High 或 Extra High |
| 管理器的普通功能和界面、输入法、CI、脚本 | Sonnet 5.5 | GPT-6.1 Sol，Medium |
| 整包更新、签名、发版 workflow、权限这类涉及安全的 | Sonnet 5.5 写，Opus 5.5 审，最后由人审 | GPT-6.1 Sol 写，GPT-6 Astra 审，最后由人审 |
| 跑测试、看日志、盯进度、写文档 | Sonnet 5.5 | GPT-6.1 Terra |
| 整理日志、批量改格式、核对清单 | Haiku 5.5 | GPT-6 Luna |
| 合 PR 前的审查 | Opus 5.5，不要和写代码的是同一个会话 | GPT-6 Astra，同样不要和写代码的是同一个会话 |

- 模型名以 2026 年 10 月为准，两家更新都快，换代后按同样的分层选：难的给最强的模型、推理开高；规则清楚的给中档模型；纯搬运给便宜的模型。
- GPT 这边 GPT-6.1 Sol 接近 Astra、便宜不少，适合长时间的编码；预算紧时，本体和执行桥也可以用 Sol 加 Extra High。

### 按分区

各分区页面末尾的模型建议都收在这里：

| 分区 | 建议的模型 | 推理强度 | 为什么 |
|---|---|---|---|
| [模拟器本体](./emulator) | Opus 5.5 或 GPT-6 Astra | 高（GPT 选 High 或 Extra High） | 崩溃根因、WHPX、gfxstream 的同步问题都要在很大的代码库里长时间试错，判断错了代价高；改动最后由人审 |
| [arm64 执行桥](./bridge) | Opus 5.5 或 GPT-6 Astra | 高 | 原生代码、ABI、动态链接器、改 GOT，错一点游戏就起不来，还牵着红线 |
| [管理器和命令行](./manager) | 界面、普通功能：Sonnet 5.5 或 GPT-6.1 Sol；开机流程、并发和锁、进程管理、整包更新：Opus 5.5 或 GPT-6 Astra 写或者审 | 普通功能中档；容易出隐蔽问题、涉及安全的用最强档 | 后一类容易出隐蔽问题、涉及安全 |
| [宿主输入法](./ime) | Sonnet 5.5 或 GPT-6.1 Sol | 中 | 代码量小、规则清楚 |
| [随包脚本](./package) | Sonnet 5.5 或 GPT-6.1 Sol；换行、编码这类机械检查：Haiku 5.5 或 GPT-6 Luna | 中；机械检查用最便宜档 | — |
| 发版前回归（[ModAVDE2E](https://github.com/ModAVD/ModAVDE2E)） | Sonnet 5.5 或 GPT-6.1 Sol | 中 | — |
| [文档和本站](./docs) | Sonnet 5.5 或 GPT-6.1 Terra；批量格式调整：Haiku 5.5 或 GPT-6 Luna | 中；机械改动用最便宜档 | — |
| [AUTO-MAS 对接](./automas) | 写：Sonnet 5.5 或 GPT-6.1 Sol；子进程、时限、更新期间的互斥：Opus 5.5 或 GPT-6 Astra 审 | 写用中档；审用最强档 | — |
| [游戏实测](./testing) | 跑和看日志：Sonnet 5.5 或 GPT-6.1 Terra；整理日志、汇总数字：Haiku 5.5 或 GPT-6 Luna | — | — |
| [适配新游戏](./adapt-game) | 第一、二步和第三步的分类（读 logcat 和模拟器日志）：Sonnet 5.5 或 GPT-6.1 Sol；查转译层、执行桥、图形的根因：Opus 5.5 或 GPT-6 Astra | 分类看日志中档；查根因开高 | — |

## 给 AI 的提示

- 把要守的规矩直接告诉它：通用要求（关模拟器先 sync、adb 用私有端口、测试账号这些）见[分区一览和通用要求](./overview#所有分区都适用的要求)。
- 让它先取证再下结论。以前误判过的几次（把 fork 死锁当成网络慢、把硬杀弄坏的文件当成 CDN 连不上），都是没拿现场就猜。见[排查记录](./troubleshooting)。
- 对比性能时让它交替多轮跑，只跑一次比一次不算数。
