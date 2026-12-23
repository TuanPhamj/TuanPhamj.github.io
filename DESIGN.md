# Design rules

Read this before changing any UI. It records what this site has committed to, so
edits (by people or AI coding agents) do not drift toward a generic template.

Direction: **editorial engineering**. White ground, black type, one blue, hairlines.
Readers: recruiters in manufacturing, operations and data. They scan for proof, so
numbers and project outcomes lead and decoration stays out of the way.

## Type

- Two families: Inter for text, JetBrains Mono for codes, dates, labels and figures.
  Self-hosted with Vietnamese subsets; do not add a third or load a font CDN.
- Nothing below `--text-min` (11.2px), charts and image badges included. Body is 16px.
- Tracking: `-0.02em` to `-0.04em` on large titles, `0` on body, positive only on
  short uppercase labels.
- Check stacked Vietnamese accents (Ấ, Ỗ, Ự) whenever a heading's line-height changes.

## Colour

- `--accent-primary` is the only accent. Orange and green appear only where they carry
  meaning in a chart or a status.
- Always use tokens from `:root` in `style.css`. Text is black on white; accent text must reach WCAG AA
  on white.
- Banned: purple/indigo gradients, gradient text, neon glows, blurred colour blobs.

## Space and structure

- Three distances: 6–10px inside a group, 16–28px between components, 64–120px between
  sections. Using one gap everywhere flattens the page.
- Hairlines carry structure. Shadows are for things that float (modal, toast, hovered card).
- No card inside a card. A thick accent edge goes only on square-cornered boxes.
- In a row of figures the number comes first, so digits align when labels wrap.

## Motion

- Animate only `transform`, `translate`, `rotate`, `scale` and `opacity`. Never
  `transition: all`.
- Feedback 120–180ms, state changes 240–450ms, entrances up to 720ms, stagger 30–80ms.
- Every movement needs a job: feedback, continuity or directing the eye. If removing it
  loses nothing, remove it.
- Nothing decorative loops for more than 5 seconds.
- Tilt limits: cards 5°, KPI tiles 4°, hero 2°, scroll-linked 10°. `perspective` goes on
  the *parent* of a rotated element; on the element itself it has no effect.
- `prefers-reduced-motion: reduce` shows the finished state at once, with all content.
- CSS plus the small helpers in `script.js` cover this. No animation library without a
  sequence they cannot express.

## Responsive and touch

- No horizontal overflow from 320px up. Grid tracks use `minmax(0, 1fr)`.
- Touch controls are 44px, by size or by an enlarged `::after` hit area.
- Hover-only effects never carry information.

## Content

- No invented figures, testimonials or logos. Factory work follows its NDA.
- Every string exists in both `vi` and `en`. Verbs and nouns over buzzwords.

## Before finishing

1. Run `npm test`.
2. Look at screenshots at 390px and 1280px in both languages, with a modal open. Tests do
   not see misaligned or broken-looking elements.
3. If CSS or JS changed, bump its `?v=` in `index.html`.

---

Written for this site. Ideas consulted: [nongeneric](https://github.com/codewithasnari/nongeneric)
and [oil-ui](https://github.com/oil-oil/oil-ui) (both MIT). No text or code was copied.
