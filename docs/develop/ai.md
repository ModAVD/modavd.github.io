# 用 AI 工具协助

用 AI 写代码、改文档、跑测试或审查时，提交者对结果负责。**PR 正文必须写明实际用过的模型（含版本）和推理强度**，见[填写示例](#ai-pr)。

- 让 AI 自己验证改动。编译、跑单元测试，能开实例就开实例看结果。在 PR 里写清实际跑了什么、结果和没测的部分。
- 不要把账号、密钥或私人路径交给 AI 工具。

## 按活选模型

**写代码从 [3 档](#tier-3) 起，基准是 Claude Opus 5.5 · High。** 先在下面找任务，点档次查看对应的模型和最低推理强度。只把轻量模型的强度调到 High，仍然不够做开发。

### 按分区

| 分区 | 要做的事 | 最低档次 |
|---|---|---|
| [管理器和命令行](./manager)、[宿主输入法](./ime) | 写功能、改界面、修输入问题 | [3 档](#tier-3) |
| [管理器和命令行](./manager) | 改开机流程、并发锁、进程管理或整包更新 | [4 档](#tier-4) |
| [模拟器本体](./emulator) | 改 WHPX、gfxstream 同步、ABI、动态链接器或 GOT | [4 档](#tier-4) |
| [随包脚本](./package)、[AUTO-MAS 对接](./automas) | 写脚本、改 CI、实现接口 | [3 档](#tier-3) |
| [AUTO-MAS 对接](./automas) | 处理子进程超时、更新互斥 | [4 档](#tier-4) |
| [发版前回归](https://github.com/ModAVD/ModAVDE2E)、[游戏实测](./testing) | 按现有用例跑测试、收集日志、汇总数字 | [1 档](#tier-1) |
| [发版前回归](https://github.com/ModAVD/ModAVDE2E) | 编写或修改自动化用例 | [3 档](#tier-3) |
| [适配新游戏](./adapt-game) | 读 logcat 和模拟器日志，初步分类 | [2 档](#tier-2) |
| [适配新游戏](./adapt-game) | 查崩溃、转译层或图形问题的根因 | [4 档](#tier-4) |
| [文档和本站](./docs) | 批量调格式、核对清单 | [1 档](#tier-1) |
| [文档和本站](./docs) | 撰写、翻译或校对说明 | [2 档](#tier-2) |
| [文档和本站](./docs) | 改站点代码或构建脚本 | [3 档](#tier-3) |

- **合并前审查**要另开会话。普通改动至少用 [3 档](#tier-3)，核心路径和安全改动用 [4 档](#tier-4)。
- **整包更新、签名、发版 workflow、权限**等安全改动，编写和审查都用 [4 档](#tier-4)。安全改动和模拟器本体改动最后由人审。
- 同一会话做多步，不能中途换模型或调强度时，按要求最高的一步选。比如游戏闪退，摘出第一条报错用 [1 档](#tier-1)，根据日志初步分类用 [2 档](#tier-2)，追查跨线程的崩溃原因用 [4 档](#tier-4)。

## 各档模型和最低推理强度 {#model-tiers}

2026 年 12 月的选型。**模型和推理强度要一起看。** 比如 GPT-6 Luna · High 在这里用于 1 档的批量整理，GPT-6.3 Astra · High 列为 3 档开发候选。没有对应强度时向上选。

3、4 档都以 Opus 5.5 在对应强度下的表现为基准。其他厂商的模型列作候选，项目还没做过跨厂商对比测试。选候选模型时，看它在同类任务上能否独立交出通过测试和审查的改动。拿不准时，直接用基准模型或更强的模型，减少返工。

### 1 档 · 按步骤执行 {#tier-1}

只执行已有步骤、提取信息或按固定规则整理结果。

| 模型 | 最低推理强度 |
|---|---|
| Claude Haiku 5.5、GPT-6.1 Terra | Low |
| GPT-6 Luna（批量整理） | High |
| Gemini Helium、Gemini Hydrogen | Low |
| DeepSeek V4.1 Flash、Qwen3.8-Flash、GLM-5.3-Flash、Kimi K3.1 Pro、MiniMax M3.1-Flash | Low |
| MiMo V2.6-Flash | 开启思考 |

### 2 档 · 日志初筛和文档 {#tier-2}

可以归类异常、拟出排查步骤、整理说明。开始改代码、脚本或自动化用例时，升到 [3 档](#tier-3)。

| 模型 | 最低推理强度 |
|---|---|
| Claude Sonnet 5.5、GPT-6.2 Sol | Medium |
| GPT-6.1 Terra（仅文档） | Medium |
| Gemini Helium、Gemini Hydrogen | Medium |
| Qwen3.8-Flash、MiniMax M3.1-Flash | Medium |
| DeepSeek V4.1 Flash、GLM-5.4、Kimi K3.1 Pro | High |
| MiMo V2.6-Pro | 开启思考 |

### 3 档 · 日常开发和常规审查 {#tier-3}

普通功能、界面、小修复和测试代码都从这档起。模型要能理解现有实现、独立改完并验证，避免反复返工。

| 定位 | 模型 | 最低推理强度 |
|---|---|---|
| 基准 | **Claude Opus 5.5** | **High** |
| 可选 | Claude Fable 5.2 | High |
| 候选 | GPT-6.3 Astra | High |
| 候选 | Gemini Neon、Gemini Carbon | High |
| 候选 | DeepSeek V4 Pro、Qwen4-Max、GLM-5.4、Kimi K3.1 Pro、MiniMax M4 | High |

### 4 档 · 核心开发、安全审查和疑难排障 {#tier-4}

改动可能影响所有实例、数据或权限，或者多个模块的证据互相矛盾、需要设计对照实验时，用这档。

| 定位 | 模型 | 最低推理强度 |
|---|---|---|
| 基准 | **Claude Opus 5.5** | **Extra High**（`xhigh`） |
| 可选 | Claude Fable 5.2 | Extra High（`xhigh`） |
| 候选 | GPT-6.3 Astra | Extra High（`xhigh`） |
| 候选 | Gemini Neon | Extra |
| 候选 | Qwen4-Max、MiniMax M4 | `xhigh` |
| 候选 | DeepSeek V4 Pro、GLM-5.4、Kimi K3.1 Pro | `max` |

### 不同工具怎么选 {#model-settings}

- [Claude](https://platform.claude.com/docs/en/build-with-claude/effort) 和 [Codex](https://learn.chatgpt.com/docs/models) 都要核对当前选中的模型和强度。模型换了，重新核对档位。
- [Google Antigravity](https://antigravity.google/docs/models/) 免费账号可以用 Helium 和 Hydrogen。用 Orchestrator 时，规划和执行分别定档。例如 Neon · Extra 分析死锁，Helium · Low 只负责按步骤复现。改锁逻辑的执行模型本身也得满足 4 档。
- [DeepSeek](https://api-docs.deepseek.com/guides/thinking_mode/) 会把 `xhigh` 映射到 `high`，4 档要显式选 `max`。[智谱 GLM](https://docs.z.ai/api-reference/llm/chat-completion) 和 [Kimi](https://platform.kimi.com/docs/guide/kimi-k3-1-pro-quickstart) 表中型号没有 Medium，2 档从 High 起。Highspeed 表示速度，PR 里还要写推理强度。
- [通义千问](https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions/)和 [MiniMax](https://platform.minimax.io/docs/api-reference/text-openai-api) 以具体型号支持的强度为准。[小米 MiMo](https://mimo.mi.com/docs/zh-CN/api/chat/responses-post) V2.6 的 Responses API 只区分思考开关，非 `none` 的档位效果相同，限用于 1、2 档。

## PR 里怎么写 {#ai-pr}

档次用来选模型。PR 里不能只写「3 档」，要按任务写出**模型全名和版本、实际推理强度**。换过模型或强度就分行写，规划、执行和审查分别列出。只写工具名（如 Codex、Antigravity）或套餐名，别人看不出用了哪个模型。

| 任务 | 模型名称和版本 | 实际推理强度 |
|---|---|---|
| 实现和单元测试 | Claude Opus 5.5 | High |
| 复现和收集日志 | Gemini Helium | Low |
| 独立审查 | GPT-6.3 Astra | High |

工具只提供开关就写「思考已开启」或「思考已关闭」。自动选择且查不到实际值，就在对应项写「自动（未显示）」，不要猜。如果无法确认是否达到[模型和强度要求](#model-tiers)，用能确认档位的模型复核这一步，把复核记录也写上。

没用 AI 可以删掉模板里的 AI 段。测试命令和结果仍写在「怎么验证的」里。

## 给 AI 的提示

- 把要守的规矩直接告诉它：通用要求（关模拟器先 sync、adb 用私有端口、测试账号这些）见[分区一览和通用要求](./overview#所有分区都适用的要求)。
- 让它先取证再下结论。以前误判过的几次（把 fork 死锁当成网络慢、把硬杀弄坏的文件当成 CDN 连不上），都是没拿现场就猜。见[排查记录](./troubleshooting)。
- 对比性能时让它交替多轮跑，只跑一次比一次不算数。
