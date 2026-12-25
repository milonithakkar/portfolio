// ============================================================
// THE SYSTEMS OBSERVATORY — application controller
// Boot sequence, overlay state machine, project panels, concept
// tracing, command palette, SVG fallback map, scroll behaviour.
// ============================================================

import { Observatory, REGION_LAYOUT } from "./chip.js";
import { SITE, PROJECTS, CONCEPTS, TIMELINE, OPEN_SOURCE, EDUCATION, NAV } from "./data.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const state = {
  overlay: false,
  project: null,
  concept: null,
  map: false,
  booted: false
};

let obs = null;

// ------------------------------------------------------------
// Boot sequence — short, skippable, reduced-motion aware
// ------------------------------------------------------------
function boot() {
  const bootEl = $("#boot");
  if (reducedMotion) {
    bootEl.classList.add("done");
    finishBoot(true);
    return;
  }
  const bar = bootEl.querySelector(".boot-bar i");
  requestAnimationFrame(() => { bar.style.width = "100%"; });
  const skip = () => finishBoot(false);
  bootEl.addEventListener("pointerdown", skip, { once: true });
  window.addEventListener("keydown", skip, { once: true });
  setTimeout(skip, 2100);
}

function finishBoot(instant) {
  if (state.booted) return;
  state.booted = true;
  window.__observatoryReady = true;
  const bootEl = $("#boot");
  bootEl.classList.add("done");
  setTimeout(() => bootEl.remove(), instant ? 0 : 700);
  if (obs) {
    if (instant) {
      obs.setMode("hero");
    } else {
      obs.intro();
    }
  } else {
    document.body.classList.add("no-webgl");
  }
}

// ------------------------------------------------------------
// Observatory lifecycle
// ------------------------------------------------------------
function setRenderMode(mode, detail) {
  window.__renderMode = mode;
  window.__renderDetail = detail || "";
  document.documentElement.setAttribute("data-render-mode", mode);
  const badge = $("#renderBadge");
  if (!badge) return;
  if (mode === "2d-map") {
    badge.hidden = false;
    badge.innerHTML = '3D unavailable on this device — showing the interactive 2D map. ';
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = "Open the map →";
    b.addEventListener("click", () => { openObservatory(); openMap(); });
    badge.appendChild(b);
  } else {
    badge.hidden = true;
  }
}

function fallBackToMap(reason, err) {
  if (err) console.warn("3D observatory unavailable, using 2D map —", reason, err);
  else console.warn("3D observatory unavailable, using 2D map —", reason);
  setRenderMode("2d-map", reason);
  document.body.classList.add("no-webgl");
  const canvas = $("#scene");
  if (canvas) canvas.style.display = "none";
  if (obs) { try { obs.stop(); } catch (_) {} }
  obs = null;
}

function initObservatory() {
  const canvas = $("#scene");
  try {
    obs = new Observatory(canvas, {
      projects: PROJECTS,
      concepts: CONCEPTS,
      reducedMotion,
      labelsContainer: $("#labelsContainer"),
      onRegionHover: (id) => {
        $$(".obs-label").forEach((el) => el.classList.toggle("hover", el.dataset.region === id));
        $$(".obs-concept-project").forEach((el) => el.classList.toggle("hover", el.dataset.region === id));
      },
      onRegionSelect: (id) => openProject(id),
      onFail: (err) => fallBackToMap("render loop failed", err)
    });
  } catch (err) {
    fallBackToMap("WebGL unavailable", err);
  }

  buildFallbackMap();
  wireOverlay();
  wireNav();
  wirePalette();

  if (obs) {
    try {
      obs.start();
    } catch (err) {
      fallBackToMap("renderer failed to start", err);
    }
  }

  if (obs) {
    // pause rendering when the canvas is off-screen and the overlay is closed
    new IntersectionObserver(
      ([entry]) => { if (obs) obs.visible = entry.isIntersecting || state.overlay; },
      { threshold: 0 }
    ).observe($("#hero"));
    window.addEventListener("resize", () => { if (obs) obs.resize(); });
    boot();
    verifySceneDrew();
  } else {
    finishBoot(true);
  }
}

