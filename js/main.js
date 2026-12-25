// ============================================================
// Interactions: theme toggle, rail scroll-spy, content population,
// scroll reveals, nav behaviour
// ============================================================

(function () {
  "use strict";

  /* ---------------- THEME TOGGLE ---------------- */
  const body = document.body;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("mt-theme");
  if (savedTheme) body.setAttribute("data-theme", savedTheme);

  const heroPortrait = document.getElementById("heroPortrait");
  const applyPortrait = (theme) => {
    if (!heroPortrait) return;
    const next = heroPortrait.getAttribute("data-" + theme);
    if (next && heroPortrait.getAttribute("src") !== next) heroPortrait.setAttribute("src", next);
  };
  applyPortrait(body.getAttribute("data-theme") || "dark");

  themeToggle.addEventListener("click", () => {
    body.classList.add("theme-shift");
    const next = body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    body.setAttribute("data-theme", next);
    localStorage.setItem("mt-theme", next);
    applyPortrait(next);
    setTimeout(() => body.classList.remove("theme-shift"), 500);
  });

  /* ---------------- NAV: burger ---------------- */
  const navBurger = document.getElementById("navBurger");
  const navLinks = document.getElementById("navLinks");
  navBurger.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  /* ---------------- SCROLL TOP BUTTON ---------------- */
  const scrollTopBtn = document.getElementById("scrollTop");
  window.addEventListener("scroll", () => {
    scrollTopBtn.classList.toggle("show", window.scrollY > 700);
  });
  scrollTopBtn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  /* ---------------- HERO STATS ---------------- */
  const heroStats = document.getElementById("heroStats");
  STATS.forEach((s) => {
    const div = document.createElement("div");
    div.className = "h-stat";
    div.innerHTML = `<span class="h-stat-num">${s.num}</span><span class="h-stat-label">${s.label}</span>`;
    heroStats.appendChild(div);
  });

  /* ---------------- LAYER STRIP (identity stack summary) ---------------- */
  const layerStrip = document.getElementById("layerStrip");
  const layerIcons = { ai: "🧠", sde: "💻", systems: "🧩", cybersec: "🛡️", db: "🗄️", hw: "🔧", mlops: "♾️" };
  LAYERS.forEach((l) => {
    const card = document.createElement("div");
    card.className = "layer-card reveal";
    card.style.borderColor = "transparent";
    card.innerHTML = `
      <span class="l-icon">${layerIcons[l.key] || "•"}</span>
      <h4 style="color:${l.color}">${l.label}</h4>
      <p>${l.sub}</p>
    `;
    layerStrip.appendChild(card);
  });

  /* ---------------- RAIL (scroll-spy nav) ---------------- */
  const RAIL_SECTIONS = [
    { id: "hero", label: "INTRO" },
    { id: "about", label: "ABOUT" },
    { id: "trustgate", label: "TRUSTGATE" },
    { id: "projects", label: "PROJECTS" },
    { id: "skills", label: "SKILLS" },
    { id: "achievements", label: "ACHIEVEMENTS" },
    { id: "contact", label: "CONTACT" }
  ];
  const railList = document.getElementById("railList");
  RAIL_SECTIONS.forEach((s, i) => {
    const li = document.createElement("li");
    li.dataset.target = s.id;
    if (i === 0) li.classList.add("active");
    li.innerHTML = `<span class="rail-dot"></span><span class="rail-text">${s.label}</span>`;
    li.addEventListener("click", () => {
      document.getElementById(s.id).scrollIntoView({ behavior: "smooth" });
    });
    railList.appendChild(li);
  });
  const railItems = Array.from(railList.children);
  const railSectionEls = RAIL_SECTIONS.map((s) => document.getElementById(s.id));

  const railObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = railSectionEls.indexOf(entry.target);
          railItems.forEach((li) => li.classList.remove("active"));
          if (idx > -1) railItems[idx].classList.add("active");
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
  );
  railSectionEls.forEach((el) => el && railObserver.observe(el));

  /* ---------------- POPULATE CONTENT FROM data.js ---------------- */
  const projectGrid = document.getElementById("projectGrid");
  PROJECTS.forEach((p) => {
    const card = document.createElement("div");
    card.className = "project-card reveal" + (p.flagship ? " flagship" : "");
    const links = [`<a class="p-link" href="${p.link}" target="_blank" rel="noopener">${p.linkLabel || "GH"} ↗</a>`];
    if (p.demo) links.push(`<a class="p-link" href="${p.demo}" target="_blank" rel="noopener">${p.demoLabel || "Demo"} ↗</a>`);
    card.innerHTML = `
      <div class="p-tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      <h3>${p.title} ${p.flagship ? '<span class="flagship-badge">FLAGSHIP</span>' : ""}</h3>
      <p class="p-meta">${p.meta}</p>
      <p>${p.desc}</p>
      <div class="p-links">${links.join("")}</div>
    `;
    projectGrid.appendChild(card);
  });

  const chipDie = document.getElementById("chipDie");
  SKILLS.forEach((s) => {
    const block = document.createElement("div");
    block.className = "chip-block reveal";
    block.innerHTML = `
      <div class="chip-pins"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <h4>${s.title}</h4>
      <div class="chip-tags">${s.tags.map((t) => `<span>${t}</span>`).join("")}</div>
    `;
    chipDie.appendChild(block);
  });

  const achList = document.getElementById("achList");
  ACHIEVEMENTS.forEach((a) => {
    const li = document.createElement("li");
    li.className = "reveal";
    li.innerHTML = `<span class="ach-num">${a.num}</span><div><h4>${a.title}</h4><p>${a.text}</p></div>`;
    achList.appendChild(li);
  });

  const porList = document.getElementById("porList");
  POR.forEach((a) => {
    const li = document.createElement("li");
    li.className = "reveal";
    li.innerHTML = `<span class="t-date">${a.date}</span><p>${a.text}</p>`;
    porList.appendChild(li);
  });

  const contactLinks = document.getElementById("contactLinks");
  contactLinks.innerHTML = `
    <a href="mailto:${CONTACT.email}" class="btn btn-primary">✉ Email ↗</a>
    <a href="${CONTACT.linkedin}" target="_blank" rel="noopener" class="btn btn-outline">LinkedIn ↗</a>
    <a href="${CONTACT.github}" target="_blank" rel="noopener" class="btn btn-outline">GitHub ↗</a>
  `;

  /* ---------------- REVEAL ON SCROLL ---------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

})();
