# Contributing to ModAVD

ModAVD has only one maintainer, so replies can take a few days. For bigger changes, please open an issue to discuss them first. A big PR that was not discussed may not be merged.

This page is the complete set of rules shared by all repositories. For the environment and hardware each area needs, see [Areas and common requirements](./overview); for which models to pick when you use AI tools, see [Using AI tools](./ai).

Issues, PRs, comments and commit messages can be in English or Chinese.

## Where to start, by what you know

| What you know | What you can do | What you need | Start here |
|---|---|---|---|
| No coding, you play games | Run games on your own computer and report whether they run and how the frame rate is | A Windows 10 / 11 computer that can run ModAVD | [Testing on real games and compatibility reports](./testing); the games already tested are in [this table](./testing#tested-games) |
| Writing, translating | Fix mistakes, proofread the English | A browser is enough; previewing locally needs Node.js 24 | [Documentation and this site](./docs) |
| Go | The manager and CLI: creating instances, starting and stopping, fetching components, the interface (plain JS / CSS pages) | Go in exactly the version on the `toolchain` line of `go.mod`, and Windows; building and unit tests need only 4 cores and 8 GB of RAM | [The manager and CLI](./manager); [manager issues](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aarea%3Amanager) |
| Java (Android) | The host IME: text typed on the computer goes straight into Android | A JDK and two Android SDK components (about 1 GB in all) | [The host IME](./ime) |
| PowerShell, Python | Release and build tools, CI checks | PowerShell 7, Python 3.12 | [`tools/`](https://github.com/ModAVD/ModAVD/tree/main/tools) and [`scripts/`](https://github.com/ModAVD/ModAVD/tree/main/scripts) in the ModAVD repository; open an issue first |
| C / C++ (QEMU, graphics, Vulkan, ARM translation) | Patches to the engine, the window program and the translator | You do not have to build to send a patch; for the disk space a build needs, see [Building from source](./build) | [The emulator itself](./emulator), [ModAVDDigitalis](https://github.com/ModAVD/ModAVDDigitalis); [emulator issues](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aarea%3Aemulator) |
| macOS, Linux | Bring ModAVD to other platforms: the manager's platform layer, the window, packaging | A computer on that platform | [Engine and guest on each platform](./platforms), [#27 Multi-platform plan](https://github.com/ModAVD/ModAVD/issues/27); [macOS issues](https://github.com/ModAVD/ModAVD/issues?q=is%3Aissue%20is%3Aopen%20label%3Aplatform%3Amacos) |

If this is your first time, pick something by label from [all open issues](https://github.com/ModAVD/ModAVD/issues); if the scope is unclear, ask in that issue first.

## What is needed most: try it on your computer

The maintainer has two test computers, both with Windows 11 and an AMD CPU, one with an NVIDIA discrete GPU and one with an integrated AMD GPU. What is missing most is testing on these configurations: Intel CPU, Intel GPU, AMD discrete GPU, laptops with dual GPUs, Windows 10, and 16 GB of RAM. If you only want to see whether your GPU works: create an instance, start it with a window, check that it reaches the home screen and the picture looks right, then shut it down and start it once more. If something is wrong, [open an issue](https://github.com/ModAVD/ModAVD/issues/new/choose) with the GPU model and driver version, and attach a problem report.

1. Install by following [Installation](../guide/install), create an instance in the manager, start it, install a game you play and play for a while. If you use AUTO-MAS, add the instance there and run one round of daily tasks.
2. Click **Copy configuration info** under **Problem reports** in the manager, or run `tools\modavd.exe report-config`. Open an issue in the ModAVD repository with the [Issue in English](https://github.com/ModAVD/ModAVD/issues/new?template=04-english.yml) form, choose **Game or app compatibility** and paste it under **Configuration info**. In the description, say what you tried and how well it ran.

This output does not contain your user name, computer name, full paths or game accounts, so you can post it publicly as it is. For details, see [Testing on real games and compatibility reports](./testing).

## Reporting problems

- Problems with every component go to the [Issues](https://github.com/ModAVD/ModAVD/issues) of the ModAVD repository: the emulator itself, the manager and CLI, the host IME, this site and so on. Pick the component when you open the issue.
- Attach the problem report made by **Export logs**, in **Problem reports** in the manager or with `tools\modavd.exe collect-info`. For what you can post publicly and how to send crash dumps privately, see [Reporting problems](../guide/feedback).
- Before you paste logs, replace `C:\Users\<your user name>` in paths with `%USERPROFILE%`.
- Problems with AUTO-MAS's interface, tasks or scheduling belong to [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS/issues).
- Do not report security problems publicly. Send an e-mail to qiyinxi@foxmail.com.

## Changing documentation and code

- **Say so first**: before you start, say in the issue what you want to change and why. If an issue is already assigned to someone, that person is working on it.
- **Open PRs from your own fork.** For the first PR from a newly registered GitHub account, CI only runs after the maintainer approves it.
- **Documentation**: if something on this site or in the READMEs of the repositories is wrong or unclear, send a PR directly. Documents that come in Chinese and English (`X.md` and `X.en.md`, `docs/` and `docs/en/` on this site) are both changed in the same PR; if you write only one of the languages, say so in the PR and the maintainer adds the other. See [Documentation and this site](./docs).
- **Components**: open the PR in the [repository for that component](./overview#component-releases); issues still go to the ModAVD repository. After the merge, the maintainer publishes the component release, and the next ModAVD package includes it.
- **Emulator patches**: open an issue first, then export the patches as described in [The emulator itself](./emulator#patches). Attach them to the issue, or open a PR that only adds patches to `incoming/engine/<topic>/` (the engine) or `incoming/window/<topic>/` (the window program). A patch that only affects one platform carries a platform prefix in its title (`whpx:` and `file-win32:` for Windows, `hvf:` and `macos:` for Mac), and the platform is in the topic name too.
- **Directories in the ModAVD repository**:
  - `patches/` is taken in from `incoming/` by the maintainer; put new patches in `incoming/`;
  - `manifests/` and `release/` are written by the release tool (`tools/pubrel/`). Do not change them directly; if you find a problem, open an issue first. The exception is `manifests/window.xml`, the source manifest of the window program, which is written by hand;
  - `tools/` and `scripts/` (the release tool uses this copy too): open an issue to discuss changes first. After changing `tools/pubrel/` or `scripts/`, run `python -I tools/pubrel/test_release.py --work <a brand-new temporary directory>` locally;
  - `package/`: scripts that ship in the package; for how to write them, see [Bundled scripts](./package);
  - Local paths do not go into the repository. Use parameters or the local configuration, see [`tools/README.en.md`](https://github.com/ModAVD/ModAVD/blob/main/tools/README.en.md).
- **`scripts/privacy.py`** is byte for byte the same in ModAVD, ModAVDManager, ModAVDHostIME, ModAVDExtras and this site's repository, and CI compares it. Change the one in ModAVD first and copy it to the other four as it is; each repository's own exceptions are in `scripts/privacy-allowlist.json`.
- **Workflows**: pin third-party actions to a full 40-character commit SHA, do not use self-hosted runners, and do not use `pull_request_target`. `mirrorchyan_*.yml` is maintained by MirrorChyan itself, so keep it as it is. The only workflow that uses `pull_request_target` is `auto_labels.yml` in ModAVD: it labels PRs from forks, and neither checks out nor runs any code from the PR.
- **The engine is not compiled in GitHub CI**: its source and build output do not fit on the free machines, and a self-hosted runner would let outside PRs run arbitrary commands on it. To help verify a build, follow [Building from source](./build) on your own computer and post the result in an issue.
- **Changes across repositories** (protocols, versions, package integration): in the PR of each repository, say what it is based on, what it depends on and what was tested.

## How pull requests are reviewed and merged {#review-and-merge}

Changes reach `main` in every repository only through a PR. ModAVD, ModAVDManager, ModAVDHostIME, ModAVDExtras, ModAVDDigitalis and this site merge through GitHub's merge queue. ModAVDKernelSU and ModAVDLauncher have no queue, and GitHub does not block a PR whose checks failed, so whoever merges makes sure CI is green.

- **What changed**. Start with what users experienced and what happens now. A sentence or two is enough for a small fix. For engine or window patches, give the source repository, branch and base commit.
- **Things to note**. Explain any compatibility limits, risks to data or changes to defaults and how to recover. Link companion PRs and give the merge order, compatibility with older versions and whether the changes must ship together. Omit this section if it does not apply.
- **How it was verified**. Start with results and gaps, then give the commands you ran. For performance changes, alternate between builds over several runs under the same conditions. For disks, upgrades, startup or shutdown, cover normal operation and recovery after interruption. For docs, list pages, links or procedures checked. Redact screenshots and long logs before sharing. You can collapse them.
- **Related issue**. Write `Refs ModAVD/ModAVD#<number>` on its own line, in full even in other repositories. PRs in the ModAVD repository automatically inherit the issue type and `area:*` labels.
- If AI helped, give the model name, version and actual reasoning effort for each task in the PR description. See [minimum effort and the PR example](./ai#ai-pr).
- **Do not write `Fixes` or `Closes`**: issues are not closed at merge time. Whoever merges adds `0-pending-release` to the issue, and it is closed when a release that contains the fix is published. Issues about documentation, tests or CI, which do not ship in the package, are closed at merge time.
- **Release note line**: for a change users can see, add a file `changelog.d/<name>.<feat|fix|change|remove>.md` in the same PR with exactly two lines (Chinese first, then English, no blank line between). Both lines describe the same change. See `changelog.d/README.md` in each repository. The Chinese line goes into the Chinese part of the release notes (also shown on MirrorChyan and in AUTO-MAS), the English line into the English part on the GitHub release page. If you do not write Chinese, write only the English line and say so in the PR (the check will report the missing Chinese line); the maintainer will add the Chinese.
- **Checks**: a PR can be merged only when all of its CI checks are green. What CI runs is in each repository's `.github/workflows/`; run locally first whatever you can.
- **Review**: for a PR that touches a high-risk path, GitHub asks the code owner for a review automatically; wait for that review before merging. The high-risk paths are listed in each repository's `.github/CODEOWNERS`: workflows, the CI checks and the privacy scan themselves, release and signing, component download and package update, programs pushed into the guest, data disks, and emulator patches. Other PRs need no approval and can be merged once CI is green.
- **Severity**: problems raised in review are graded P0 to P3. P0, P1 and P2 are fixed before merging; P3 does not block the merge and becomes an issue afterwards.
- **Merging**: click **Merge when ready** to put the PR into the merge queue. The queue runs the checks again on top of the latest `main` and then squash-merges, so you do not have to keep your branch up to date with `main`. If you have write access, click it yourself; otherwise the maintainer does once CI is green. In a repository without a merge queue, bring in the latest `main` first; someone with write access merges once CI is green. The PR title becomes the title of the commit on `main`, so it should make sense on its own.
- **Testing on real instances**: the pre-release regression covers the maintainer's own changes for that release and the fixed regression suite; it does not test the changes in other people's pull requests specifically. So **a pull request from anyone other than the maintainer has to be fully tested before it is merged**:
  - For docs, CI or tests alone, report the relevant checks. No instance is needed. For other changes, include the commands you ran. Long records can be collapsed.
  - Test UI, startup, input, capture and other visible changes on a real instance. Describe the scenario and result with redacted logs or screenshots.
  - Use **Problem reports → Copy configuration info** or `tools\modavd.exe report-config`. Extract the relevant OS version, CPU and GPU. Remove unrelated app lists and private information. Add any missing ModAVD and engine versions, instance resolution, memory and core count.
  - If this is missing, or just says "tested", the maintainer will ask you to add it, and the pull request is not merged until it is there.
  - A change to a core path (data disks, package updates and package swaps, the start / shutdown path every instance goes through) is merged only after its author has tested it on a real instance; it is not left for the time before a release. If it could lose data or damage a disk, the maintainer tests it again on their own instance before merging.
  - Only releases with a rebuilt engine or window program get a pre-release regression. The maintainer's own changes to those two are tested together there, and their other core changes are also tested on a real instance before they are merged; when the regression finds a problem, the pull request that caused it is tracked down and, if needed, its merge commit is reverted first and the fix comes in a new pull request.
- **A large feature that is not finished** can go into `main` over several PRs as long as it is behind a switch that is off; it is turned on by default once it is finished and tested on a real instance.

## Credit and licensing

- Sign with your own name or a pseudonym, and preferably use a GitHub noreply address as your e-mail (`<id>+<login>@users.noreply.github.com`, which you can see in GitHub's e-mail settings). Do not write `Co-authored-by`. Your credit is kept after your change is accepted, and the release notes will thank you.
- Your changes come in under the license of the files they change; see [Licenses and source code](../guide/license). The copyright line of a new file carries your name or pseudonym. You do not need to sign a CLA, and `Signed-off-by` is optional.
- You may use AI tools, but the AI must test the change itself, and you are responsible for it. The rules for AI tools are in [AGENTS.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.md) at the root of the ModAVD repository (in English: [AGENTS.en.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.en.md)); Codex, Claude Code and others read `AGENTS.md` on their own. See [Using AI tools](./ai).
- General fixes may later be sent to the Google upstream (AOSP, google/gfxstream). Upstream requires the author to sign the Google CLA personally. You will be asked first, and if you do not want to, the change stays in ModAVD only.
- For image and icon changes, open an issue first with the source and the license. Fan art and images with an unclear source are not accepted.

## When you test yourself

The common requirements for testing yourself (sync before you shut an instance down, no adb on port 5037, test accounts) are in [Areas and common requirements](./overview#requirements-for-all-areas).

## Other

If you want to help sort issues (reproduce, merge duplicates, add labels), ask the maintainer for Triage permission.