// Some drivers report a healthy WebGL context but composite nothing to the
// screen (blocked GPU, software rasteriser quirks, sandboxed iframes). Reading
// back a few pixels is the only honest check that the die is actually visible.
function verifySceneDrew() {
  setTimeout(() => {
    if (!obs) return;

    // Tear the 3D scene down only on definite failure. An inconclusive pixel
    // probe must never disable a renderer that is otherwise healthy — losing
    // a working scene is far worse than leaving a rare blank canvas.
    if (obs.contextLost || !obs.healthy) {
      fallBackToMap("WebGL context lost");
      return;
    }

    let drew = null;
    try {
      drew = obs.hasDrawnPixels();
    } catch (err) {
      console.warn("Pixel probe failed.", err);
      drew = null;
    }

    if (drew === false && (obs.frameErrors || 0) > 0) {
      fallBackToMap("renderer drew nothing and reported errors");
      return;
    }

    setRenderMode("3d", obs.useComposer ? "webgl2 + bloom" : "webgl direct");
    if (drew === false) {
      console.warn("Pixel probe inconclusive; keeping the 3D scene.");
    }
  }, 1200);
}

function openObservatory() {
  state.overlay = true;
  state.project = null;
  state.concept = null;
  $("#observatory").classList.add("open");
  $("#observatory").setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  $("#obsBack").textContent = "← Close";
  $("#conceptPanel").classList.remove("open");
  $("#projectPanel").classList.remove("open");
  $("#mapFallback").classList.remove("open");
  state.map = false;
  if (obs) {
    obs.visible = true;
    obs.setMode("observatory");
  } else {
    openMap();
  }
  $("#observatory").focus();
}

function closeObservatory() {
  state.overlay = false;
  state.project = null;
  state.concept = null;
  $("#observatory").classList.remove("open");
  $("#observatory").setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  $("#projectPanel").classList.remove("open");
  $("#conceptPanel").classList.remove("open");
  $("#mapFallback").classList.remove("open");
  state.map = false;
  if (obs) {
    obs.clearFocus();
    obs.setMode("hero");
    obs.visible = true;
  }
}

function openProject(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  state.project = id;
  if (state.map) closeMap();
  if (obs) obs.focusProject(id);
  renderProjectPanel(p);
  $("#projectPanel").classList.add("open");
  $("#projectPanel").scrollTop = 0;
  $("#obsBack").textContent = "← Observatory";
}

function closeProject() {
  state.project = null;
  $("#projectPanel").classList.remove("open");
  if (obs) obs.clearFocus();
  if (state.concept) obs && obs.setConcept(state.concept);
  $("#obsBack").textContent = "← Close";
}

function setConcept(id) {
  state.concept = id;
  $$(".obs-concept-btn").forEach((b) => b.classList.toggle("active", b.dataset.concept === id));
  const panel = $("#conceptPanel");
  if (!id) {
    panel.classList.remove("open");
    if (obs) obs.setConcept(null);
    return;
  }
  renderConceptPanel(id);
  panel.classList.add("open");
  if (obs) obs.setConcept(id);
}

// ------------------------------------------------------------
// Rendering — project panel
// ------------------------------------------------------------
function flowHtml(steps) {
  return steps.map((s, i) => `
    <li class="flow-step">
      <span class="flow-index">${String(i + 1).padStart(2, "0")}</span>
      <span class="flow-text">${s}</span>
    </li>`).join("");
}

