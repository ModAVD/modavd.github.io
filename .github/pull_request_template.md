<!--
中文或英文都可以。PR 怎么审、怎么合：https://modavd.github.io/develop/#review-and-merge
Write in Chinese or English. How pull requests are reviewed and merged: https://modavd.github.io/en/develop/#review-and-merge
-->

## 改了什么 / What changed

<!-- 哪些说明有误或缺失？读者现在能按什么步骤操作？ / What was missing or unclear? What can readers do now? -->

## 需要注意的地方 / Things to note

<!-- 如需配合代码或其他文档发布，附相关 PR 和生效版本，说明合并顺序。没有就删除本节。 / Link related PRs and state the relevant version and merge order if publication depends on other changes. Otherwise omit this section. -->

## 怎么验证的 / How it was verified

<!--
写明实际跑过的命令、条件、结果和没测的部分。说明核对了哪些中英文页面、链接或操作步骤。用过 AI 时写清它实际跑了什么。
Give commands, conditions, results and gaps. Mention which Chinese and English pages, links or procedures you checked, including what any AI tools ran.
-->

<details>
<summary>截图或详细验证记录（没有可删除） / Screenshots or test details (optional)</summary>

<!-- 贴脱敏后的记录，上下留空行。 / Paste redacted evidence between blank lines. -->

</details>

## AI 使用情况 / AI assistance

<!--
用过 AI 就必须填。按任务逐行写实际模型和推理强度，规划、执行和审查分开写。只提供开关就写开或关，自动选择且查不到的项写「自动（未显示）」。没用 AI 可删掉本段。
最低推理强度和示例见 https://modavd.github.io/develop/ai#ai-pr
Required if you used AI. Use a row per task, including separate rows for planning, execution and review. For a toggle, write on or off. Mark hidden automatic choices as “auto (undisclosed)”. Remove this section if you used no AI.
Minimum effort and examples are at https://modavd.github.io/en/develop/ai#ai-pr
-->

| 任务 / Task | 模型名称和版本 / Model and version | 实际推理强度 / Actual reasoning effort |
|---|---|---|
|  |  |  |

## 核对 / Checklist

- [ ] 中文页（`docs/`）和对应的英文页（`docs/en/`）都改了；只会一种语言的在上面说一声 / The Chinese page (`docs/`) and the matching English page (`docs/en/`) are both changed; if you write only one of the languages, say so above
- [ ] 已说明实际检查结果、未验证项和相关发布依赖 / Reported checks, gaps and any release dependencies

<!--
对应的 issue 写在下面这一行；没有就删掉。不写 Fixes / Closes：issue 在发版时关。
Name the issue on the line below, or delete the line if there is none. Do not write Fixes / Closes: issues are closed at release time.
-->
Refs ModAVD/ModAVD#
