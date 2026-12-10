# Using AI tools

You can use AI tools to write code and investigate problems. There are only two rules:

- **Have the AI test its own changes**: compile, run the unit tests, and if you can start an instance, start one and look at the result. State in the PR what you tested and what the result was.
- **Do not give accounts, keys or private paths to AI tools.**

## Choosing a model by task

| Task | Claude | GPT (Codex) |
|---|---|---|
| The emulator itself, the execution bridge, root causes of crashes | Opus 5.5, reasoning set high | GPT-6 Astra, High or Extra High |
| Ordinary features and UI of the manager, the IME, CI, scripts | Sonnet 5.5 | GPT-6.1 Sol, Medium |
| Anything security-related, such as package updates, signing, release workflows and permissions | Sonnet 5.5 writes, Opus 5.5 reviews, a person reviews last | GPT-6.1 Sol writes, GPT-6 Astra reviews, a person reviews last |
| Running tests, reading logs, watching progress, writing docs | Sonnet 5.5 | GPT-6.1 Terra |
| Tidying logs, bulk reformatting, checking lists | Haiku 5.5 | GPT-6 Luna |
| Review before merging a PR | Opus 5.5, not the same session that wrote the code | GPT-6 Astra, likewise not the same session that wrote the code |

- Model names are as of October 2026. Both vendors update quickly; after a new generation, choose by the same tiers: give hard work to the strongest model with reasoning set high; give work with clear rules to a mid-tier model; give pure shuffling to a cheap model.
- On the GPT side, GPT-6.1 Sol is close to Astra and a good deal cheaper, which suits long coding sessions; when the budget is tight, the emulator itself and the bridge can also use Sol with Extra High.

### By area

The "Suggested models" section at the end of every area page is collected here:

| Area | Suggested models | Reasoning effort | Why |
|---|---|---|---|
| [The emulator itself](./emulator) | Opus 5.5 or GPT-6 Astra | High (choose High or Extra High for GPT) | Root causes of crashes, WHPX and gfxstream synchronization problems all take long trial and error in a very large codebase, and a wrong judgment is costly; a human reviews the change in the end |
| [The arm64 execution bridge](./bridge) | Opus 5.5 or GPT-6 Astra | High | With native code, the ABI, the dynamic linker and GOT rewriting, one mistake means the game will not start, and it also touches the hard rules |
| [The manager and CLI](./manager) | Interface and ordinary features: Sonnet 5.5 or GPT-6.1 Sol; boot flow, concurrency and locks, process management and package updates: Opus 5.5 or GPT-6 Astra to write or review | Mid-tier for ordinary features; the strongest tier for the parts that easily hide subtle problems and involve security | The second kind easily hides subtle problems and involves security |
| [The host IME](./ime) | Sonnet 5.5 or GPT-6.1 Sol | Medium | The code is small and the rules are clear |
| [Bundled scripts](./package) | Sonnet 5.5 or GPT-6.1 Sol; for mechanical checks such as line endings and encoding: Haiku 5.5 or GPT-6 Luna | Medium; the cheapest tier for mechanical checks | — |
| Pre-release regression ([ModAVDE2E](https://github.com/ModAVD/ModAVDE2E)) | Sonnet 5.5 or GPT-6.1 Sol | Medium | — |
| [Documentation and this site](./docs) | Sonnet 5.5 or GPT-6.1 Terra; for bulk formatting changes: Haiku 5.5 or GPT-6 Luna | Medium; the cheapest tier for mechanical changes | — |
| [AUTO-MAS integration](./automas) | Writing: Sonnet 5.5 or GPT-6.1 Sol; for subprocesses, time limits and mutual exclusion during updates: Opus 5.5 or GPT-6 Astra to review | Mid-tier for writing; the strongest tier for review | — |
| [Testing on real games](./testing) | Running tests and reading logs: Sonnet 5.5 or GPT-6.1 Terra; tidying logs and summing up numbers: Haiku 5.5 or GPT-6 Luna | — | — |
| [Adapting a new game](./adapt-game) | Steps 1 and 2 and the classification in step 3 (reading logcat and the emulator logs): Sonnet 5.5 or GPT-6.1 Sol; finding the root cause in the translation layer, the bridge or graphics problems: Opus 5.5 or GPT-6 Astra | Mid for sorting logs; high for root causes | — |

## Prompting the AI

- Tell it the rules to follow directly. The common requirements (sync before you shut down the emulator, the private adb port, test accounts and so on) are in [Areas and common requirements](./overview#requirements-for-all-areas).
- Have it gather evidence before it draws conclusions. The misjudgments in the past (taking a fork deadlock for a slow network, taking files damaged by a hard kill for a CDN that could not be reached) all came from guessing without looking at the actual scene. See [Investigation records](./troubleshooting).
- When comparing performance, have it run alternating rounds; a single run of each does not count.