function renderProjectPanel(p) {
  const el = $("#projectPanel");
  const related = PROJECTS.filter(
    (q) => q.id !== p.id && q.concepts.some((c) => p.concepts.includes(c))
  ).slice(0, 3);
  const relatedHtml = related.map((q) => {
    const shared = q.concepts.filter((c) => p.concepts.includes(c));
    const names = shared.map((c) => CONCEPTS.find((x) => x.id === c).name).join(" · ");
    return `<button class="related-chip" data-project="${q.id}">
      <span class="related-dot" style="--c:${q.color}"></span>
      <span><strong>${q.name}</strong><em>${names}</em></span>
    </button>`;
  }).join("");

  const idx = PROJECTS.findIndex((x) => x.id === p.id);
  const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];

  el.innerHTML = `
    <button class="panel-close" id="panelClose" aria-label="Back to observatory">← Observatory</button>
    <div class="panel-head">
      <p class="eyebrow" style="color:${p.color}">${p.domain}</p>
      <h3>${p.title}</h3>
      <div class="panel-meta">
        <span class="status-pill">${p.status}</span>
        <span class="verdict-pill ${p.verdict}">${p.verdict === "verified" ? "Verified against repository" : "Reported — see limitations"}</span>
      </div>
    </div>
    <p class="panel-lead">${p.summary}</p>

    <h4 class="panel-sub">Problem</h4>
    <p>${p.problem}</p>

    <h4 class="panel-sub">Architecture</h4>
    <ol class="flow">${flowHtml(p.architecture)}</ol>

    <h4 class="panel-sub">Technical implementation</h4>
    <ul class="bullets">${p.implementation.map((b) => `<li>${b}</li>`).join("")}</ul>

    ${p.glossary ? `<h4 class="panel-sub">Key concepts</h4>
    <dl class="glossary">${p.glossary.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>` : ""}

    <div class="panel-grid">
      <div>
        <h4 class="panel-sub">My contribution</h4>
        <p>${p.contribution}</p>
      </div>
      <div>
        <h4 class="panel-sub">Design decisions</h4>
        <ul class="bullets">${p.decisions.map((b) => `<li>${b}</li>`).join("")}</ul>
      </div>
    </div>

    <h4 class="panel-sub">Results & evidence</h4>
    <ul class="bullets results">${p.results.map((b) => `<li>${b}</li>`).join("")}</ul>

    <h4 class="panel-sub">Limitations</h4>
    <ul class="bullets limits">${p.limitations.map((b) => `<li>${b}</li>`).join("")}</ul>

    <h4 class="panel-sub">What I learned</h4>
    <p class="lesson">${p.lessons}</p>

    <div class="panel-links">
      ${p.links.map((l) => `<a class="btn btn-outline" href="${l.href}" target="_blank" rel="noopener">${l.label} ↗</a>`).join("")}
    </div>

    ${related.length ? `<h4 class="panel-sub">Related systems</h4>
    <div class="related">${relatedHtml}</div>` : ""}

    <div class="panel-prevnext">
      <button data-project="${prev.id}">← ${prev.name}</button>
      <button data-project="${next.id}">${next.name} →</button>
    </div>
  `;

  el.querySelector("#panelClose").addEventListener("click", closeProject);
  el.querySelectorAll("[data-project]").forEach((b) =>
    b.addEventListener("click", () => openProject(b.dataset.project))
  );
}

// ------------------------------------------------------------
// Rendering — concept panel
// ------------------------------------------------------------
function renderConceptPanel(id) {
  const c = CONCEPTS.find((x) => x.id === id);
  const el = $("#conceptDetail");
  el.innerHTML = `
    <button class="panel-close" id="conceptClose" aria-label="Close concepts">✕</button>
    <p class="eyebrow">Concept</p>
    <h3>${c.name}</h3>
    <p class="concept-tag">${c.tagline}</p>
    <p>${c.explanation}</p>
    <h4 class="panel-sub">Where it appears</h4>
    <div class="concept-projects">
      ${c.projects.map((pid) => {
        const p = PROJECTS.find((x) => x.id === pid);
        return `<button class="obs-concept-project" data-region="${pid}" data-project="${pid}">
          <span class="related-dot" style="--c:${p.color}"></span>
          <span><strong>${p.name}</strong><em>${c.notes[pid] || ""}</em></span>
        </button>`;
      }).join("")}
    </div>
    <p class="concept-note">Connections are conceptual — each project stands on its own implementation.</p>
  `;
  el.querySelector("#conceptClose").addEventListener("click", () => setConcept(null));
  el.querySelectorAll("[data-project]").forEach((b) =>
    b.addEventListener("click", () => openProject(b.dataset.project))
  );
}

