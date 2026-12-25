# Miloni Thakkar — The Systems Observatory

An immersive, single-page portfolio built around a real-time 3D semiconductor die.
The die is the engineering universe: each functional region is a project, and the
traces between regions are the concepts those projects share.

Built with plain HTML/CSS/JS. The site ships as one prebuilt classic script
(`js/bundle.js`, built from `js/main.js` + `js/chip.js` + `js/data.js` with esbuild,
Three.js r170 included) — so there is no runtime CDN dependency, no module/import-map
requirement, and no build step to deploy. Editing the sources? Run `npm install && npm run build`.

## The experience

- **Boot** — a short, skippable power-on sequence; the camera settles onto the die.
- **Hero** — the chip at an angle, identity copy, and the primary actions.
- **The Observatory** — a full-screen exploration layer (CTA, nav, or `⌘K`):
  drag to rotate the die, hover a region to read it, click to enter it.
- **Concept tracing** — a side panel highlights the regions a concept touches
  (networking, retrieval, reliability, data processing, security, performance),
  lights the connections between them, and explains how the concept appears in
  each project individually.
- **Project environments** — a zoom into the selected region plus a full technical
  dossier: problem, architecture flow, implementation, contribution, decisions,
  results, limitations, lessons and repository links.
- **Supporting sections** — projects index, about/philosophy, engineering timeline,
  verified open-source PRs, education, and contact with a generated resume PDF.

## Accessibility & resilience

- Keyboard: region labels and map regions are buttons; `Esc` unwinds
  project → concept → map → overlay; `⌘/Ctrl+K` opens a command palette.
- `prefers-reduced-motion` skips the boot sequence, camera flights, auto-rotation
  and signal pulses.
- No WebGL? The observatory falls back to a schematic 2D SVG map with the same
  interactions, and the page itself is fully usable without the 3D layer.
- Mobile: the concept panel becomes a bottom sheet and a 2D map is one tap away.

## Structure

```
portfolio/
├── index.html
├── css/style.css
├── js/
│   ├── data.js        # all content: projects, concepts, timeline, PRs, education (ES module)
│   ├── chip.js        # Three.js scene: die, regions, traces, camera, raycasting
│   ├── main.js        # app controller: boot, overlay, panels, palette, fallback
│   └── bundle.js      # prebuilt IIFE bundle of the three files above + Three.js (deployed)
├── package.json       # dev-only: esbuild + three for rebuilding bundle.js
├── assets/
│   ├── images/hero-portrait.png
│   └── resume-miloni-thakkar.pdf
└── tools/make_resume.py
```

## Editing content

All copy lives in `js/data.js` (`PROJECTS`, `CONCEPTS`, `TIMELINE`, `OPEN_SOURCE`,
`EDUCATION`, `SITE`). After editing it, run `npm run build` to regenerate `js/bundle.js`. The die regions are laid out in `REGION_LAYOUT` at the top of
`js/chip.js`; the 2D fallback map derives from the same coordinates.

Project entries carry a `verdict` field — `verified` (traced to repository code,
tests or docs) or `reported` (from project records that could not be independently
re-run). Limitations are published alongside results on purpose.

## Run locally

```bash
cd portfolio
python3 -m http.server 8080
# http://localhost:8080
```

Any static file server works; no build step is required (`js/bundle.js` is committed).

If you edit `js/data.js`, `js/chip.js` or `js/main.js`, rebuild the bundle:

```bash
npm install        # esbuild + three (dev only)
npm run build      # writes js/bundle.js
```

## Regenerating the resume

```bash
python3 tools/make_resume.py   # writes assets/resume-miloni-thakkar.pdf
```

## Deploy

Push to GitHub and enable Pages from `main` (Settings → Pages). All asset paths are
relative, so the site works from a project subpath too.
