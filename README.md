# TuanPhamj.github.io

Bilingual (VI | EN) 2-section portfolio of Phạm Anh Tuấn — Production Planning, Lean & Operations Analytics.
Static site for GitHub Pages: `index.html`, `style.css`, `style-visuals.css`, `script.js`, `print.css`. No build step.

Styles: `style.css` holds the 2027 editorial design (tokens, header, hero, overview, project cards, modal chrome, responsive). `style-visuals.css` holds the data visuals (SMED, OEE, Gantt, QR flow), project covers, reveal/motion and toast; it is loaded first so page rules win.

## Quality checks (dev only)

- `npm ci` then `npx playwright install chromium` once, then `npm test`.
- `npm run test:a11y`: axe-core WCAG 2.0/2.1 A + AA on VI and EN (desktop and mobile), SEO metadata, language-toggle sync, robots/sitemap, skip-link, modal keyboard behaviour.
- `npm run lhci`: Lighthouse CI with budgets in `lighthouserc.json`. Reports go to `.lighthouseci/` (local, not uploaded).
- `.github/workflows/quality.yml` runs both on every PR and on pushes to `main`. GitHub Pages publishing is unchanged.
- `node_modules/` is only for these checks; the site does not load anything from it.

## 3D motion

- `[data-tilt]` elements (project cards, KPI tiles, hero block) tilt toward the pointer with a soft glare. `initTilt()` in `script.js` sets `--tilt-x/--tilt-y/--glare-x/--glare-y`; `style.css` applies them.
- Project cards tip into place on reveal (`rotate: x`), and the detail modal swings in with a 3D entrance.
- Scroll-linked 3D: elements marked `data-scroll-3d` (the projects title and KPI strip) tip toward the plane as they pass the viewport centre. `updateScroll3D()` in `script.js` writes `--scroll-rx`; `style.css` applies it with `rotate`.
- Reveal uses the `translate`/`rotate` properties, so `transform` stays free for the tilt.
- Only for fine pointers (mouse). Touch devices and `prefers-reduced-motion` get flat cards and no 3D entrance.

## Privacy & self-hosted assets

- Fonts (Inter, JetBrains Mono; Latin + Vietnamese subsets, SIL OFL 1.1) are in `assets/fonts/`, loaded by `assets/fonts/fonts.css`. No Google Fonts requests.
- Lucide icons (ISC, v0.469.0) are in `assets/vendor/lucide/`. No unpkg requests.
- SEO: canonical URL, Open Graph and Twitter tags, a JSON-LD `Person` block (no phone or email), `robots.txt`, `sitemap.xml`. Title and meta description follow the VI | EN toggle.
- Print (Ctrl/Cmd+P → Save as PDF) uses `print.css`: no navigation, modal or buttons; all sections shown.

## Architecture

1. **Section 1 (`#overview`)** — Asymmetric 3-card Bento Grid: Profile & Shop-Floor Experience, Education / Certificates (DataCamp thumbnails linking to Google Drive) / Club Activities, and Functionally Grouped Core Tools.
2. **Section 2 (`#projects`)** — 2×2 Outcome-First Featured Projects Grid with an accessible 4-part Detail Modal (`Context & Objective`, `Tools & Methodology`, `Deliverables`, `Key Outcomes`).

## Adding your CV PDF

- Add `assets/cv/Pham-Anh-Tuan-CV.pdf`, then set `ASSETS.cvAvailable = true` at the top of `script.js`.
- While `ASSETS.cvAvailable` is `false`, CV buttons route to a prefilled CV request email so visitors never hit a 404.

## Editing Content

All bilingual UI strings (`I18N`) and project data (`PROJECTS`) live in `script.js` with full `vi` and `en` parity.

## Project Visuals & Motion

- Each project card opens with a window-framed cover (`cover` field in `PROJECTS`, rendered by `renderCover`): a 16:9 image (`small` 640px variant used via `srcset`) or a before/after `split`, an optional `LIVE` badge, and a KPI chip that counts up when the card is revealed. Cover sources are attached by `CoverLoader` ~600px before the card enters the viewport.
- Animated mini-charts (`renderViz` → `vizSmed`, `vizOee`, `vizGantt`, `vizQr`, chosen by `visual`) appear in the project modal and render in their final state under `prefers-reduced-motion`.
- Tool chips get icons from `TOOL_ICON_RULES` (regex → icon key): brand marks from Simple Icons (CC0) for software and Lucide line icons for methods, served from one hidden `<symbol>` sprite. Excel, Power BI and Power Query have no open brand mark and use brand-colored generic glyphs.
- Chart numbers come from the source documents: PRJ-01 SMED proposal (internal changeover ≈16.5′ → target ≤10′, 11 → 9 steps) and PRJ-02 OEE report (A 79.78% × P 60% × Q 85%). PRJ-03/04 charts are illustrative.
- Project images live in `assets/images/projects/` (WebP) and are listed in a project's `gallery` array with bilingual `alt`/`caption`; they appear in the detail modal. Item types: a plain photo (2-column grid), `wide: true` for screenshots shown uncropped at full width, and `kind: 'pair'` with `before`/`after` images for 5S before/after evidence. An optional `galleryNote` adds a one-line context sentence.
- `demoUrl` on a project (optional) adds a "Live demo" button to its card and modal when set.
- Motion tokens (`--ease-*`, `--dur-*`) and data-viz colors (`--viz-*`) are defined in `:root` in `style.css`.
- Experience entries are a role line plus a bullet list (`exp1Desc` / `exp2Desc` in `I18N`); each bullet gets a tool/method icon from `TOOL_ICON_RULES` via `decorateExperiencePoints()`.
- Certificate thumbnails live in `assets/images/certs/`; each item links to its file in the shared Google Drive folder.