// ------------------------------------------------------------
// Fallback / mobile 2D map (SVG floor plan)
// ------------------------------------------------------------
// ------------------------------------------------------------
// Static schematic die for the hero. Rendered as SVG so it is visible
// immediately, survives missing/blocked JavaScript, and stands in for
// the WebGL scene on devices that cannot render it.
function buildHeroDie() {
  const svg = $("#heroDieSvg");
  if (!svg) return;
  const SCALE = 11.6;              // die units -> svg units
  const C = 100;                   // centre of the 200x200 viewBox
  const toXY = (x, z) => [C + x * SCALE, C + z * SCALE];

  let out = "";

  // substrate package
  out += `<rect class="die-substrate" x="22" y="22" width="156" height="156" rx="6"/>`;
  out += `<rect class="die-substrate" x="30" y="30" width="140" height="140" rx="4"/>`;

  // internal routing grid
  let grid = "";
  for (let i = 1; i < 8; i++) {
    const p = 30 + (140 / 8) * i;
    grid += `<line class="die-grid" x1="${p}" y1="30" x2="${p}" y2="170"/>`;
    grid += `<line class="die-grid" x1="30" y1="${p}" x2="170" y2="${p}"/>`;
  }
  out += grid;

  // bond pads around the rim
  let pads = "";
  for (let i = 0; i < 12; i++) {
    const p = 34 + (132 / 11) * i;
    pads += `<rect x="${p - 1.4}" y="23.2" width="2.8" height="4.4" rx="0.8" fill="#c8a24a" opacity="0.55"/>`;
    pads += `<rect x="${p - 1.4}" y="172.4" width="2.8" height="4.4" rx="0.8" fill="#c8a24a" opacity="0.55"/>`;
    pads += `<rect x="23.2" y="${p - 1.4}" width="4.4" height="2.8" rx="0.8" fill="#c8a24a" opacity="0.55"/>`;
    pads += `<rect x="172.4" y="${p - 1.4}" width="4.4" height="2.8" rx="0.8" fill="#c8a24a" opacity="0.55"/>`;
  }
  out += pads;

  // traces between regions (ring + spokes from the centre region)
  const ids = Object.keys(REGION_LAYOUT);
  let traces = "";
  for (let i = 0; i < ids.length; i++) {
    const A = REGION_LAYOUT[ids[i]], B = REGION_LAYOUT[ids[(i + 1) % ids.length]];
    const [ax, ay] = toXY(A.x, A.z), [bx, by] = toXY(B.x, B.z);
    traces += `<path class="die-trace" d="M ${ax} ${ay} L ${bx} ${ay} L ${bx} ${by}"/>`;
  }
  const hub = REGION_LAYOUT.trustgate;
  const [hx, hy] = toXY(hub.x, hub.z);
  for (const id of ids) {
    if (id === "trustgate") continue;
    const L = REGION_LAYOUT[id];
    const [x, y] = toXY(L.x, L.z);
    traces += `<path class="die-trace gold" d="M ${hx} ${hy} L ${x} ${hy} L ${x} ${y}"/>`;
  }
  out += traces;

  // functional regions = projects
  for (const p of PROJECTS) {
    const L = REGION_LAYOUT[p.id];
    if (!L) continue;
    const [x, y] = toXY(L.x, L.z);
    const w = L.w * SCALE, h = L.d * SCALE;
    const rx = x - w / 2, ry = y - h / 2;
    const domain = p.domain.split("\u00b7")[0].trim();

    // Short die label, sized to fit its region box.
    let label = p.dieLabel || p.name;
    const maxChars = Math.max(5, Math.floor(w / 2.9));
    if (label.length > maxChars) label = label.slice(0, Math.max(4, maxChars - 1)).trim() + "\u2026";
    const nameSize = Math.min(6.8, Math.max(4.0, (w / (label.length * 0.60))));
    let dom = domain.toUpperCase();
    const domMax = Math.max(5, Math.floor(w / 2.2));
    if (dom.length > domMax) dom = dom.slice(0, Math.max(4, domMax - 1)).trim() + "\u2026";
    const domSize = Math.min(4.4, Math.max(3.0, (w / (dom.length * 0.68))));

    out += `
      <g class="die-region">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2.5"
              fill="${p.color}1f" stroke="${p.color}" stroke-width="0.9"/>
        <rect x="${(rx + 1.6).toFixed(1)}" y="${(ry + 1.6).toFixed(1)}" width="${(w - 3.2).toFixed(1)}" height="${(h - 3.2).toFixed(1)}" rx="1.6"
              fill="none" stroke="${p.color}" stroke-width="0.3" opacity="0.45"/>
        <circle cx="${(rx + 2.6).toFixed(1)}" cy="${(ry + 2.6).toFixed(1)}" r="0.8" fill="${p.color}"/>
        <text class="die-name" style="font-size:${nameSize.toFixed(2)}px" x="${x.toFixed(1)}" y="${(y - 0.4).toFixed(1)}" text-anchor="middle">${label}</text>
        <text class="die-domain" style="font-size:${domSize.toFixed(2)}px" x="${x.toFixed(1)}" y="${(y + 5.0).toFixed(1)}" text-anchor="middle">${dom}</text>
      </g>`;
  }

  out += `<text class="die-caption" x="100" y="187" text-anchor="middle">Die 01 · 8 regions</text>`;
  svg.innerHTML = out;
}

