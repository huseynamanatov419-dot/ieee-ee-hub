// Energy Electronics Hub — section heroes, the hiding rail and scroll reveals (v3)
// Classic script, loaded after app.js, mentors.js and fx.js.
//  · every section page opens under a deep-blue hero: drifting light, a moving grid, the circuit pulses from fx.js,
//    an animated illustration of its own and live numbers; it folds into a slim bar once the page scrolls
//  · on a computer the rail hides at the left edge and slides in when the mouse comes to it
//  · blocks further down a page rise into view as they are scrolled to

/* ---------- 1. heroes ---------- */
const SX_ART = {
  team: `<path class="ln" d="M210 32 C210 74 90 66 90 112"/><path class="ln" d="M210 32 C210 80 170 80 170 120"/><path class="ln" d="M210 32 C210 80 250 80 250 120"/><path class="ln" d="M210 32 C210 74 330 66 330 112"/>
    <path class="run" d="M210 32 C210 74 90 66 90 112"/><path class="run r2" d="M210 32 C210 74 330 66 330 112"/><path class="run" style="animation-delay:-1.2s" d="M210 32 C210 80 250 80 250 120"/>
    <circle class="hl breathe" cx="210" cy="32" r="15"/>${[[90, 112], [170, 120], [250, 120], [330, 112]].map(([x, y], i) => `<circle class="lf breathe" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" r="10"/>`).join("")}
    <path class="ln" d="M40 140 H380" stroke-dasharray="3 7"/><text class="tx" x="210" y="8" text-anchor="middle">lead</text>`,
  projects: `<path class="ln" d="M40 70 H380"/><path class="run" d="M40 70 H380"/><path class="run r2" d="M40 70 H380" style="animation-duration:6.4s"/>
    ${["Idea", "Proposed", "Approved", "Running", "Done"].map((t, i) => `<circle class="${i === 2 ? "hl breathe" : "lf"}" cx="${50 + i * 80}" cy="70" r="${i === 2 ? 14 : 10}"/><text class="tx" x="${50 + i * 80}" y="104" text-anchor="middle">${t}</text>`).join("")}
    <path class="ln" d="M50 40 V56 M130 34 V58 M210 26 V54 M290 40 V58 M370 46 V58" stroke-dasharray="2 4"/>`,
  tasks: `${[0, 1, 2, 3].map(i => `<rect class="ln" x="${22 + i * 98}" y="8" width="86" height="134" rx="12" style="fill:rgba(255,255,255,.04)"/>`).join("")}
    ${[[0, 0], [0, 1], [0, 2], [1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]].map(([c, r]) => `<rect class="lf" x="${30 + c * 98}" y="${22 + r * 32}" width="70" height="24" rx="6"/>`).join("")}
    <rect class="hl slide" style="--dx:98px;--dy:32px" x="30" y="86" width="70" height="24" rx="6"/>
    <rect class="hl slide" style="--dx:98px;--dy:-32px;animation-delay:-3s;fill:#ffd34d;filter:drop-shadow(0 0 8px #f5b700)" x="226" y="54" width="70" height="24" rx="6"/>`,
  mentors: `<g class="spin" style="transform-origin:210px 75px"><circle class="ln" cx="210" cy="75" r="70" stroke-dasharray="2 6"/>${[0, 72, 144, 216, 288].map((a, i) => `<circle class="lf" cx="${(210 + 70 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(75 + 70 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="${i % 2 ? 5 : 7}"/>`).join("")}</g>
    <g class="spin rev" style="transform-origin:210px 75px"><circle class="ln" cx="210" cy="75" r="44"/>${[30, 150, 270].map(a => `<circle class="hl" cx="${(210 + 44 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(75 + 44 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5"/>`).join("")}</g>
    <circle class="lf breathe" cx="210" cy="75" r="16"/><path class="ln" d="M40 30 L120 60 L170 40 M300 110 L360 70 L400 96 M40 120 L110 104" /><path class="run" d="M40 30 L120 60 L170 40"/><path class="run r2" d="M300 110 L360 70 L400 96"/>
    ${[[40, 30], [120, 60], [170, 40], [300, 110], [360, 70], [400, 96], [40, 120], [110, 104]].map(([x, y]) => `<circle class="lf" cx="${x}" cy="${y}" r="4"/>`).join("")}`,
  files: `<path class="lf" d="M150 64 h44 l12 12 h70 a8 8 0 0 1 8 8 v50 a8 8 0 0 1 -8 8 h-118 a8 8 0 0 1 -8 -8 v-62 a8 8 0 0 1 8 -8z"/>
    ${[0, 1, 2].map(i => `<g class="rise" style="--dl:-${i * 1.6}s"><rect class="lf" x="${176 + i * 26}" y="${22 + i * 6}" width="34" height="44" rx="4"/><path class="ln" d="M${183 + i * 26} ${34 + i * 6} h20 M${183 + i * 26} ${42 + i * 6} h14 M${183 + i * 26} ${50 + i * 6} h18"/></g>`).join("")}
    <path class="ln" d="M20 100 H142 M298 100 H410" stroke-dasharray="4 6"/><path class="run" d="M20 100 H142"/><path class="run r2" d="M410 100 H298"/>
    <circle class="hl breathe" cx="142" cy="100" r="5"/><circle class="hl breathe" cx="298" cy="100" r="5"/>`,
  calendar: `${Array.from({ length: 21 }, (_, i) => `<rect class="lf blink" style="--dl:${(i * .27).toFixed(2)}s" x="${24 + (i % 7) * 38}" y="${24 + Math.floor(i / 7) * 34}" width="30" height="26" rx="6"/>`).join("")}
    ${["M", "T", "W", "T", "F", "S", "S"].map((d, i) => `<text class="tx" x="${39 + i * 38}" y="16" text-anchor="middle">${d}</text>`).join("")}
    <circle class="lf" cx="356" cy="76" r="46"/><circle class="ln" cx="356" cy="76" r="36" stroke-dasharray="2 7"/>
    <g class="sweep" style="transform-origin:356px 76px"><path d="M356 76 V40" stroke="#8fd8ff" stroke-width="2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 5px #4cc3ff)"/></g>
    <circle class="hl" cx="356" cy="76" r="5"/>`,
  guide: `<path id="sx-route" class="ln" d="M16 118 C70 20 130 140 200 74 S320 12 404 54" stroke-dasharray="5 7"/><path class="run" d="M16 118 C70 20 130 140 200 74 S320 12 404 54" style="animation-duration:6s"/>
    ${[[16, 118], [104, 82], [200, 74], [300, 32], [404, 54]].map(([x, y], i) => `<circle class="${i === 4 ? "hl breathe" : "lf"}" cx="${x}" cy="${y}" r="${i === 4 ? 9 : 7}"/>`).join("")}
    <circle class="hl walk" r="6" style="offset-path:path('M16 118 C70 20 130 140 200 74 S320 12 404 54')"/>
    <text class="tx" x="404" y="84" text-anchor="middle">you're here</text>`,
  checkin: `<rect class="lf" x="160" y="8" width="100" height="134" rx="10"/><circle class="ln" cx="244" cy="80" r="4"/>
    <path class="scan" style="--sh:116px" d="M150 14 H270" stroke="#8fd8ff" stroke-width="2.4" stroke-linecap="round" filter="drop-shadow(0 0 6px #4cc3ff)"/>
    ${[0, 1, 2].map(i => `<g class="rise" style="--dl:-${i * 1.6}s"><rect class="lf" x="20" y="${28 + i * 36}" width="110" height="26" rx="8"/><circle class="hl" cx="36" cy="${41 + i * 36}" r="6"/><path class="ln" d="M50 ${41 + i * 36} h64"/></g>`).join("")}
    <circle class="hl breathe" cx="340" cy="75" r="28"/><path d="M327 75 l9 9 l17 -19" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const SX = {
  "team-view": { k: "team", c: "#e6408f", tag: "Who is in Energy Electronics, who leads, and how each person connects to the projects and the branch.",
    chips: () => [["Members", TEAM.length], ["Team lead", TEAM.filter(m => m.tier === "lead").length], ["Projects proposed", PROJECTS.filter(p => !p.sample && (p.idea || []).length).length]] },
  "proj-view": { k: "projects", c: "#3b82f6", tag: "Every course and workshop from first idea to the last session: agendas, risks, the original file, attendance and the mentors who fit.",
    chips: () => { const P = PROJECTS.filter(p => !p.sample); return [["Projects", P.length], ["Approved", P.filter(p => ["approved", "running"].includes(p.status)).length, 1], ["Proposed", P.filter(p => p.status === "proposed").length], ["Ideas", P.filter(p => p.status === "idea").length]]; } },
  "task-view": { k: "tasks", c: "#4cc3ff", tag: "Our Trello board, live in both directions: add, drag, finish and assign here, and Trello keeps up within seconds.",
    chips: () => { const D = TK.data; if (!D || !D.configured) return [["Board", "—"]]; const done = D.lists.filter(l => /done/i.test(l.name)).map(l => l.id), open = D.cards.filter(c => !done.includes(c.idList) && !c.dueComplete), late = open.filter(c => c.due && new Date(c.due) < new Date()).length;
      return [["Open", open.length], ["Done", D.cards.length - open.length], ["Overdue", late, late ? 1 : 0], ["Mine", ME ? D.cards.filter(tkIsMine).length : "—"]]; } },
  "mentor-view": { k: "mentors", c: "#20b25a", tag: "Five teammates' networks merged into one map: who we found, who fits which project, and who said yes.",
    chips: () => { const S = mStats(); return [["Scouted", S.total], ["Picked by 2+", S.multi], ["Contacted", S.contacted], ["Said yes", S.accepted + S.future, S.accepted + S.future ? 1 : 0]]; } },
  "drive-view": { k: "files", c: "#8b5cf6", tag: "The team's Google Drive, mirrored: proposals by round, approved projects and live attendance sheets you can edit right here.",
    chips: () => [["Folders", DFOLDERS.length - 1], ["Files", DRIVE_FILES.length], ["Synced", DRIVE_SYNC.split(",")[0]]] },
  "cal-view": { k: "calendar", c: "#f97316", tag: "Sessions, deadlines and team meetings in one month view, with what comes next.",
    chips: () => { const t = new Date().toISOString().slice(0, 10); return [["Upcoming", EVENTS.filter(e => e.date >= t).length], ["This month", EVENTS.filter(e => e.date.slice(0, 7) === t.slice(0, 7)).length]]; } },
  "guide-view": { k: "guide", c: "#f2a516", tag: "A short tour of every section: what lives on each page and what you can do there.",
    chips: () => [["Sections", 8], ["Minutes to read", 3]] },
  "ci-view": { k: "checkin", c: "#1f9d55", tag: "Participants type their name at the door; an hour after the last arrival the attendance tracker fills itself.",
    chips: () => [] },
};
function sxChips(id) { try { return SX[id].chips().map(([k, v, hot], i) => `<span class="sx-chip ${hot ? "hot" : ""}" style="--i:${i}"><b>${esc(v)}</b><span>${esc(k)}</span></span>`).join(""); } catch (e) { return ""; } }
function sxBuild() {
  Object.entries(SX).forEach(([id, s]) => {
    const v = $(id), h = v?.querySelector(".sheet-h"); if (!h || h.classList.contains("sx")) return;
    h.classList.add("sx"); h.style.setProperty("--sc", s.c); v.querySelector(".sheet").style.setProperty("--sc-top", s.c);
    h.insertAdjacentHTML("afterbegin", `<div class="sx-bg" aria-hidden="true"><i class="sx-blob b1"></i><i class="sx-blob b2"></i><i class="sx-blob b3"></i><i class="sx-grid"></i><i class="sx-spot"></i></div>`);
    h.insertAdjacentHTML("beforeend", `<div class="sx-art" aria-hidden="true"><svg viewBox="0 0 420 150">${SX_ART[s.k]}</svg></div>`);
    const txt = h.querySelector(":scope > div:not(.sx-bg):not(.sx-art)");
    txt.insertAdjacentHTML("beforeend", `<div class="sx-more"><div><p class="sx-tag">${esc(s.tag)}</p><div class="sx-chips" data-sx="${id}">${sxChips(id)}</div></div></div>`);
    /* light follows the mouse; the glow drifts a little with it */
    h.addEventListener("pointermove", e => { const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      h.style.setProperty("--hx", (x * 100).toFixed(1) + "%"); h.style.setProperty("--hy", (y * 100).toFixed(1) + "%");
      h.querySelector(".sx-bg").style.transform = `translate(${((x - .5) * -14).toFixed(1)}px, ${((y - .5) * -10).toFixed(1)}px)`; }, { passive: true });
    /* fold into a slim bar once the page scrolls */
    const body = v.querySelector(".pv-body");
    body?.addEventListener("scroll", () => { const t = body.scrollTop; if (t > 36 && !h.classList.contains("sx-mini")) h.classList.add("sx-mini"); else if (t < 6 && h.classList.contains("sx-mini")) h.classList.remove("sx-mini"); }, { passive: true });
  });
}
/* numbers: count up when a page opens, then quietly keep them current */
function sxRefresh(id, fresh) {
  const box = document.querySelector(`[data-sx="${id}"]`); if (!box) return;
  const html = sxChips(id);
  if (fresh || box.children.length !== (html.match(/class="sx-chip/g) || []).length) { box.innerHTML = html; if (fresh && typeof fxCount === "function" && !FX_CALM) box.querySelectorAll("b").forEach(fxCount); return; }
  const tmp = document.createElement("div"); tmp.innerHTML = html;
  [...tmp.children].forEach((c, i) => { const o = box.children[i]; if (o && o.querySelector("b").textContent !== c.querySelector("b").textContent) { o.querySelector("b").textContent = c.querySelector("b").textContent; o.className = c.className; } });
}
const sxOpen = id => { const v = $(id); v.querySelector(".sheet-h")?.classList.remove("sx-mini"); sxRefresh(id, true); };
sxBuild();
new MutationObserver(ms => ms.forEach(m => { if (SX[m.target.id] && !m.target.hidden) sxOpen(m.target.id); })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
Object.keys(SX).forEach(id => { if ($(id) && !$(id).hidden) sxOpen(id); });
setInterval(() => Object.keys(SX).forEach(id => { if ($(id) && !$(id).hidden) sxRefresh(id); }), 4000);

/* ---------- 2. the rail hides at the left edge (computer only) ---------- */
const RAIL_EDGE = document.createElement("div"); RAIL_EDGE.className = "rail-edge"; RAIL_EDGE.title = "Menu"; document.body.appendChild(RAIL_EDGE);
let railT = null;
const railShow = () => { clearTimeout(railT); document.body.classList.add("rail-in"); };
const railHide = (ms = 420) => { clearTimeout(railT); railT = setTimeout(() => { if (RAIL.matches(":hover") || RAIL.querySelector(":focus-visible")) return; document.body.classList.remove("rail-in"); }, ms); };
document.addEventListener("mousemove", e => {
  if (isPhone()) return;
  if (e.clientX <= 16) railShow();
  else if (document.body.classList.contains("rail-in") && e.clientX > RAIL.getBoundingClientRect().right + 36) railHide();
}, { passive: true });
RAIL.addEventListener("mouseenter", railShow);
RAIL.addEventListener("mouseleave", () => railHide());
RAIL.addEventListener("focusin", () => { if (RAIL.querySelector(":focus-visible")) railShow(); });
RAIL.addEventListener("focusout", () => railHide(200));
/* touch screens wide enough for the desktop layout: tap the edge to open, tap anywhere else to close */
RAIL_EDGE.addEventListener("click", () => document.body.classList.contains("rail-in") ? railHide(0) : railShow());
document.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && document.body.classList.contains("rail-in") && !RAIL.contains(e.target) && e.target !== RAIL_EDGE) railHide(0); });
RAIL.addEventListener("click", e => { if (e.target.closest("button[data-go], #nav-home") && !RAIL.matches(":hover")) railHide(250); });
/* first visit in a session: show the menu for a moment so people know where it went */
try { if (!sessionStorage.getItem("ee-rail-hint") && !isPhone()) { sessionStorage.setItem("ee-rail-hint", "1"); setTimeout(() => { railShow(); railHide(2200); }, $("splash") ? 2100 : 500); } } catch (e) {}

/* ---------- 3. blocks rise into view as the page scrolls ---------- */
const SX_IO = "IntersectionObserver" in window && !FX_CALM ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); SX_IO.unobserve(e.target); } }), { threshold: .08 }) : null;
function sxReveal(body) {
  if (!SX_IO || !body) return; const h = body.clientHeight;
  body.querySelectorAll(":scope > .pv-sec, :scope > div > .pv-sec, .mnet, .rcard, .tk-col").forEach(el => {
    if (el._sx) return; el._sx = 1; if (el.getBoundingClientRect().top - body.getBoundingClientRect().top < h) return;
    el.classList.add("sx-rv"); SX_IO.observe(el);
  });
}
document.querySelectorAll(".overlay.pv .pv-body").forEach(b => new MutationObserver(() => requestAnimationFrame(() => sxReveal(b))).observe(b, { childList: true, subtree: true }));
