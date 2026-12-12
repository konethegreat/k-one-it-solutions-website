<!-- Written by Kone Tshivhinda & Claude -->
<div align="center">

# K-ONE IT SOLUTIONS

**Your vision, our code.**

An independent software studio in Johannesburg, South Africa, building AI systems, web and mobile apps, and cloud infrastructure that are auditable, cost-capped and built to last.

[**Live site**](https://k-one-it-solutions-website.erictshivhinda.workers.dev) · [Services](https://k-one-it-solutions-website.erictshivhinda.workers.dev/services/) · [Work](https://k-one-it-solutions-website.erictshivhinda.workers.dev/work/) · [Contact](https://k-one-it-solutions-website.erictshivhinda.workers.dev/contact/)

</div>

---

## What the site covers

| Page | Purpose |
| --- | --- |
| Home | The glass circuit-head hero (the same render as the org README), who we are, the live proof, working stack marquee, services at a glance, four featured dossier cards and live deployments |
| Services | Six service tracks (with `/services/<slug>/` detail pages), three engagement models, the four-step process and the full stack |
| Work | Five evidence dossiers, the live products band, and every public repository, searchable and filterable with honest status labels |
| About | The founder, working principles, timeline, current builds, skills and credentials |
| Contact | Direct lines, what happens next and an enquiry form |
| Privacy | Plain-language notice (no cookies, no analytics, no ad scripts) |
| Briefs | Two-page A4 technical PDFs for each dossier at `/briefs/<slug>.pdf` |

### Services

1. AI agents & workflow automation
2. RAG & document intelligence
3. Web & mobile applications
4. Cloud, DevOps & CI/CD
5. Local & sovereign AI
6. QA, testing & technical support

## Tech stack

- [Astro](https://astro.build) 7, static output, with React islands where the page needs interactivity
- [Tailwind CSS](https://tailwindcss.com) v4 with CSS-variable theme tokens
- [Framer Motion](https://www.framer.com/motion/) for the stat ticker and circular navigation (all respect reduced-motion settings)
- Light theme by default with a dark-mode toggle that remembers the choice
- Self-hosted fonts (Inter Variable, Instrument Serif and its italic, JetBrains Mono), no third-party requests
- [Sharp](https://sharp.pixelplumbing.com/) optimises screenshots and the portrait at build time
- Hosted on [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) (free plan)
- GitHub Actions build check on every push and pull request

No PHP, no database, no server code. The site builds to plain files in `dist/`.

## Project layout

```
.
├── public/
│   ├── briefs/             generated A4 technical brief PDFs
│   └── ...                 favicons, social image, web manifest, Cloudflare _headers
├── scripts/
│   └── sync-repos.mjs      refreshes src/data/repos.json and AgentOS Studio latestRelease
├── src/
│   ├── assets/             logo, portrait and dossier screenshots, optimised by Astro
│   ├── components/         header, footer, circular nav, cards, explorer, diagrams, hero mark
│   ├── data/               content, services, dossiers, projects, about, repos.json
│   ├── layouts/Base.astro  SEO tags, theme script, page shell
│   ├── pages/              home, services, work, briefs, about, contact, privacy, robots.txt, 404
│   ├── styles/global.css   design tokens and shared classes
│   └── config.ts           company details, contact info and links
├── tests/
│   ├── build-output.test.mjs       checks built HTML in dist/ against src/data/ and src/config.ts
│   ├── build-output-guard.test.mjs checks that missing dist/ skips locally and fails in CI
│   ├── config-links.test.mjs       checks that every entry in links is an https:// URL
│   ├── repos-snapshot.test.mjs     checks src/data/repos.json shape, order and latestRelease
│   └── sync-repos.test.mjs         tests toSnapshot, toRelease and sync() with mocked responses
├── astro.config.mjs
├── wrangler.jsonc          Cloudflare deployment configuration
└── .github/workflows/ci.yml
```

## Develop

Requires Node 22.12 or newer.

```sh
npm ci
npm run dev        # local dev server
npm run build      # refresh project list, type-check, build to dist/
npm run preview    # serve the built site locally
npm test           # content tests in tests/ (node:test, no extra dependencies)
```

## Where to change things

| To change | Edit |
| --- | --- |
| Phone, email, links, company details | `src/config.ts` |
| Services, engagements and process | `src/data/services.ts` and `src/data/content.ts` |
| Dossier copy, screenshots and PDF content, plus home page dossier cards (`homeCard` field, ordered by `homeCard.index`) and the dossier count on `/` and `/about/` | `src/data/dossiers.ts` and `src/components/diagrams/` |
| About intro, principles, timeline, credentials | `src/data/about.ts` and `src/data/content.ts` |
| "Working stack" marquee on `/` (items in display order) | `stack` in `src/data/content.ts`, next to `skillGroups` |
| Project titles, summaries, categories, featured projects and `agentosStudioTag` | `src/data/projects.ts` |
| Live products band on `/work/`, "Live right now" list on `/` and "Live work" list in the footer (name, link and each surface's own copy in its `work`, `home` or `footer` field; the home "live deployments" figure is `liveProducts.length`) | `liveProducts` in `src/data/projects.ts`, links in `src/config.ts` |
| Colours, fonts, spacing | `src/styles/global.css` |
| Home hero copy, layout and the orbiting render | `src/pages/index.astro` and `src/components/HeroMark.astro` |
| Public site address (sitemap, canonical links, social image) | `SITE_URL` in `astro.config.mjs`, or the `SITE_URL` environment variable at build time |

### Work, dossiers and live links

The Work page leads with five dossiers: AgentOS Studio, Vigil, SA-JAS, ClearCut and TimeLex. Each has its own page with screenshots, architecture, decisions and an honest status. Four of them (`homeDossiers` in `src/data/dossiers.ts`: SA-JAS, ClearCut, Vigil and TimeLex) also render the featured dossier cards on `/`, while the "technical dossiers" figure on `/` and the dossier count on `/about/` both read `dossiers.length`. Below the dossiers on `/work/` is the live products band (driven by `liveProducts` in `src/data/projects.ts`, which also feeds "Live right now" on `/` and "Live work" in the footer) and the searchable archive of every public repository.

`npm run build` first runs `scripts/sync-repos.mjs` (also available as `npm run sync:repos`), which reads the public repositories of the `konethegreat` GitHub profile and updates `src/data/repos.json`. It also fetches the latest release of `konethegreat/agentos-studio` from `/repos/konethegreat/agentos-studio/releases/latest`, maps `{ tag, name, publishedAt, url }` with `toRelease(apiRelease)`, and stores `latestRelease` on the `agentos-studio` entry. `src/data/projects.ts` exports `agentosStudioTag` from that field so `src/data/projects.ts` and `src/data/dossiers.ts` always display the synced release without a hard-coded version string. If GitHub is unreachable or rate-limited (or `GITHUB_API_BASE` is pointed at an unreachable local address for offline builds), the committed snapshot and `latestRelease` value are kept and the build continues. Only public repositories are ever listed. The filter, field selection and sort live in `toSnapshot(apiRepos)`, which `tests/sync-repos.test.mjs` covers with a fixture alongside `toRelease(apiRelease)` and mocked `sync()` tests for `latestRelease` success and failure; the fetch and write run only when the script is executed directly, so importing it never calls GitHub. A new public repository appears in the archive automatically; add an entry to `curated` in `src/data/projects.ts` to give it a title, summary, category, `status`, `liveUrl`, `tech` and `highlights`.

### Technical briefs

`/briefs/<slug>/` is a print-first A4 layout. It is `noindex` and points its canonical at the matching dossier. The committed PDFs in `public/briefs/` are generated from those pages with headless Chrome:

```sh
npm run build
npm run preview
"/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=6000 \
  --print-to-pdf=public/briefs/vigil.pdf \
  http://localhost:4321/briefs/vigil/
```

Repeat for `agentos-studio`, `sajas`, `clearcut` and `timelex`, using the Chrome path for your operating system. Each brief must stay exactly two A4 pages; check the page count and inspect page two after regenerating.

### The contact form

By default the form opens the visitor's email app with the message filled in, so nothing is collected by the site. To use a hosted form service instead, create a [Formspree](https://formspree.io) form and paste its URL into `formEndpoint` in `src/config.ts`. The privacy page updates itself to match.

## Deploy

Production runs on Cloudflare, connected to this repository through Workers Builds.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Worker name | `k-one-it-solutions-website` (must match `wrangler.jsonc`) |
| Environment variable | `NODE_VERSION` = `22` if the build asks for it |

Every push to `main` builds and deploys the site. To use a custom domain later, add it under the Worker's **Settings → Domains & Routes** and update `SITE_URL`.

## Continuous integration

`.github/workflows/ci.yml` runs `npm ci`, `npm run build` (type-check included) and `npm test` on pushes to `main` and on pull requests, so a broken change is caught before it deploys. `tests/build-output.test.mjs` reads `dist/`, so run `npm run build` before `npm test` locally too: it checks that every page (each service from `src/data/services.ts`, each dossier and brief, and `404.html`) is built, that every HTML page names "K-ONE IT SOLUTIONS", that no page contains an em dash or an en dash, that the live products band on `/work/`, the "Live right now" list on `/` and the "Live work" list in the footer on `/about/` show the name and URL of every entry in `liveProducts` in `src/data/projects.ts`, that the "live deployments" figure on `/` equals the number of those entries, that `/` links `/work/sajas/`, `/work/clearcut/`, `/work/vigil/` and `/work/timelex/` in that order, and that the dossier count `/about/` states in its intro and credentials (built from `dossiers.length` in `src/data/dossiers.ts`) equals the number of `/work/<slug>/` dossier pages, that the "technical dossiers" figure on `/` (built from `dossiers.length`, not the home cards) equals that same number, that `/` contains no AgentOS Studio `vX.Y.Z` version string, and that `/work/`, `/work/agentos-studio/`, `/about/` and `/briefs/agentos-studio/` show `latestRelease.tag` from `src/data/repos.json` with no other `vX.Y.Z` version string, that `/work/agentos-studio/` and `/briefs/agentos-studio/` show the AgentOS Studio facts from its README and release notes (24 hub tools, the MIT licence, the Windows, macOS and Linux installer formats and the download site), that the 436 Rust test figure appears on `/`, `/work/`, `/work/agentos-studio/`, `/briefs/agentos-studio/` and `/about/` only next to its 11 November 2026 measurement date, that `/work/sajas/` and `/briefs/sajas/` show the SA-JAS facts checked against the scratch README, its Apply Assistant release and the live site, without the 15-minute refresh claim, that `/work/`, `/work/clearcut/` and `/briefs/clearcut/` show the verified ClearCut facts (13 MCP tools, Apache-2.0, live invite-only alpha), that `/work/`, `/work/vigil/` and `/briefs/vigil/` show the verified Vigil facts (Increment 03 local build, Apache-2.0, 12 ADRs frozen at P0 v1.0, `develop` branch), that `/work/`, `/work/timelex/` and `/briefs/timelex/` show the verified TimeLex facts (Pre-alpha version 0.1.0, 12 services specified, Apache-2.0), that curated entries appear on `/work/` with their live links, that all five brief PDFs exist in `dist/briefs/` and start with `%PDF-`, and that `dist/robots.txt` and `dist/sitemap-index.xml` exist and reference the canonical site URL (`https://k-one-it-solutions-website.erictshivhinda.workers.dev`). On a checkout that has not been built, those `dist/` checks are skipped with the message "dist/ not found: run npm run build before npm test", so `npm test` still passes there; when `CI` is set (GitHub Actions sets it) a missing `dist/` fails them instead. `tests/build-output-guard.test.mjs` covers both cases, and `tests/config-links.test.mjs` checks that every `links` value in `src/config.ts` is an `https://` URL and that `site.description`, `site.name` and `site.founder` are present.

## History

The first version of this site was static HTML with a PHP contact handler. It was retired in October 2026 in favour of the current build and is preserved on the [`legacy/php-site`](../../tree/legacy/php-site) branch for reference.

## Contact

**Kone Tshivhinda**, founder
Email: [erictshivhinda@gmail.com](mailto:erictshivhinda@gmail.com) · Phone: [+27 81 302 5435](tel:+27813025435)
[GitHub](https://github.com/konethegreat) · [LinkedIn](https://www.linkedin.com/in/kone-tshivhinda-32a760233) · [Portfolio](https://konethegreat.github.io)

© K-ONE IT SOLUTIONS. All rights reserved.

---

Written by Kone Tshivhinda & Claude