function buildFallbackMap() {
  const svg = $("#fallbackSvg");
  const toMap = (x, z) => [60 + x * 10, 60 + z * 10]; // die 12x12 -> 120x120 box
  let inner = "";
  // traces
  const ids = Object.keys(REGION_LAYOUT);
  for (let i = 0; i < ids.length; i++) {
    const A = REGION_LAYOUT[ids[i]], B = REGION_LAYOUT[ids[(i + 1) % ids.length]];
    const [ax, ay] = toMap(A.x, A.z), [bx, by] = toMap(B.x, B.z);
    inner += `<path d="M ${ax} ${ay} L ${bx} ${ay} L ${bx} ${by}" class="map-trace"/>`;
  }
  for (const p of PROJECTS) {
    const L = REGION_LAYOUT[p.id];
    const [x, y] = toMap(L.x - L.w / 2, L.z - L.d / 2);
    const w = L.w * 10, h = L.d * 10;
    inner += `
      <g class="map-region" data-project="${p.id}" tabindex="0" role="button" aria-label="${p.name}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"
          fill="${p.color}22" stroke="${p.color}" stroke-width="1.6"/>
        <text x="${x + w / 2}" y="${y + h / 2 - 2}" text-anchor="middle" class="map-name">${p.name}</text>
        <text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" class="map-sub">${p.domain.split("·")[0].trim()}</text>
      </g>`;
  }
  svg.innerHTML = inner;
  svg.querySelectorAll(".map-region").forEach((g) => {
    const id = g.dataset.project;
    g.addEventListener("click", () => openProject(id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProject(id); } });
  });
}

function openMap() {
  state.map = true;
  $("#mapFallback").classList.add("open");
}
function closeMap() {
  state.map = false;
  $("#mapFallback").classList.remove("open");
}

// ------------------------------------------------------------
// Wiring
// ------------------------------------------------------------
function wireOverlay() {
  $("#obsBack").addEventListener("click", () => {
    if (state.project) closeProject(); else closeObservatory();
  });
  $("#conceptToggle").addEventListener("click", () => {
    if (state.concept) setConcept(null);
    else setConcept(state.concept || "networking");
  });
  $("#mapToggle").addEventListener("click", () => (state.map ? closeMap() : openMap()));
  $("#mapClose").addEventListener("click", closeMap);
  $("#obsClose").addEventListener("click", closeObservatory);
  $("#heroObsBtn").addEventListener("click", openObservatory);
  $("#navObsBtn").addEventListener("click", (e) => { e.preventDefault(); openObservatory(); });

  // concept buttons in the side panel
  const list = $("#conceptList");
  list.innerHTML = CONCEPTS.map((c) => `
    <button class="obs-concept-btn" data-concept="${c.id}">
      <span class="concept-name">${c.name}</span>
      <span class="concept-count">${c.projects.length} regions</span>
    </button>`).join("");
  list.querySelectorAll(".obs-concept-btn").forEach((b) =>
    b.addEventListener("click", () => setConcept(state.concept === b.dataset.concept ? null : b.dataset.concept))
  );

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (state.project) closeProject();
    else if (state.concept) setConcept(null);
    else if (state.map) closeMap();
    else if (state.overlay) closeObservatory();
    else closePalette();
  });
}

