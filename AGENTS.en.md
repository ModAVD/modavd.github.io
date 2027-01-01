# Maintenance rules for modavd.github.io

[简体中文](AGENTS.md) | **English**

<!-- AGENTS.md and AGENTS.en.md match section by section: if you change one, change the other in the same PR. AI tools only read AGENTS.md on their own. -->

For general contribution, branch, commit, privacy and release rules, see [AGENTS.en.md](https://github.com/ModAVD/ModAVD/blob/main/AGENTS.en.md) of the main ModAVD repository. This file only adds what is specific to the docs site. The guide for people is on the site under "Contributing → Documentation and this site" (`docs/en/develop/docs.md`).

## Layout

- `docs/` is the VitePress documentation (VitePress 1.6.4, Node.js 24). Chinese pages are in `docs/`, English pages in `docs/en/`, at the same paths. Where a new page goes depends on who reads it:
  - `docs/guide/`: installing, using, connecting scripts and troubleshooting, for users;
  - `docs/reference/`: the CLI, MCP and the HTTP API;
  - `docs/develop/`: architecture, building, how to change and test each area, and test results.
- `docs/.vitepress/config.mts` is the site configuration. Page titles for the navigation and sidebar are in one table for both languages (`[link, Chinese title, English title]`); add a row for a new page.
- `docs/.vitepress/theme/*.vue` holds the architecture diagrams, `OverallArch.vue` (Overall architecture) and `PlatformArch.vue` (Engine and guest on each platform), the intro on the home page, `HomeIntro.vue` (its videos and posters are in `docs/public/videos/`, one set per language), and the icons of the supported games, `GameIcons.vue` (the list is in the component; the icons are in `docs/public/images/games/`). `PlayerReports.vue` (lookup) and `PlayerForm.vue` (reporting) make up the "Lowest settings per game" page: the game list, the parsing and the rules for what may be published are in `players.ts`, and `scripts/sync_players.mjs` reads the data from the Feishu table at deploy time, so it is not in the repository. The Chinese and English text is inside the component, where `i18n.py` does not look; change it together with the page.
- `docs/archive/` holds things no longer in use (Android 14, the classic engine, the execution bridge) and finished plans. It is not updated for new versions. Other pages describe only the current way.
- `docs/public/` holds images and other static files, shared by both languages. The `.html` files in it redirect old addresses, one per language: when you move a page, add one under `docs/public/` and one under `docs/public/en/`. `i18n.py` does not check this.
- `scripts/` holds the check scripts: `i18n.py` (Chinese/English comparison), `privacy.py` (privacy scan) and their tests. `privacy.py` is byte for byte the same as in the main ModAVD repository: change it there first and copy it here, CI compares it. Only `privacy-allowlist.json` belongs to this repository.

## Testing

- Locally: `npm ci --ignore-scripts`, then `npm run build` (fails on dead links), `python scripts/i18n.py` and `python scripts/privacy.py .`. After changing `scripts/i18n.py`, also run `python -I -X utf8 scripts/test_i18n.py`.
- Use the [site PR template](.github/pull_request_template.md). Say which Chinese and English pages, links or procedures you checked and what remains untested. If the docs depend on a release, link the companion PRs and give the version and merge order.
- CI (`.github/workflows/check.yml`) does the same on a PR and also checks workflow security; `deploy.yml` publishes to GitHub Pages after a merge into `main`, and also syncs the player reports every hour, publishing only when something changed. After changing the report rules or the sync, also run `node --test scripts/test_players.mjs`.

## Chinese and English

Chinese is the main language and the English pages match page by page; if you change a page in one language, change the other in the same PR. `README.md`, `AGENTS.md` and their `.en.md` files follow the same rule. `python scripts/i18n.py` checks:

- Errors (CI fails): a page is missing in one language; headings differ in level, order or `{#id}`; a link inside the site leads to the other language; a `#anchor` cannot be found.
- Warnings (shown, CI does not fail): the two versions have a different number of code blocks; they link to different URLs, pages or images (URLs are compared without the `#anchor`, and a README's Chinese and English file names count as the same); one side was last changed in a later commit than the other ("English page older than Chinese since <commit>" or the reverse, by commit time in `git log`); a PR changes only one language (`--base`). A warning does not have to be fixed at once, but either update the other side or say in the PR why not.

## Working rules

Documentation holds public information only. Do not commit accounts, keys, user paths or test data. Ordinary documentation changes do not add a release-notes entry (`changelog.d`).
