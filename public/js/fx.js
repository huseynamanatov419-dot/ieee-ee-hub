// Energy Electronics Hub — visual effects (shared with the AI & Mechatronics hub)
// Classic script (shares global scope). Four layers, all switched off for people who ask their system for reduced motion:
//  1. a live circuit board in the header of every section page (traces with light pulses running along them)
//  2. count-up numbers on every KPI card
//  3. 3D tilt and a cursor glow on cards
//  4. page entrance: the blocks of a section arrive one after another

const FX_CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FX_VIEWS = ["team-view", "proj-view", "ci-view", "task-view", "mentor-view", "pr-view", "hr-view", "ops-view", "drive-view", "rec-view", "insight-view", "cal-view", "guide-view"];
const FX_THEME = { "team-view": "robot", "proj-view": "board", "ci-view": "board", "task-view": "net", "mentor-view": "net", "pr-view": "wave", "hr-view": "net", "ops-view": "board", "drive-view": "board", "rec-view": "net", "insight-view": "wave", "cal-view": "wave", "guide-view": "robot" };

/* 1. circuit header: generated once per view, seeded so each page gets its own layout */
function fxCircuit(seed, kind) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const W = 1200, H = 120, paths = [], pads = [];
  for (let i = 0; i < 9; i++) {
    let x = Math.round(r() * W), y = Math.round(10 + r() * (H - 20)), d = `M${x} ${y}`;
    for (let k = 0; k < 4; k++) {
      const dx = Math.round((r() * 2 - 1) * 220), dy = Math.round((r() * 2 - 1) * 40);
      x = Math.max(0, Math.min(W, x + dx)); d += ` H${x}`;
      y = Math.max(8, Math.min(H - 8, y + dy)); d += ` L${x + Math.sign(dx || 1) * Math.abs(dy)} ${y}`; x += Math.sign(dx || 1) * Math.abs(dy);
    }
    paths.push(d); pads.push([x, y]);
  }
  const extra = kind === "wave" ? `<path class="fx-wave" d="M0 ${H / 2} ${Array.from({ length: 24 }, (_, i) => `Q${i * 50 + 25} ${H / 2 + (i % 2 ? -26 : 26)} ${i * 50 + 50} ${H / 2}`).join(" ")}"/>`
    : kind === "net" ? pads.map(([x, y], i) => pads.slice(i + 1, i + 3).map(([a, b]) => `<line class="fx-link" x1="${x}" y1="${y}" x2="${a}" y2="${b}"/>`).join("")).join("")
    : kind === "robot" ? `<g class="fx-chip"><rect x="${W - 210}" y="34" width="72" height="52" rx="8"/>${[0, 1, 2, 3].map(i => `<line x1="${W - 222}" y1="${44 + i * 11}" x2="${W - 210}" y2="${44 + i * 11}"/><line x1="${W - 138}" y1="${44 + i * 11}" x2="${W - 126}" y2="${44 + i * 11}"/>`).join("")}</g>` : "";
  return `<svg class="fx-circ" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${extra}
    ${paths.map((d, i) => `<path class="fx-tr" d="${d}"/><path class="fx-pulse" style="animation-delay:${(-r() * 18).toFixed(2)}s;animation-duration:${(12 + r() * 12).toFixed(2)}s" d="${d}"/>`).join("")}
    ${pads.map(([x, y]) => `<circle class="fx-pad" cx="${x}" cy="${y}" r="3.2"/>`).join("")}</svg>`;
}
function fxHeaders() {
  FX_VIEWS.forEach((id, i) => {
    const h = document.querySelector(`#${id} .sheet-h`); if (!h || h.querySelector(".fx-circ")) return;
    h.classList.add("fx-head"); h.insertAdjacentHTML("afterbegin", fxCircuit(1234 + i * 977, FX_THEME[id]));
  });
}

/* 2. count-up numbers */
const fxDone = new WeakSet();
function fxCount(el) {
  if (fxDone.has(el)) return; const raw = el.textContent.trim(), m = raw.match(/^(\D*)(\d[\d\s.,]*)(.*)$/); if (!m) return;
  const num = parseFloat(m[2].replace(/[\s,]/g, "")); if (!isFinite(num) || num === 0) { fxDone.add(el); return; }
  fxDone.add(el); const dec = (m[2].split(".")[1] || "").length, t0 = performance.now(), dur = 900;
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = m[1] + (num * e).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, m[2].includes(",") ? "," : m[2].includes(" ") ? " " : "") + m[3];
    if (k < 1) requestAnimationFrame(step); else el.textContent = raw; };
  requestAnimationFrame(step);
}
const fxIO = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fxCount(e.target); fxIO.unobserve(e.target); } }), { threshold: .4 }) : null;
function fxScanNumbers(root = document) { root.querySelectorAll(".at-kpi .v, .kpi .v, .kpis b, .mn-kpis b").forEach(el => { if (!fxDone.has(el)) fxIO?.observe(el); }); }

/* 3. tilt + glow */
const FX_TILT = ".at-kpi, .kpi, .card, .pj, .node2, .gstep, .at-card, .pcard, .rcard, .dtile, .guide-card, .gd-card, .dps-c";
document.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  const c = e.target.closest(FX_TILT); document.querySelectorAll(".fx-tilt").forEach(x => x !== c && fxReset(x)); if (!c) return;
  const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  const big = r.width > 520 || r.height > 420, a = big ? 1.5 : 5;
  c.classList.add("fx-tilt"); c.style.setProperty("--mx", (px * 100).toFixed(1) + "%"); c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
  c.style.transform = `perspective(900px) rotateX(${((.5 - py) * a).toFixed(2)}deg) rotateY(${((px - .5) * a).toFixed(2)}deg) translateY(-2px)`;
}, { passive: true });
function fxReset(c) { c.classList.remove("fx-tilt"); c.style.transform = ""; }
document.addEventListener("pointerleave", () => document.querySelectorAll(".fx-tilt").forEach(fxReset), true);

/* 4. page entrance */
function fxEnter(view) {
  const blocks = [...view.querySelectorAll(".sheet > *:not(.sheet-h) .pv-sec, .sheet > *:not(.sheet-h) > section, .sheet-b > *")].slice(0, 14);
  blocks.forEach((b, i) => { b.classList.remove("fx-in"); void b.offsetWidth; b.style.setProperty("--d", (i * 55) + "ms"); b.classList.add("fx-in"); });
  fxScanNumbers(view);
}

if (!FX_CALM) {
  document.documentElement.classList.add("fx-on");
  const ready = () => {
    fxHeaders(); fxScanNumbers();
    const mo = new MutationObserver(ms => ms.forEach(m => {
      if (m.type === "attributes" && !m.target.hidden) fxEnter(m.target);
      if (m.type === "childList") fxScanNumbers(m.target);
    }));
    FX_VIEWS.forEach(id => { const v = document.getElementById(id); if (v) { mo.observe(v, { attributes: true, attributeFilter: ["hidden"] }); mo.observe(v, { childList: true, subtree: true }); } });
    const home = document.querySelector("main"); if (home) mo.observe(home, { childList: true, subtree: true });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ready) : ready();
}
