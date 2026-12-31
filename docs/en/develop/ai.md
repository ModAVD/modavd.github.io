# Using AI tools

You are responsible for the changes you submit. If AI helped with code, documentation, testing or review, **state the model, version and actual reasoning effort in the PR description**. See the [example](#ai-pr).

- Have the AI verify its changes. Build, run unit tests and check the result on an instance when possible. Report what actually ran, the results and any gaps in the PR.
- Keep accounts, keys and private paths out of AI tools.

## Choosing a model by task

**For code changes, start at [Tier 3](#tier-3), with Claude Opus 5.5 · High as the baseline.** Find the task below and follow the tier link to see the models and minimum reasoning effort. Turning a lightweight model up to High still leaves it short of the development baseline.

### By area

| Area | Task | Minimum tier |
|---|---|---|
| [Manager and CLI](./manager), [host IME](./ime) | Implement features, edit the UI or fix input bugs | [Tier 3](#tier-3) |
| [Manager and CLI](./manager) | Change startup, locking, process management or package updates | [Tier 4](#tier-4) |
| [Emulator](./emulator) | Change WHPX, gfxstream synchronization, the ABI, dynamic linker or GOT | [Tier 4](#tier-4) |
| Release and build tools, CI, [AUTO-MAS integration](./automas) | Write scripts, change CI or implement interfaces | [Tier 3](#tier-3) |
| [AUTO-MAS integration](./automas) | Handle subprocess timeouts or mutual exclusion during updates | [Tier 4](#tier-4) |
| [Game testing](./testing) | Run written test steps, collect logs or total figures | [Tier 1](#tier-1) |
| Automated tests in any repository | Write or change tests | [Tier 3](#tier-3) |
| [Adapting a new game](./adapt-game) | Triage logcat and emulator logs | [Tier 2](#tier-2) |
| [Adapting a new game](./adapt-game) | Trace crashes or faults in translation or graphics | [Tier 4](#tier-4) |
| [Documentation and this site](./docs) | Reformat files in bulk or verify a checklist | [Tier 1](#tier-1) |
| [Documentation and this site](./docs) | Write, translate or proofread guides | [Tier 2](#tier-2) |
| [Documentation and this site](./docs) | Change site code or build scripts | [Tier 3](#tier-3) |

- Use a fresh session for **pre-merge reviews**. Routine changes require at least [Tier 3](#tier-3). Core paths and security-sensitive changes require [Tier 4](#tier-4).
- **Package updates, signing, release workflows, permissions** and other security-sensitive changes require [Tier 4](#tier-4) for both implementation and review. A human gives security-sensitive and emulator changes a final review.
- If you cannot switch model or effort during a session, pick the highest tier required by any step. For a game crash, extracting the first error takes [Tier 1](#tier-1), triaging the logs takes [Tier 2](#tier-2), and tracing the cause across threads takes [Tier 4](#tier-4).

## Models and minimum effort by tier {#model-tiers}

December 2026. **Check the model and effort together.** For example, GPT-6 Luna · High handles Tier 1 batch work, while GPT-6.3 Astra · High is a candidate for Tier 3 development. If a level is missing, round up.

Opus 5.5 at the specified effort sets the baseline for Tiers 3 and 4. Models from other providers are candidates. We have not benchmarked them against one another on ModAVD. Check whether a candidate can produce comparable changes that pass tests and review. When in doubt, start with the baseline model or a stronger one to avoid rework.

### Tier 1 · Follow a procedure {#tier-1}

Run existing steps, extract information or apply fixed rules to organize results.

| Model | Minimum reasoning effort |
|---|---|
| Claude Haiku 5.5, GPT-6.1 Terra | Low |
| GPT-6 Luna (batch work) | High |
| Gemini Helium, Gemini Hydrogen | Low |
| DeepSeek V4.1 Flash, Qwen3.8-Flash, GLM-5.3-Flash, Kimi K3.1 Pro, MiniMax M3.1-Flash | Low |
| MiMo V2.6-Flash | Thinking on |

### Tier 2 · Log triage and documentation {#tier-2}

Classify errors, outline an investigation or prepare documentation. Move up to [Tier 3](#tier-3) before editing code, scripts or automated tests.

| Model | Minimum reasoning effort |
|---|---|
| Claude Sonnet 5.5, GPT-6.2 Sol | Medium |
| GPT-6.1 Terra (docs only) | Medium |
| Gemini Helium, Gemini Hydrogen | Medium |
| Qwen3.8-Flash, MiniMax M3.1-Flash | Medium |
| DeepSeek V4.1 Flash, GLM-5.4, Kimi K3.1 Pro | High |
| MiMo V2.6-Pro | Thinking on |

### Tier 3 · Everyday development and routine review {#tier-3}

Start here for features, UI changes, small fixes and test code. The model should understand the existing implementation, make the change and verify it without repeated rework.

| Role | Model | Minimum reasoning effort |
|---|---|---|
| Baseline | **Claude Opus 5.5** | **High** |
| Alternative | Claude Fable 5.2 | High |
| Candidate | GPT-6.3 Astra | High |
| Candidate | Gemini Neon, Gemini Carbon | High |
| Candidate | DeepSeek V4 Pro, Qwen4-Max, GLM-5.4, Kimi K3.1 Pro, MiniMax M4 | High |

### Tier 4 · Core development, security review and complex investigations {#tier-4}

Use this tier when changes could affect all instances, data or permissions, or when evidence from different modules conflicts and calls for controlled experiments.

| Role | Model | Minimum reasoning effort |
|---|---|---|
| Baseline | **Claude Opus 5.5** | **Extra High** (`xhigh`) |
| Alternative | Claude Fable 5.2 | Extra High (`xhigh`) |
| Candidate | GPT-6.3 Astra | Extra High (`xhigh`) |
| Candidate | Gemini Neon | Extra |
| Candidate | Qwen4-Max, MiniMax M4 | `xhigh` |
| Candidate | DeepSeek V4 Pro, GLM-5.4, Kimi K3.1 Pro | `max` |

### Settings by tool {#model-settings}

- In [Claude](https://platform.claude.com/docs/en/build-with-claude/effort) and [Codex](https://learn.chatgpt.com/docs/models), check the selected model and effort. Recheck the tier whenever you switch models.
- Free [Google Antigravity](https://antigravity.google/docs/models/) accounts include Helium and Hydrogen. In Orchestrator, choose a tier separately for planning and execution. For example, Neon · Extra can analyze a deadlock while Helium · Low follows the steps to reproduce it. The executor changing the locking logic must itself meet Tier 4.
- [DeepSeek](https://api-docs.deepseek.com/guides/thinking_mode/) maps `xhigh` to `high`, so select `max` explicitly for Tier 4. The listed [GLM](https://docs.z.ai/api-reference/llm/chat-completion) and [Kimi](https://platform.kimi.com/docs/guide/kimi-k3-1-pro-quickstart) models have no Medium, so Tier 2 starts at High for them. Highspeed describes speed. Include the reasoning effort in the PR as well.
- Check the effort levels for the specific [Qwen](https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions/) or [MiniMax](https://platform.minimax.io/docs/api-reference/text-openai-api) model. The [Xiaomi MiMo](https://mimo.mi.com/docs/zh-CN/api/chat/responses-post) V2.6 Responses API treats every value except `none` as the same enabled setting. Use it only for Tiers 1 and 2.

## What to put in the PR {#ai-pr}

If you used AI, give more than the tier number. List the **full model name, version and actual reasoning effort** for each task in the PR description. Use separate lines when the model or effort changes. Include planning, execution and review separately. A tool name such as Codex or Antigravity or a subscription plan alone leaves the model unclear.

| Task | Model and version | Actual reasoning effort |
|---|---|---|
| Implementation and unit tests | Claude Opus 5.5 | High |
| Reproduction and log collection | Gemini Helium | Low |
| Independent review | GPT-6.3 Astra | High |

For a tool with only a switch, write “thinking on” or “thinking off”. Write “not shown” for a hidden model variant, version or effort. Use “auto (undisclosed)” only when you know the tool chose automatically and the value is hidden. Do not guess. If you cannot verify the [model and effort requirements](#model-tiers), have a model with a known setting check that step and list it too.

For an independent review, identify the reviewed commit and link the review if it is public. It only covers that revision. You can remove the AI section if you used no AI. Keep test commands and results under “How it was verified”.

## Prompting the AI

- Tell it the rules to follow directly. The common requirements (sync before you shut down the emulator, the private adb port, test accounts and so on) are in [Areas and common requirements](./overview#requirements-for-all-areas).
- Have it gather evidence before it draws conclusions. The misjudgments in the past (taking a fork deadlock for a slow network, taking files damaged by a hard kill for a CDN that could not be reached) all came from guessing without looking at the actual scene. See [Investigation records](./troubleshooting).
- When comparing performance, have it run alternating rounds; a single run of each does not count.
