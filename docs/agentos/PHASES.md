# AgentOS working plan: phases

This plan keeps the site design exactly as it is. Every phase changes content, data plumbing, tests or docs only: no layout, page structure, component, style, colour, font, image or animation changes, and no dependency swaps. Facts come only from `gh repo list konethegreat`, each repository's README and GitHub releases, and the live sites. Credit stays with Kone Tshivhinda and K-ONE IT SOLUTIONS.

State found on 2026-11-12: CI on `main` is green (`npm ci` and `npm run build`, which runs `astro check`). The repository has no test script and no tests. There are no open issues and no open pull requests.

## Phase 1: Content tests on the existing build

The build passes, but nothing checks the data files or the rendered content. Add a dependency-free test suite with the Node built-in test runner (`node --test`), run it in CI after the build, and cover the repository snapshot, the sync script and the built pages, so the content changes in later phases are caught when they break something.

Done when: `npm test` exists in `package.json`, runs in `.github/workflows/ci.yml` after `npm run build`, passes locally and in CI, and covers `src/data/repos.json`, `scripts/sync-repos.mjs` and the pages in `dist/`.

## Phase 2: Move hard-coded project facts into the data files

Project facts are repeated as literal copy in pages and components: the live products list exists three times (`src/pages/index.astro`, `src/pages/work.astro`, `src/components/Footer.astro`), the home page keeps its own four-dossier array with statuses and summaries, `src/data/about.ts` says "four dossiers" while `src/data/dossiers.ts` has five, and the AgentOS Studio version is typed by hand in `src/data/projects.ts` and `src/data/dossiers.ts`. Move each fact into the existing data files and the existing sync script, keeping the rendered markup identical.

Done when: the live products list, the home dossier cards and every dossier count come from `src/data/`, the latest AgentOS Studio release is written by `scripts/sync-repos.mjs` into `src/data/repos.json` and read from there, no page or component holds a literal project status or version, and the Phase 1 tests plus new tests for each move pass.

## Phase 3: Bring project and release content up to date