function wireNav() {
  const burger = $("#navBurger");
  const links = $("#navLinks");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a, button").forEach((el) =>
    el.addEventListener("click", () => links.classList.remove("open"))
  );

  $$(".nav-links a[href^='#']").forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    })
  );

  // scroll-spy
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          $$(".nav-links a").forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`)
          );
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  ["projects", "about", "opensource", "education", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  // scroll-to-top
  const top = $("#scrollTop");
  window.addEventListener("scroll", () => top.classList.toggle("show", window.scrollY > 700), { passive: true });
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

  // reveal on scroll
  const ro = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in-view"); ro.unobserve(en.target); }
    }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => ro.observe(el));
}

// ------------------------------------------------------------
// Command palette (Cmd/Ctrl+K)
// ------------------------------------------------------------
function paletteActions() {
  const acts = [
    { label: "Open the Systems Observatory", hint: "3D", run: () => openObservatory() },
    ...PROJECTS.map((p) => ({
      label: `Project: ${p.title}`, hint: p.domain.split("·")[0].trim(),
      run: () => { openObservatory(); openProject(p.id); }
    })),
    ...CONCEPTS.map((c) => ({
      label: `Concept: ${c.name}`, hint: `${c.projects.length} regions`,
      run: () => { openObservatory(); setConcept(c.id); }
    })),
    { label: "Go to Projects", hint: "Section", run: () => gotoSection("projects") },
    { label: "Go to About", hint: "Section", run: () => gotoSection("about") },
    { label: "Go to Open Source", hint: "Section", run: () => gotoSection("opensource") },
    { label: "Go to Contact", hint: "Section", run: () => gotoSection("contact") },
    { label: "Download resume", hint: "PDF", run: () => window.open(SITE.resume, "_blank") },
    { label: "Open GitHub", hint: "External", run: () => window.open(SITE.github, "_blank") },
    { label: "Send email", hint: SITE.email, run: () => { window.location.href = `mailto:${SITE.email}`; } }
  ];
  return acts;
}

function gotoSection(id) {
  closePalette();
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}

function openPalette() {
  const pal = $("#palette");
  pal.classList.add("open");
  pal.setAttribute("aria-hidden", "false");
  $("#paletteInput").value = "";
  renderPalette("");
  $("#paletteInput").focus();
}
function closePalette() {
  const pal = $("#palette");
  pal.classList.remove("open");
  pal.setAttribute("aria-hidden", "true");
}
let palResults = [];
function renderPalette(q) {
  const acts = paletteActions().filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));
  $("#paletteList").innerHTML = acts.map((a, i) => `
    <button class="pal-item" data-i="${i}">
      <span>${a.label}</span><em>${a.hint}</span>
    </button>`).join("") || `<p class="pal-empty">No matches</p>`;
  palResults = acts;
  $$(".pal-item").forEach((b) => b.addEventListener("click", () => {
    const a = palResults[Number(b.dataset.i)];
    closePalette();
    if (a) a.run();
  }));
}

function wirePalette() {
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      $("#palette").classList.contains("open") ? closePalette() : openPalette();
    }
  });
  $("#paletteInput").addEventListener("input", (e) => renderPalette(e.target.value));
  $("#paletteInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const first = $("#paletteList .pal-item");
      if (first) first.click();
    }
  });
  $("#paletteClose").addEventListener("click", closePalette);
  $("#palette").addEventListener("pointerdown", (e) => {
    if (e.target === $("#palette")) closePalette();
  });
  $("#paletteBtn").addEventListener("click", openPalette);
}

// ------------------------------------------------------------
// Static content population
// ------------------------------------------------------------
function populateStatic() {
  buildHeroDie();
  // hero
  $("#heroEyebrow").textContent = SITE.hero.eyebrow;
  $("#heroHeadline").textContent = SITE.hero.headline;
  $("#heroSupporting").textContent = SITE.hero.supporting;
  $("#heroSmallLine").textContent = SITE.hero.smallLine;
  $("#heroCtas").innerHTML = SITE.hero.primary.map((c, i) =>
    c.action
      ? `<button class="btn btn-primary" id="heroObsBtn">${c.label} →</button>`
      : `<a class="btn ${i === 2 ? "btn-ghost" : "btn-outline"}" href="${c.href}" ${c.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${c.label} ↗</a>`
  ).join("") +
    `<a class="btn btn-text" href="#contact">${SITE.hero.secondary.label} →</a>`;
  $("#heroStats").innerHTML = SITE.heroStats.map((s) =>
    `<div class="h-stat"><span class="h-stat-num">${s.num}</span><span class="h-stat-label">${s.label}</span></div>`
  ).join("");

  // projects grid
  $("#projectGrid").innerHTML = PROJECTS.map((p) => `
    <article class="project-card reveal" data-project="${p.id}" tabindex="0" role="button" aria-label="Open ${p.name}">
      <div class="pc-top"><span class="pc-dot" style="--c:${p.color}"></span><span class="pc-domain">${p.domain}</span></div>
      <h3>${p.title}</h3>
      <p>${p.short}</p>
      <div class="pc-bottom">
        <span class="pc-status">${p.status}</span>
        <span class="pc-enter">Enter →</span>
      </div>
    </article>`).join("");
  $$(".project-card").forEach((card) => {
    const open = () => { openObservatory(); openProject(card.dataset.project); };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });

  // about
  $("#aboutHeading").textContent = SITE.about.heading;
  $("#aboutBody").innerHTML = SITE.about.paragraphs.map((t) => `<p>${t}</p>`).join("");
  $("#interestList").innerHTML = SITE.interests.map((i) => `<li>${i}</li>`).join("");

  // timeline
  $("#timelineList").innerHTML = TIMELINE.map((t, i) => `
    <li class="tl-item reveal">
      <span class="tl-date">${t.date}</span>
      <div><h4>${t.title}</h4><p>${t.text}</p></div>
    </li>`).join("");

  // open source
  $("#ossList").innerHTML = OPEN_SOURCE.map((o) => `
    <li class="oss-item reveal">
      <div class="oss-head">
        <span class="oss-repo">${o.repo}</span>
        <span class="oss-merged">Merged ✓</span>
      </div>
      <h4>${o.title}</h4>
      <p>${o.text}</p>
      <a href="${o.href}" target="_blank" rel="noopener" class="oss-link">View PR ↗</a>
    </li>`).join("");

  // education
  $("#eduDegree").textContent = EDUCATION.degree;
  $("#eduOrg").textContent = EDUCATION.org;
  $("#eduGrad").textContent = EDUCATION.grad;
  $("#eduNote").textContent = EDUCATION.note;
  $("#achList").innerHTML = EDUCATION.achievements.map((a) => `
    <li class="reveal"><h4>${a.title}</h4><p>${a.text}</p></li>`).join("");

  // contact
  $("#contactActions").innerHTML = `
    <a class="btn btn-primary" href="${SITE.resume}" target="_blank" rel="noopener">Download Resume ↓</a>
    <a class="btn btn-outline" href="${SITE.github}" target="_blank" rel="noopener">GitHub ↗</a>
    <a class="btn btn-outline" href="mailto:${SITE.email}">Email ↗</a>
    <a class="btn btn-ghost" href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>`;

  $("#year").textContent = "2026";
}

// ------------------------------------------------------------
// Boot
// ------------------------------------------------------------
populateStatic();
initObservatory();
