// ============================================================
// THE SYSTEMS OBSERVATORY — 3D chip scene
// A procedural semiconductor die whose regions are the projects.
// Vanilla Three.js (vendored, r170) + UnrealBloom post-processing.
// ============================================================

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const DIE = { w: 12, h: 12, t: 0.55 };
const SUB = { w: 15.6, h: 15.6, t: 0.4 };

// Region floor-plan on the die (x, z, width, depth)
export const REGION_LAYOUT = {
  trustgate: { x: 0, z: -1.4, w: 3.7, d: 3.3 },
  quic: { x: -3.8, z: -3.6, w: 2.7, d: 2.5 },
  veritas: { x: 3.8, z: -3.6, w: 2.7, d: 2.5 },
  hnsw: { x: -3.9, z: 0.5, w: 2.5, d: 2.5 },
  hybriddb: { x: 3.9, z: 0.5, w: 2.5, d: 2.5 },
  hedgelist: { x: -3.4, z: 3.9, w: 2.6, d: 2.3 },
  orderbook: { x: 3.4, z: 3.9, w: 2.6, d: 2.3 },
  oss: { x: 0, z: 3.2, w: 3.5, d: 2.6 }
};

const CAMERA_PRESETS = {
  hero: { pos: new THREE.Vector3(10.5, 8.2, 13.8), tgt: new THREE.Vector3(0, 0.2, 0) },
  observatory: { pos: new THREE.Vector3(0, 17.5, 12.8), tgt: new THREE.Vector3(0, 0, 0.4) },
  boot: { pos: new THREE.Vector3(-16, 22, 20), tgt: new THREE.Vector3(0, 0, 0) }
};

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Procedural die-top texture: dark silicon, faint grid, micro traces,
// silkscreen annotations and a pin-1 marker.
function makeDieTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#0b0f16";
  g.fillRect(0, 0, 1024, 1024);

  // fine grid
  g.strokeStyle = "rgba(120,150,190,0.055)";
  g.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke();
  }
  // micro circuit traces (deterministic pseudo-random)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.strokeStyle = "rgba(96,140,185,0.10)";
  for (let i = 0; i < 90; i++) {
    g.lineWidth = rnd() > 0.7 ? 2 : 1;
    let x = rnd() * 1024, y = rnd() * 1024;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      if (rnd() > 0.5) x += (rnd() - 0.5) * 260; else y += (rnd() - 0.5) * 260;
      g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = "rgba(140,180,220,0.16)";
    g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill();
  }
  // silkscreen annotations
  g.fillStyle = "rgba(190,210,235,0.34)";
  g.font = "600 22px ui-monospace, Menlo, monospace";
  g.fillText("MT-01", 40, 60);
  g.fillText("SYSTEMS OBSERVATORY", 40, 92);
  g.font = "16px ui-monospace, Menlo, monospace";
  g.fillStyle = "rgba(190,210,235,0.22)";
  g.fillText("REV C · DIE 01 · 12×12", 40, 118);
  // pin-1 marker
  g.fillStyle = "rgba(200,170,90,0.55)";
  g.beginPath(); g.arc(58, 966, 9, 0, Math.PI * 2); g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(60,190,180,0.55)");
  grad.addColorStop(0.45, "rgba(80,110,200,0.22)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export class Observatory {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} opts { projects, concepts, reducedMotion, onRegionHover, onRegionSelect, onFail }
   */
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts;
    this.projects = opts.projects;
    this.concepts = opts.concepts;
    this.reduced = !!opts.reducedMotion;
    this.mode = "boot";
    this.hovered = null;
    this.selected = null;
    this.activeConcept = null;
    this.rotY = -0.55;
    this.rotX = 0.0;
    this.targetRotY = -0.55;
    this.targetRotX = 0.0;
    this.autoRotate = !this.reduced;
    this.dragging = false;
    this.dragMoved = 0;
    this.running = false;
    this.visible = true;
    this.pulses = [];
    this.time = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: true, powerPreference: "high-performance"
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    this.camera.position.copy(CAMERA_PRESETS.boot.pos);
    this.camera.lookAt(CAMERA_PRESETS.boot.tgt);
    this.camTgt = CAMERA_PRESETS.boot.tgt.clone();
    this.tween = null;

    this._buildLights();
    this._buildChip();
    this._buildTraces();
    this._buildConceptLinks();
    this._buildLabels();
    this._buildComposer();
    this._bindPointer();
    this.resize();
    this._bindContextLoss();
  }

  _bindContextLoss() {
    // The GPU context can be dropped by the OS, a driver reset, or a browser
    // reclaiming memory. Recover if we can; otherwise tell the app to fall back.
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.contextLost = true;
    }, false);
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.contextLost = false;
      this.frameErrors = 0;
      this.resize();
    }, false);
  }

  /** True when the renderer is usable for on-screen rendering. */
  get healthy() {
    return !this.contextLost && (this.frameErrors || 0) <= 5;
  }

  /**
   * Renders one frame and reads back a small patch of the framebuffer.
   * Returns true only if something non-transparent was actually drawn.
   * This catches drivers that accept a WebGL context but composite nothing.
   */
  hasDrawnPixels() {
    if (this.contextLost) return false;
    const gl = this.renderer.getContext();
    if (!gl) return false;
    // isContextLost is a METHOD, not a flag. Testing the function reference
    // itself is always truthy and would wrongly report every healthy context
    // as lost — which silently disabled the 3D scene on every device.
    const lost = typeof gl.isContextLost === "function" ? gl.isContextLost() : false;
    if (lost) return false;

    // Force a fresh frame so the drawing buffer is valid. readPixels below
    // runs in this same task, before the browser composites and clears it.
    this.visible = true;
    this._frame();

    const w = this.renderer.domElement.width;
    const h = this.renderer.domElement.height;
    if (!w || !h) return false;

    // Sample a 5x5 grid across the centre band where the die sits.
    const px = new Uint8Array(4);
    const cols = 5, rows = 5;
    let lit = 0;
    for (let iy = 0; iy < rows; iy++) {
      for (let ix = 0; ix < cols; ix++) {
        const x = Math.floor(w * (0.3 + 0.4 * (ix / (cols - 1))));
        const y = Math.floor(h * (0.3 + 0.4 * (iy / (rows - 1))));
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[3] > 4 && (px[0] + px[1] + px[2]) > 6) lit++;
      }
    }
    // At least a couple of samples must contain actual colour.
    return lit >= 2;
  }

  // ---------------- scene construction ----------------
  _buildLights() {
    this.scene.add(new THREE.AmbientLight(0x8fa3c8, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(8, 14, 6);
    this.scene.add(key);
    const rim = new THREE.PointLight(0x2fd6c0, 30, 60);
    rim.position.set(-12, 5, -8);
    this.scene.add(rim);
    const fill = new THREE.PointLight(0x7c6bc4, 22, 60);
    fill.position.set(10, 4, -10);
    this.scene.add(fill);
  }

  _buildChip() {
    this.chip = new THREE.Group();
    this.scene.add(this.chip);

    // substrate (PCB)
    const subGeo = new THREE.ExtrudeGeometry(roundedRectShape(SUB.w, SUB.h, 1.1), {
      depth: SUB.t, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2
    });
    subGeo.rotateX(-Math.PI / 2);
    const subMat = new THREE.MeshStandardMaterial({ color: 0x0a0d13, metalness: 0.45, roughness: 0.5 });
    const sub = new THREE.Mesh(subGeo, subMat);
    sub.position.y = -0.62;
    this.chip.add(sub);

    // gold pins around the substrate
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xc8a24a, metalness: 0.9, roughness: 0.32, emissive: 0x5a4416, emissiveIntensity: 0.35
    });
    const pinGeo = new THREE.BoxGeometry(0.34, 0.16, 0.9);
    const perSide = 13, half = SUB.w / 2 + 0.28;
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < perSide; i++) {
        const pin = new THREE.Mesh(pinGeo, pinMat);
        const t = -SUB.w / 2 + 0.7 + (i * (SUB.w - 1.4)) / (perSide - 1);
        if (side === 0) pin.position.set(t, -0.62, -half);
        if (side === 1) pin.position.set(t, -0.62, half);
        if (side === 2) { pin.position.set(-half, -0.62, t); pin.rotation.y = Math.PI / 2; }
        if (side === 3) { pin.position.set(half, -0.62, t); pin.rotation.y = Math.PI / 2; }
        this.chip.add(pin);
      }
    }

    // die body
    const dieGeo = new THREE.ExtrudeGeometry(roundedRectShape(DIE.w, DIE.h, 0.8), {
      depth: DIE.t, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2
    });
    dieGeo.rotateX(-Math.PI / 2);
    const dieMat = new THREE.MeshStandardMaterial({ color: 0x0e1420, metalness: 0.75, roughness: 0.32 });
    const die = new THREE.Mesh(dieGeo, dieMat);
    die.position.y = -0.28;
    this.chip.add(die);

    // die top face with procedural texture
    const topGeo = new THREE.ShapeGeometry(roundedRectShape(DIE.w - 0.12, DIE.h - 0.12, 0.72));
    topGeo.rotateX(-Math.PI / 2);
    const topMat = new THREE.MeshStandardMaterial({
      map: makeDieTexture(), metalness: 0.55, roughness: 0.42,
      emissive: 0x0a1424, emissiveIntensity: 0.35
    });
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = 0.325;
    this.chip.add(top);

    // gold rim around the die top edge
    const rimPts = roundedRectShape(DIE.w - 0.02, DIE.h - 0.02, 0.8).getPoints(48);
    const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPts);
    const rimLine = new THREE.LineLoop(rimGeo, new THREE.LineBasicMaterial({
      color: 0x8a6f3a, transparent: true, opacity: 0.5
    }));
    rimLine.rotation.x = -Math.PI / 2;
    rimLine.position.y = 0.33;
    this.chip.add(rimLine);

    // soft ground glow
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshBasicMaterial({
        map: makeGlowTexture(), transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = -0.72;
    this.scene.add(glow);

    // region plates
    this.regions = {};
    this.plateMeshes = [];
    for (const p of this.projects) {
      const L = REGION_LAYOUT[p.id];
      if (!L) continue;
      const grp = new THREE.Group();
      grp.position.set(L.x, 0.34, L.z);

      const plateMat = new THREE.MeshStandardMaterial({
        color: 0x101823, metalness: 0.55, roughness: 0.35,
        emissive: new THREE.Color(p.color), emissiveIntensity: 0.28,
        transparent: true, opacity: 1
      });
      const plateGeo = new THREE.ShapeGeometry(roundedRectShape(L.w, L.d, 0.42));
      plateGeo.rotateX(-Math.PI / 2);
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.userData.regionId = p.id;
      grp.add(plate);

      const borderPts = roundedRectShape(L.w - 0.06, L.d - 0.06, 0.4).getPoints(40);
      const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);
      const border = new THREE.LineLoop(borderGeo, new THREE.LineBasicMaterial({
        color: new THREE.Color(p.color), transparent: true, opacity: 0.75
      }));
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.012;
      grp.add(border);

      // centre marker
      const dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.09, 24),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color), transparent: true, opacity: 0.9 })
      );
      dot.rotation.x = -Math.PI / 2;
      dot.position.y = 0.012;
      grp.add(dot);

      // label anchor
      const anchor = new THREE.Object3D();
      anchor.position.set(0, 0.9, 0);
      grp.add(anchor);

      this.chip.add(grp);
      this.regions[p.id] = { group: grp, plate, plateMat, border, dot, anchor, layout: L, project: p };
      this.plateMeshes.push(plate);
    }
  }

  // faint static traces: ring through all regions + spokes to centre
  _buildTraces() {
    const pts = [];
    const y = 0.335;
    const ids = Object.keys(this.regions);
    const at = (id) => {
      const L = this.regions[id].layout;
      return new THREE.Vector3(L.x, y, L.z);
    };
    // ring
    for (let i = 0; i < ids.length; i++) {
      const a = at(ids[i]), b = at(ids[(i + 1) % ids.length]);
      const mid = new THREE.Vector3(b.x, y, a.z);
      pts.push(a, mid, mid, b);
    }
    // spokes to centre
    for (const id of ids) {
      const a = at(id);
      pts.push(a, new THREE.Vector3(0, y, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const traces = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0x2a4258, transparent: true, opacity: 0.5
    }));
    this.chip.add(traces);
    this.traces = traces;

    // ambient signal paths (used when no concept is active)
    this.ringCurves = [];
    for (let i = 0; i < ids.length; i++) {
      const a = at(ids[i]), b = at(ids[(i + 1) % ids.length]);
      const mid = new THREE.Vector3(b.x, y, a.z);
      this.ringCurves.push(new THREE.CatmullRomCurve3([a, mid, b]));
    }
  }

  // bright per-concept connection lines (hidden until a concept is active)
  _buildConceptLinks() {
    this.conceptGroups = {};
    for (const c of this.concepts) {
      const grp = new THREE.Group();
      grp.visible = false;
      const mat = new THREE.LineBasicMaterial({
        color: 0x86e7ff, transparent: true, opacity: 0.0
      });
      const paths = [];
      const ids = c.projects.filter((id) => this.regions[id]);
      for (let i = 0; i < ids.length - 1; i++) {
        const A = this.regions[ids[i]].layout;
        const B = this.regions[ids[i + 1]].layout;
        const a = new THREE.Vector3(A.x, 0.36, A.z);
        const b = new THREE.Vector3(B.x, 0.36, B.z);
        const mid = new THREE.Vector3(B.x, 0.36, A.z);
        const geo = new THREE.BufferGeometry().setFromPoints([a, mid, b]);
        grp.add(new THREE.Line(geo, mat));
        paths.push(new THREE.CatmullRomCurve3([a, mid, b]));
      }
      grp.userData.mat = mat;
      grp.userData.paths = paths;
      this.chip.add(grp);
      this.conceptGroups[c.id] = grp;
    }

    // travelling signal pulses
    if (!this.reduced) {
      const geo = new THREE.SphereGeometry(0.085, 12, 12);
      for (let i = 0; i < 10; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 ? 0x86e7ff : 0x2fd6c0, transparent: true, opacity: 0.95
        });
        const m = new THREE.Mesh(geo, mat);
        m.visible = false;
        this.chip.add(m);
        this.pulses.push({ mesh: m, path: null, t: Math.random(), speed: 0.25 + Math.random() * 0.2 });
      }
    }
  }

  _buildLabels() {
    this.labelsRoot = document.createElement("div");
    this.labelsRoot.className = "obs-labels";
    this.labelsRoot.style.opacity = "0";
    this.labelsRoot.style.pointerEvents = "none";
    this.labelEls = {};
    for (const p of this.projects) {
      const el = document.createElement("button");
      el.className = "obs-label";
      el.type = "button";
      el.dataset.region = p.id;
      el.innerHTML = `<span class="obs-label-dot" style="--c:${p.color}"></span><span class="obs-label-name">${p.name}</span><span class="obs-label-desc">${p.short}</span>`;
      el.addEventListener("pointerenter", () => this._hover(p.id));
      el.addEventListener("pointerleave", () => this._hover(null));
      el.addEventListener("focus", () => this._hover(p.id));
      el.addEventListener("blur", () => this._hover(null));
      el.addEventListener("click", (e) => { e.stopPropagation(); this._select(p.id); });
      this.labelsRoot.appendChild(el);
      this.labelEls[p.id] = el;
    }
    this.opts.labelsContainer.appendChild(this.labelsRoot);
  }

  _buildComposer() {
    // Post-processing is an enhancement, never a requirement. Bloom needs a
    // floating-point render target (EXT_color_buffer_float); MSAA in a render
    // target is unreliable too. On integrated GPUs, software renderers, mobile
    // Safari and sandboxed iframes these are often missing — and rendering into
    // an incomplete framebuffer draws *nothing at all*. So we feature-detect and
    // fall back to direct rendering instead of a silently blank canvas.
    this.useComposer = false;
    this.composer = null;
    this.bloom = null;

    if (!this.renderer.capabilities.isWebGL2) return;
    if (!this.renderer.extensions.has("EXT_color_buffer_float")) return;

    try {
      const rt = new THREE.WebGLRenderTarget(1, 1, {
        type: THREE.HalfFloatType,
        samples: 0,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false
      });
      const composer = new EffectComposer(this.renderer, rt);
      composer.addPass(new RenderPass(this.scene, this.camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.45, 0.62);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
      this.composer = composer;
      this.bloom = bloom;
      this.useComposer = true;
    } catch (err) {
      console.warn("Bloom disabled, rendering directly.", err);
      this.composer = null;
      this.bloom = null;
      this.useComposer = false;
    }
  }

  // ---------------- pointer interaction ----------------
  _bindPointer() {
    const el = this.canvas;
    this.ray = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    el.addEventListener("pointerdown", (e) => {
      this.dragging = true;
      this.dragMoved = 0;
      this.lastX = e.clientX; this.lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (this.dragging) {
        const dx = e.clientX - this.lastX, dy = e.clientY - this.lastY;
        this.dragMoved += Math.abs(dx) + Math.abs(dy);
        this.targetRotY += dx * 0.006;
        this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + dy * 0.003, -0.15, 0.5);
        this.lastX = e.clientX; this.lastY = e.clientY;
      }
      this._raycast();
    });
    el.addEventListener("pointerup", (e) => {
      this.dragging = false;
      if (this.dragMoved < 7 && this.hovered) {
        const id = this.hovered;
        this._select(id);
      }
    });
    el.addEventListener("pointerleave", () => { this._hover(null); });
  }

  _raycast() {
    if (this.mode !== "observatory" && this.mode !== "project") return;
    this.ray.setFromCamera(this.pointer, this.camera);
    const hits = this.ray.intersectObjects(this.plateMeshes, false);
    const id = hits.length ? hits[0].object.userData.regionId : null;
    this._hover(id);
  }

  _hover(id) {
    if (this.hovered === id) return;
    this.hovered = id;
    this.canvas.style.cursor = id ? "pointer" : "grab";
    if (this.opts.onRegionHover) this.opts.onRegionHover(id);
  }

  _select(id) {
    if (this.opts.onRegionSelect) this.opts.onRegionSelect(id);
  }

  // ---------------- public API ----------------
  _heroOffset() {
    return window.innerWidth > 900 ? 2.4 : 0;
  }

  setMode(mode) {
    this.mode = mode;
    const preset = CAMERA_PRESETS[mode === "boot" ? "boot" : mode] || CAMERA_PRESETS.hero;
    if (mode === "project") return; // focusProject drives the camera
    this.chip.position.x = mode === "hero" ? this._heroOffset() : 0;
    this._flyTo(preset.pos, preset.tgt, mode === "boot" ? 0.01 : 1.6);
    this.labelsRoot.style.opacity = mode === "observatory" || mode === "project" ? "1" : "0";
    this.labelsRoot.style.pointerEvents = mode === "observatory" || mode === "project" ? "auto" : "none";
    this.autoRotate = !this.reduced && mode === "hero";
  }

  intro() {
    this.mode = "hero";
    this.camera.position.copy(CAMERA_PRESETS.boot.pos);
    this.camTgt.copy(CAMERA_PRESETS.boot.tgt);
    this.chip.position.x = this._heroOffset();
    this._flyTo(CAMERA_PRESETS.hero.pos, CAMERA_PRESETS.hero.tgt, this.reduced ? 0.01 : 2.4);
    this.labelsRoot.style.opacity = "0";
    this.autoRotate = !this.reduced;
  }

  focusProject(id) {
    const r = this.regions[id];
    if (!r) return;
    this.selected = id;
    this.mode = "project";
    const L = r.layout;
    const pos = new THREE.Vector3(L.x * 1.5, 8.6, L.z + 9.2);
    const tgt = new THREE.Vector3(L.x, 0.4, L.z);
    this._flyTo(pos, tgt, this.reduced ? 0.01 : 1.4);
    this.labelsRoot.style.opacity = "1";
    this.labelsRoot.style.pointerEvents = "auto";
    this.autoRotate = false;
    for (const [rid, reg] of Object.entries(this.regions)) {
      const active = rid === id;
      reg.plateMat.emissiveIntensity = active ? 1.5 : 0.06;
      reg.plateMat.opacity = active ? 1 : 0.28;
      reg.border.material.opacity = active ? 1 : 0.15;
      reg.dot.material.opacity = active ? 1 : 0.15;
    }
    for (const [rid, el] of Object.entries(this.labelEls)) {
      el.classList.toggle("selected", rid === id);
    }
    // entering a project hides concept tracing without touching region dimming
    this.activeConcept = null;
    for (const grp of Object.values(this.conceptGroups)) {
      grp.visible = false;
      grp.userData.mat.opacity = 0;
    }
  }

  clearFocus() {
    this.selected = null;
    this.mode = "observatory";
    for (const reg of Object.values(this.regions)) {
      reg.plateMat.emissiveIntensity = 0.28;
      reg.plateMat.opacity = 1;
      reg.border.material.opacity = 0.75;
      reg.dot.material.opacity = 0.9;
    }
    for (const el of Object.values(this.labelEls)) el.classList.remove("selected");
    this.chip.position.x = 0;
    this._flyTo(CAMERA_PRESETS.observatory.pos, CAMERA_PRESETS.observatory.tgt, this.reduced ? 0.01 : 1.4);
  }

  _showConcept(id) {
    this.activeConcept = id;
    for (const [cid, grp] of Object.entries(this.conceptGroups)) {
      const on = cid === id;
      grp.visible = on;
      grp.userData.mat.opacity = on ? 0.85 : 0;
    }
    const members = id ? this.concepts.find((c) => c.id === id).projects : null;
    for (const [rid, reg] of Object.entries(this.regions)) {
      const active = !members || members.includes(rid);
      reg.plateMat.opacity = active ? 1 : 0.22;
      reg.plateMat.emissiveIntensity = active ? (members ? 0.85 : 0.28) : 0.05;
      reg.border.material.opacity = active ? 0.9 : 0.12;
      reg.dot.material.opacity = active ? 1 : 0.12;
    }
    // pulses ride the active concept's paths, or the ambient ring when idle
    const paths = id
      ? this.conceptGroups[id].userData.paths
      : this.ringCurves;
    if (paths && paths.length) {
      this.pulses.forEach((p, i) => {
        p.path = paths[i % paths.length];
        p.mesh.visible = true;
      });
    } else {
      this.pulses.forEach((p) => { p.mesh.visible = false; p.path = null; });
    }
  }

  setConcept(id) {
    this._showConcept(id);
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    const aspect = w / h;
    // widen the view on portrait screens so the whole die fits
    this.camera.fov = aspect < 0.75 ? 62 : aspect < 1.1 ? 50 : 42;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._loop();
  }

  stop() {
    this.running = false;
  }

  _flyTo(pos, tgt, dur) {
    this.tween = {
      fromPos: this.camera.position.clone(),
      toPos: pos.clone(),
      fromTgt: this.camTgt.clone(),
      toTgt: tgt.clone(),
      t: 0,
      dur: Math.max(dur, 0.01)
    };
  }

  _loop() {
    if (!this.running) return;
    requestAnimationFrame(() => this._loop());
    if (!this.visible) return;
    try {
      this._frame();
    } catch (err) {
      // One bad frame must not kill the whole scene permanently.
      this.frameErrors = (this.frameErrors || 0) + 1;
      if (this.frameErrors === 1) console.warn("Frame error:", err);
      if (this.frameErrors > 5) {
        this.running = false;
        if (this.opts.onFail) this.opts.onFail(err);
      }
    }
  }

  _frame() {
    const dt = Math.min(0.05, this.clock ? (performance.now() - this.clock) / 1000 : 0.016);
    this.clock = performance.now();
    this.time += dt;

    // camera tween
    if (this.tween) {
      this.tween.t += dt / this.tween.dur;
      const k = easeInOutCubic(Math.min(1, this.tween.t));
      this.camera.position.lerpVectors(this.tween.fromPos, this.tween.toPos, k);
      this.camTgt.lerpVectors(this.tween.fromTgt, this.tween.toTgt, k);
      if (this.tween.t >= 1) this.tween = null;
    }
    this.camera.lookAt(this.camTgt);

    // idle rotation
    if (this.autoRotate && !this.dragging) this.targetRotY += dt * 0.07;
    // gentle idle float
    const floatY = this.reduced ? 0 : Math.sin(this.time * 0.5) * 0.12;

    // damped rotation
    this.rotY += (this.targetRotY - this.rotY) * 0.08;
    this.rotX += (this.targetRotX - this.rotX) * 0.08;
    this.chip.rotation.y = this.rotY;
    this.chip.rotation.x = this.rotX * 0.5;
    this.chip.position.y = floatY;

    // hover glow easing
    for (const [rid, reg] of Object.entries(this.regions)) {
      const isHover = this.hovered === rid;
      const isSel = this.selected === rid;
      const base = isSel ? 1.5 : this.activeConcept ? reg.plateMat.emissiveIntensity : 0.28;
      const target = isHover ? Math.max(base + 0.9, 1.1) : base;
      reg.plateMat.emissiveIntensity += (target - reg.plateMat.emissiveIntensity) * 0.15;
    }

    // pulses along concept paths
    for (const p of this.pulses) {
      if (!p.path) continue;
      p.t = (p.t + dt * p.speed) % 1;
      const pos = p.path.getPointAt(p.t);
      p.mesh.position.copy(pos);
    }

    // labels
    this._updateLabels();

    // Render. If post-processing ever throws (driver/context specific),
    // drop to direct rendering rather than leaving a frozen blank canvas.
    if (this.useComposer && this.composer) {
      try {
        this.composer.render();
      } catch (err) {
        console.warn("Composer render failed, switching to direct rendering.", err);
        this.useComposer = false;
        this.composer = null;
        this.renderer.render(this.scene, this.camera);
      }
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  _updateLabels() {
    const w = window.innerWidth, h = window.innerHeight;
    const v = new THREE.Vector3();
    for (const [rid, el] of Object.entries(this.labelEls)) {
      const reg = this.regions[rid];
      if (!reg) continue;
      reg.anchor.getWorldPosition(v);
      v.project(this.camera);
      const behind = v.z > 1;
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      el.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      el.classList.toggle("hidden", behind);
    }
  }
}