With the facts in one place, update them from checkable sources: refresh the repository snapshot (it is missing `agentos-studio-website` and `animation-and-game-studio`), show the latest AgentOS Studio release (1.2.3 per the owner's brief; `gh release list` showed v1.2.4 as Latest on 2026-11-12, and the brief says to always follow the latest release), curate the new public repositories, and re-check each dossier's status rows and highlights against its repository README and releases.

Done when: every curated project and dossier fact in `src/data/projects.ts` and `src/data/dossiers.ts` cites a README, release or live site checked in the pull request that changed it, the snapshot matches `gh repo list konethegreat` (public repositories only), the AgentOS Studio brief PDF matches its dossier, and the build and all tests pass.

## Phase 4: Services, skills, experience and links

Check the studio and founder content against the public record: the services in `src/data/services.ts`, the skills and timeline in `src/data/content.ts`, the about data and credentials in `src/data/about.ts`, and the links in `src/config.ts`. Change only what a source shows is wrong or missing, and remove nothing a source still supports.

Done when: each of those files has been reviewed in its own pull request that lists the source for every changed line, every link in `src/config.ts` resolves or has been replaced from a source, and the build and all tests pass.

## Phase 5: Docs match the code

After the data moves and content updates, the README tables ("What the site covers", "Where to change things", "Work, dossiers and live links") and the project layout drift from the code. Bring the Markdown back in line and keep `docs/agentos/` current.

Done when: every path, command and data file named in `README.md` exists and does what the README says, `docs/agentos/TASKS.md` has every finished task ticked, and `docs/agentos/REPORT.md` has one line per merged pull request.

## Phase 6: Maintenance

State found on 2026-12-01: Phases 1 through 5 are complete, CI on `main` is green, and there are no open GitHub issues. Checking `gh repo list konethegreat` and `gh release list -R konethegreat/agentos-studio` against `src/data/repos.json` shows drift: `src/data/repos.json` holds 28 repositories with `agentos-studio` `latestRelease.tag` at `v2.5.0` (2026-11-23), whereas GitHub now lists 29 public repositories (adding `agentos-artifacts-livetest`) and `agentos-studio` `v2.8.0` (2026-11-30) as Latest. In addition, `tests/config-links.test.mjs` documents a `site.description` check in its header comment without asserting it, and `.github/workflows/ci.yml` uses floating action tags (`@v7`) rather than pinned commit SHAs. This phase keeps the snapshot, brief PDFs, tests, CI workflow and docs current without changing design, layout, components, styles, dependencies or credit.

Done when: `src/data/repos.json` and `public/briefs/agentos-studio.pdf` match the live `konethegreat` public repositories and latest `agentos-studio` release, `tests/config-links.test.mjs` asserts `site` credit and description fields, `.github/workflows/ci.yml` action pinning is audited, and `npm run build` plus `npm test` pass.

## Phase 7: Maintenance

State found on 2026-12-04: Phases 1 through 6 are complete, CI on `main` is green, and there are no open GitHub issues (one stale open pull request, #63, was superseded by merged #64). Checking `gh repo list konethegreat` and `gh release list -R konethegreat/agentos-studio` against `src/data/repos.json` and the `konethegreat/agentos-studio` README shows drift: `src/data/repos.json` still lists `agentos-studio` `latestRelease.tag` at `v2.8.0` (2026-11-30) whereas GitHub marks `v2.10.1` (2026-12-04) as Latest, and the `konethegreat/agentos-studio` README now documents 24 `agentos-hub` tools over JSON-RPC 2.0 rather than 19. In addition, `npm outdated` shows compatible patch and minor updates within existing semver ranges (excluding the major `framer-motion` 15.0.0 bump), and `tests/repos-snapshot.test.mjs` does not yet assert that `latestRelease.url` uses `https://` and matches `latestRelease.tag`. This phase keeps the snapshot, AgentOS Studio facts, brief PDF, compatible dependencies, tests and docs current without changing design, layout, components, styles, credit or major dependency versions.

Done when: `src/data/repos.json` and `public/briefs/agentos-studio.pdf` match the latest `agentos-studio` release, AgentOS Studio data, diagram, tests and `README.md` reflect 24 hub tools, safe patch and minor dependency updates are verified, `tests/repos-snapshot.test.mjs` validates `latestRelease.url`, and `npm run build` plus `npm test` pass.

## Phase 8: Maintenance

State found on 2026-12-07: Phases 1 through 7 are complete, CI on `main` is green, and there are no open GitHub issues (stale open pull request #63 remains superseded by merged #64). Checking `gh repo list konethegreat` and `gh release list -R konethegreat/agentos-studio` against `src/data/repos.json` shows drift: `src/data/repos.json` holds all 29 public repositories with `agentos-studio` `latestRelease.tag` at `v2.10.1` (2026-12-04T13:28:24Z), whereas GitHub now marks `v2.10.2` (2026-12-04T18:07:50Z) as Latest. In addition, `public/briefs/agentos-studio.pdf` was generated for `v2.10.1`, and `tests/build-output.test.mjs` covers the `agentos-studio`, `sajas`, `clearcut` and `vigil` dossiers and briefs without a dedicated assertion block for `/work/timelex/` and `/briefs/timelex/` or a check that all five committed brief PDFs exist in `dist/briefs/`. This phase keeps the snapshot, brief PDF, tests and docs current without changing design, layout, components, styles, credit or dependencies.

Done when: `src/data/repos.json` and `public/briefs/agentos-studio.pdf` match the latest `agentos-studio` release, `tests/build-output.test.mjs` covers the TimeLex dossier and brief plus the built brief PDFs in `dist/briefs/`, and `npm run build` plus `npm test` pass.

## Phase 9: Maintenance

State found on 2026-12-09: Phases 1 through 8 are complete, CI on `main` is green, and there are no open GitHub issues (stale open pull requests #63 and #73 remain superseded by merged PRs on `main`). Checking `gh repo list konethegreat` and `gh release list -R konethegreat/agentos-studio` against `src/data/repos.json` shows drift: `src/data/repos.json` holds all 29 public repositories with `agentos-studio` `latestRelease.tag` at `v2.10.2` (2026-12-04T18:07:50Z), whereas GitHub now marks `v2.11.0` (2026-12-07T18:39:47Z) as Latest. In addition, `public/briefs/agentos-studio.pdf` was generated for `v2.10.2`, `npm outdated` shows compatible minor updates within existing `package.json` semver ranges (`@lucide/astro` and `lucide-react` `1.88.0` to `1.89.0`, excluding major bumps for `framer-motion` `15.0.2` and `typescript` `7.0.2`), `tests/build-output.test.mjs` does not yet assert that `dist/robots.txt` and `dist/sitemap-index.xml` exist and reference the canonical site URL, and the Continuous integration summary in `README.md` does not yet mention the ClearCut, Vigil, TimeLex, brief PDF, or `tests/config-links.test.mjs` site config checks. This phase keeps the snapshot, brief PDF, compatible lockfile dependencies, tests and docs current without changing design, layout, components, styles, credit or major dependency versions.

Done when: `src/data/repos.json` and `public/briefs/agentos-studio.pdf` match the latest `agentos-studio` release, safe minor dependency updates in `package-lock.json` are verified, `tests/build-output.test.mjs` covers `dist/robots.txt` and `dist/sitemap-index.xml`, `README.md` matches the test suite, and `npm run build` plus `npm test` pass.

## Phase 10: Maintenance

State found on 2026-12-15: Phases 1 through 9 are complete, CI on `main` is green (`npm ci`, `npm run build`, and `npm test` with 47 passing tests), and there are no open GitHub issues or open pull requests. Checking `gh repo list konethegreat`, `gh release list -R konethegreat/agentos-studio`, and the `konethegreat/agentos-studio` README against `src/data/repos.json` and the site data files shows drift: `src/data/repos.json` holds 29 public repositories with `agentos-studio` `latestRelease.tag` at `v2.11.0` (2026-12-07T18:39:47Z), whereas GitHub now lists 30 public repositories (adding `sow-auto-parry`, an MIT-licensed Rust DLL mod for Middle-earth: Shadow of War with homepage `https://www.nexusmods.com/middleearthshadowofwar/mods/312`) and marks `agentos-studio` `v2.13.1` (2026-12-12T10:13:47Z) as Latest. In addition, the `konethegreat/agentos-studio` README now documents 26 `agentos-hub` tools over JSON-RPC 2.0 rather than 24, `public/briefs/agentos-studio.pdf` was generated for `v2.11.0` and 24 hub tools, and `npm outdated` shows compatible patch and minor updates within existing `package.json` semver ranges (`@astrojs/react` `7.1.9` to `7.1.10`, `@astrojs/sitemap` `3.7.7` to `3.7.8`, `@fontsource-variable/inter` `5.3.1` to `5.3.2`, `@lucide/astro` and `lucide-react` `1.89.0` to `1.92.0`, `@types/react` `19.3.3` to `19.3.4`, and `astro` `7.4.14` to `7.5.1`, excluding major bumps for `framer-motion` `15.0.2` and `typescript` `7.0.2`). This phase keeps the snapshot, AgentOS Studio facts, brief PDF, compatible lockfile dependencies, tests, and docs current without changing design, layout, components, styles, credit, or major dependency versions.

Done when: `src/data/repos.json` and `public/briefs/agentos-studio.pdf` match the 30 live `konethegreat` public repositories and latest `agentos-studio` release, AgentOS Studio data, diagram, tests, and `README.md` reflect 26 hub tools, `sow-auto-parry` curation is verified, safe patch and minor dependency updates in `package-lock.json` are verified, and `npm run build` plus `npm test` pass.

## Phase 11: Maintenance

State found on 2026-12-15: Phases 1 through 10 are complete, CI on `main` is green (`npm ci`, `npm run build`, and `npm test`), and there are no open GitHub issues or open pull requests. Checking `gh repo list konethegreat` (30 public repositories) and `gh release list -R konethegreat/agentos-studio` (`v2.13.1`, published 2026-12-12T10:13:47Z) against `src/data/repos.json` shows the snapshot is currently in sync, and `npm outdated` shows no pending patch or minor updates within existing `package.json` semver ranges (excluding the major `framer-motion` 15.0.3 bump). However, `tests/build-output.test.mjs` verifies `dist/sitemap-index.xml` without checking `dist/sitemap-0.xml` (that it exists, lists the core canonical routes, and excludes `noindex` `/briefs/` pages) or checking that each `/briefs/<slug>/` page emits `<meta name="robots" content="noindex"` and a canonical link to `/work/<slug>/`. In addition, the "Continuous integration" section in `README.md` does not yet mention the `sow-auto-parry` (`Auto Perfect Parry & Auto Dodge`) curated entry check added in Phase 10. This phase keeps the snapshot, brief PDF, compatible lockfile dependencies, tests, and docs current without changing design, layout, components, styles, credit, or major dependency versions.

Done when: `src/data/repos.json` and `public/briefs/agentos-studio.pdf` match the live `konethegreat` public repositories and latest `agentos-studio` release, `tests/build-output.test.mjs` covers `dist/sitemap-0.xml` and `/briefs/<slug>/` `noindex`/canonical metadata, `README.md` matches the test suite, safe patch and minor dependency updates in `package-lock.json` are verified, and `npm run build` plus `npm test` pass.
