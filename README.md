# Miloni Thakkar — Portfolio

A creative, single-page portfolio built with plain HTML/CSS/JS (no build step needed).

## ✨ Highlights
- **Layered-identity hero**: an illustrated portrait where translucent glowing "identity slices" (AI/ML, Software Eng., Systems, Cybersecurity, Databases, Embedded/Hardware, MLOps & Research) fan out behind the face — a visual metaphor for wearing many hats.
- **Scroll-spy rail** on the right (desktop) that tracks which section you're viewing and jumps to it on click — inspired by product-tour style portfolios.
- **Teal + dark-lavender duotone** UI chrome with a **light/dark theme toggle** — colors shift a shade darker/lighter (not a full palette swap) so the identity stays consistent across modes.
- **TrustGate spotlight section** — flagship project (Intel Embedded Systems Design Challenge / China Cup 2026) with stat cards and a layered breakdown, sourced from the university resume.
- Full **Projects, Skills, Achievements, Positions & Contact** sections carrying over all resume + prior-site content.
- Fully responsive, accessible (`prefers-reduced-motion` respected), and dependency-free.

## 🗂 Structure
```
portfolio/
├── index.html
├── css/style.css
├── js/data.js       # all resume content lives here — edit this to update text
├── js/main.js        # interactions: theme toggle, rail scroll-spy, rendering
└── assets/images/hero-portrait.jpg
```

## 🖊 Editing content
All project/skill/achievement text lives in `js/data.js`. Update the arrays there — the page re-renders automatically, no HTML editing required.

## 🚀 Run locally
No build tools needed — just serve the folder:
```bash
cd portfolio
python3 -m http.server 8080
# visit http://localhost:8080
```

## 🌐 Deploy to GitHub Pages
1. Push this repo to GitHub (see steps below).
2. In your repo: **Settings → Pages → Source → Deploy from branch → `main` / root**.
3. Site will be live at `https://<username>.github.io/<repo-name>/`.

### Push instructions
```bash
git init
git add .
git commit -m "Initial portfolio site"
git branch -M main
git remote add origin https://github.com/milonithakkar/portfolio.git
git push -u origin main
```
Then enable GitHub Pages from the repo settings as above.
