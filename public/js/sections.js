// Energy Electronics Hub — section heroes and scroll reveals (v3)
// Classic script, loaded after app.js, mentors.js and fx.js.
//  · every section page opens under a deep-blue hero: drifting light, a moving grid, the circuit pulses from fx.js,
//    an animated illustration of its own and live numbers; it folds into a slim bar once the page scrolls
//  · blocks further down a page rise into view as they are scrolled to

/* ---------- 1. heroes ---------- */
const SX_ART = {
  pr: `<rect class="lf" x="150" y="36" width="120" height="86" rx="14"/><circle class="ln" cx="210" cy="80" r="28"/><g class="spin" style="transform-origin:210px 80px">${[0, 60, 120, 180, 240, 300].map(a => `<path class="ln" d="M${(210 + 28 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(80 + 28 * Math.sin(a * Math.PI / 180)).toFixed(1)} L${(210 + 12 * Math.cos((a + 50) * Math.PI / 180)).toFixed(1)} ${(80 + 12 * Math.sin((a + 50) * Math.PI / 180)).toFixed(1)}"/>`).join("")}</g>
    <circle class="hl breathe" cx="210" cy="80" r="9"/><rect class="lf" x="176" y="26" width="36" height="12" rx="4"/><circle class="hl breathe" cx="254" cy="50" r="4"/>
    ${[0, 1, 2].map(i => `<g class="rise" style="--dl:-${i * 1.6}s"><rect class="lf" x="${300 + i * 38}" y="${30 + i * 10}" width="34" height="42" rx="4"/><path class="ln" d="M${304 + i * 38} ${62 + i * 10} l8 -10 l8 7 l6 -5 l6 8"/></g>`).join("")}
    ${[0, 1, 2].map(i => `<g class="rise" style="--dl:-${i * 1.6 + .8}s"><rect class="lf" x="${20 + i * 40}" y="${60 + (i % 2) * 14}" width="32" height="32" rx="8"/><path class="ln" d="M${28 + i * 40} ${80 + (i % 2) * 14} h16 M${28 + i * 40} ${72 + (i % 2) * 14} h10"/></g>`).join("")}`,
  hr: `<path class="lf" d="M40 20 H380 L290 80 V130 H130 V80 Z" style="fill:rgba(255,255,255,.04)"/><path class="ln" d="M130 80 H290"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle class="lf rise" style="--dl:-${(i * .55).toFixed(2)}s" cx="${70 + i * 35}" cy="40" r="6"/>`).join("")}
    ${[0, 1, 2].map(i => `<circle class="hl breathe" style="animation-delay:-${i}s" cx="${180 + i * 30}" cy="104" r="8"/>`).join("")}
    <path class="run" d="M60 40 C140 40 160 104 180 104"/><path class="run r2" d="M360 40 C280 40 260 104 240 104"/><text class="tx" x="210" y="146" text-anchor="middle">selected</text>`,
  ops: `<g class="spin" style="transform-origin:150px 78px">${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; return `<rect class="lf" x="${(150 + 46 * Math.cos(a) - 6).toFixed(1)}" y="${(78 + 46 * Math.sin(a) - 6).toFixed(1)}" width="12" height="12" rx="3"/>`; }).join("")}</g><circle class="lf" cx="150" cy="78" r="38"/><circle class="hl breathe" cx="150" cy="78" r="12"/>
    <g class="spin rev" style="transform-origin:262px 58px">${Array.from({ length: 8 }, (_, i) => { const a = i * 45 * Math.PI / 180; return `<rect class="lf" x="${(262 + 30 * Math.cos(a) - 5).toFixed(1)}" y="${(58 + 30 * Math.sin(a) - 5).toFixed(1)}" width="10" height="10" rx="2"/>`; }).join("")}</g><circle class="lf" cx="262" cy="58" r="24"/><circle class="hl" cx="262" cy="58" r="7"/>
    <path class="ln" d="M300 110 H400 M300 124 H380 M300 138 H392"/><path class="run" d="M20 130 H110"/><path class="run r2" d="M300 96 H404"/>`,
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
  "pr-view": { k: "pr", c: "#f43f5e", tag: "Our own PR desk: photos and videos from every session, posters on the brand kit, posts ready for Instagram and LinkedIn.",
    chips: () => { const r = dFolder("pr"); return [["Folders", dKids(r.id).length], ["Files", dDeep(r.id)], ["Event folders", DFOLDERS.filter(f => f.parent === dFolder("pr-photos").id).length]]; } },
  "hr-view": { k: "hr", c: "#14b8a6", tag: "Recruitment end to end: application forms, responses in Excel, shortlists and interview schedules.",
    chips: () => { const r = dFolder("hr"); return [["Steps", 4], ["Files", dDeep(r.id)], ["Event forms", DFOLDERS.filter(f => f.parent === dFolder("hr-forms").id).length]]; } },
  "ops-view": { k: "ops", c: "#94a3b8", tag: "Who came, who gets a certificate and what they thought: check-in, certificates and feedback for every event.",
    chips: () => { const r = dFolder("att"); return [["Folders", dKids(r.id).length], ["Files", dDeep(r.id)], ["Certificate folders", DFOLDERS.filter(f => f.parent === dFolder("att-certs").id).length]]; } },
  "drive-view": { k: "files", c: "#8b5cf6", tag: "The team's Google Drive in four numbered folders, one per kind of work, mirrored here with sheets you can edit inside the hub.",
    chips: () => [["Sections", dKids(DRIVE_FOLDER).length], ["Folders", DFOLDERS.length - 1], ["Files", DRIVE_FILES.length], ["Synced", DRIVE_SYNC.split(",")[0]]] },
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
    /* a tidy circuit along the bottom edge instead of the random traces: three runs, a few pads, slow pulses */
    h.querySelector(".fx-circ")?.remove();
    const R = [["M0 150 H300 L322 172 H820 L842 150 H1400", 13], ["M0 186 H520 L540 166 H1060 L1080 186 H1400", 17], ["M140 124 H420 L440 104 H560", 9]];
    h.insertAdjacentHTML("afterbegin", `<svg class="fx-circ sx-circ" viewBox="0 0 1400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${R.map(([d, t], i) => `<path class="fx-tr" d="${d}"/><path class="fx-pulse" style="animation-duration:${t}s;animation-delay:-${i * 4}s" d="${d}"/>`).join("")}
      ${[[300, 150], [842, 150], [520, 186], [1080, 186], [560, 104]].map(([x, y]) => `<circle class="fx-pad" cx="${x}" cy="${y}" r="3.4"/>`).join("")}</svg>`);
    h.classList.add("sx"); h.style.setProperty("--sc", s.c); v.querySelector(".sheet").style.setProperty("--sc-top", s.c);
    h.insertAdjacentHTML("afterbegin", `<div class="sx-bg" aria-hidden="true"><i class="sx-blob b1"></i><i class="sx-blob b2"></i><i class="sx-blob b3"></i><i class="sx-grid"></i><i class="sx-spot"></i></div>`);
    h.insertAdjacentHTML("beforeend", `<div class="sx-art" aria-hidden="true"><svg viewBox="0 0 420 150">${SX_ART[s.k]}</svg></div>`);
    const txt = h.querySelector(":scope > div:not(.sx-bg):not(.sx-art)");
    txt.insertAdjacentHTML("beforeend", `<div class="sx-more"><div><p class="sx-tag">${esc(s.tag)}</p><div class="sx-chips" data-sx="${id}">${sxChips(id)}</div></div></div>`);
    /* light follows the mouse; the glow drifts a little with it */
    h.addEventListener("pointermove", e => { const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      h.style.setProperty("--hx", (x * 100).toFixed(1) + "%"); h.style.setProperty("--hy", (y * 100).toFixed(1) + "%");
      h.querySelector(".sx-bg").style.transform = `translate(${((x - .5) * -14).toFixed(1)}px, ${((y - .5) * -10).toFixed(1)}px)`; }, { passive: true });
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

/* ---------- 3. blocks rise into view as the page scrolls ---------- */
const SX_IO = "IntersectionObserver" in window && !FX_CALM ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); SX_IO.unobserve(e.target); } }), { threshold: .08 }) : null;
function sxReveal(body) {
  if (!SX_IO || !body) return;
  body.querySelectorAll(":scope > .pv-sec, :scope > div > .pv-sec, .mnet, .rcard, .tk-col").forEach(el => {
    if (el._sx) return; el._sx = 1; if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("sx-rv"); SX_IO.observe(el);
  });
}
document.querySelectorAll(".overlay.pv .pv-body").forEach(b => new MutationObserver(() => requestAnimationFrame(() => sxReveal(b))).observe(b, { childList: true, subtree: true }));

/* ---------- 4. "Open in …" bar: every program a section uses, right under its header, with the program's own icon ----------
   Icons are loaded from each service itself (its favicon), never redrawn here; if one can't load, its initial shows. */
const APP_IC = {
  drive: ["https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png", "Google Drive"],
  sheets: ["https://ssl.gstatic.com/docs/spreadsheets/favicon3.ico", "Google Sheets"],
  docs: ["https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico", "Google Docs"],
  slides: ["https://ssl.gstatic.com/docs/presentations/images/favicon5.ico", "Google Slides"],
  forms: ["https://ssl.gstatic.com/docs/spreadsheets/forms/favicon_qp2.png", "Google Forms"],
  calendar: ["https://www.google.com/s2/favicons?sz=64&domain=calendar.google.com", "Google Calendar"],
  looker: ["https://www.google.com/s2/favicons?sz=64&domain=lookerstudio.google.com", "Looker Studio"],
  maps: ["https://www.google.com/s2/favicons?sz=64&domain=maps.google.com", "Google Maps"],
  trello: ["https://www.google.com/s2/favicons?sz=64&domain=trello.com", "Trello"],
  linkedin: ["https://www.google.com/s2/favicons?sz=64&domain=linkedin.com", "LinkedIn"],
  canva: ["https://www.google.com/s2/favicons?sz=64&domain=canva.com", "Canva"],
  instagram: ["https://www.google.com/s2/favicons?sz=64&domain=instagram.com", "Instagram"],
};
const appIc = k => `<span class="app-ic"><img src="${APP_IC[k][0]}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${APP_IC[k][1][0]}'}))"></span>`;
const appBtn = (k, url, sub, cls = "") => url ? `<a class="app-btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${appIc(k)}<span><b>Open in ${APP_IC[k][1]}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><i aria-hidden="true">↗</i></a>` : "";
const dUrl = key => { const f = typeof dFolder === "function" && dFolder(key); return f ? dFolderUrl(f.id) : ""; };
const sheetUrl = id => `https://docs.google.com/spreadsheets/d/${id}/edit`;
const APPS = {
  "team-view": () => [["drive", dUrl(""), "Team folder"], ["trello", TK.data?.board?.url, "Team board"], ["linkedin", TEAM.find(m => m.tier === "lead")?.linkedin, "Team lead's profile"]],
  "proj-view": () => { const [, id] = location.hash.slice(1).split("/"), p = PROJECTS.find(x => x.id === id), A = p && ATTENDANCE[p.id];
    return p ? [["docs", p.file ? `https://drive.google.com/file/d/${p.file}/view` : "", "Original proposal"], ["sheets", A ? sheetUrl(A.sheet) : "", "Attendance tracker"], ["drive", dUrl(p.status === "approved" ? "approved" : "proposed"), "Project folder"], ["trello", TK.data?.board?.url, "Tasks"]]
      : [["drive", dUrl("projects"), "01 · Projects"], ["trello", TK.data?.board?.url, "Tasks"]]; },
  "ci-view": () => { const [, id] = location.hash.slice(1).split("/"), A = ATTENDANCE[id]; return [["sheets", A ? sheetUrl(A.sheet) : "", "Attendance tracker"], ["drive", dUrl("attendance"), "Attendance Lists"]]; },
  "task-view": () => [["trello", TK.data?.board?.url || "https://trello.com/b/riGeCcst", TK.data?.board?.name || "Team board"], ["drive", dUrl(""), "Team folder"]],
  "mentor-view": () => [["sheets", sheetUrl(MENTOR_SHEET), "Speakers File"], ["linkedin", "https://www.linkedin.com/mynetwork/", "Your network"]],
  "pr-view": () => [["drive", dUrl("pr"), "02 · PR & Media"], ["canva", "https://www.canva.com/", "Posters & posts"], ["linkedin", "https://www.linkedin.com/feed/", "Publish posts"], ["instagram", "https://www.instagram.com/", "Stories & posts"]],
  "hr-view": () => [["drive", dUrl("hr"), "03 · HR & Recruitment"], ["forms", "https://docs.google.com/forms/u/0/", "Application forms"], ["sheets", "https://docs.google.com/spreadsheets/u/0/", "Responses & shortlists"]],
  "ops-view": () => [["drive", dUrl("att"), "04 · Attendance & Certificates"], ["sheets", ATTENDANCE.sample ? sheetUrl(ATTENDANCE.sample.sheet) : "", "Attendance tracker"], ["forms", "https://docs.google.com/forms/u/0/", "Feedback surveys"], ["canva", "https://www.canva.com/", "Certificates"]],
  "drive-view": () => [["drive", dUrl(location.hash.slice(1).split("/").slice(1).join("/")) || dUrl(""), "This folder"], ["docs", typeof DRIVE_GUIDE !== "undefined" ? `https://docs.google.com/document/d/${DRIVE_GUIDE}/edit` : "", "00 · Start here"]],
  "cal-view": () => [["calendar", "https://calendar.google.com/", "Team calendar"], ["trello", TK.data?.board?.url, "Due dates"]],
  "guide-view": () => [["docs", typeof DRIVE_GUIDE !== "undefined" ? `https://docs.google.com/document/d/${DRIVE_GUIDE}/edit` : "", "How the Drive is organised"], ["drive", dUrl(""), "Team folder"]],
};
function appsRender(id) {
  const v = $(id), h = v?.querySelector(".sheet-h"); if (!h || !APPS[id]) return;
  let bar = v.querySelector(".apps"); if (!bar) { h.insertAdjacentHTML("afterend", `<nav class="apps" aria-label="Open in other programs"></nav>`); bar = v.querySelector(".apps"); }
  const html = APPS[id]().map(([k, u, s]) => appBtn(k, u, s)).join("") + (id === "mentor-view" && typeof amBtn === "function" ? amBtn() : "") + (typeof upBtn === "function" ? upBtn(id) : ""); if (bar.innerHTML !== html) bar.innerHTML = html; bar.hidden = !html;
  meBarRender(id);
}
Object.keys(APPS).forEach(appsRender);
new MutationObserver(ms => ms.forEach(m => { if (APPS[m.target.id] && !m.target.hidden) appsRender(m.target.id); })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
window.addEventListener("hashchange", () => Object.keys(APPS).forEach(id => !$(id)?.hidden && appsRender(id)));
setInterval(() => Object.keys(APPS).forEach(id => $(id) && !$(id).hidden && appsRender(id)), 5000);

/* left rail: the section's name appears beside its icon on hover or keyboard focus (a floating label, so nothing clips it) */
{ const R = document.querySelector(".rail"); if (R) {
  const t = document.createElement("div"); t.className = "rail-tip"; t.hidden = true; document.body.appendChild(t);
  const show = b => { const n = b.querySelector(".tip")?.textContent; if (!n || matchMedia("(max-width:720px)").matches) return; const r = b.getBoundingClientRect(); t.textContent = n; t.style.left = (r.right + 10) + "px"; t.style.top = (r.top + r.height / 2) + "px"; t.hidden = false; };
  R.addEventListener("mouseover", e => { const b = e.target.closest("button"); b && R.contains(b) ? show(b) : (t.hidden = true); });
  R.addEventListener("mouseleave", () => (t.hidden = true));
  R.addEventListener("focusin", e => { const b = e.target.closest("button"); if (b && b.matches(":focus-visible")) show(b); });
  R.addEventListener("focusout", () => (t.hidden = true));
  R.addEventListener("click", () => (t.hidden = true));
  window.addEventListener("scroll", () => (t.hidden = true), { passive: true });
} }

/* "My cards / Whole team": the Tasks switch, shown under the header of every page so nobody misses their own cards */
const meOpen = c => !c.closed && !c.dueComplete && !/done/i.test((TK.data?.lists.find(l => l.id === c.idList) || {}).name || "");
function meBarHTML() {
  if (!TK.data) return `<button class="me-load" data-go="#tasks">Loading your Trello cards…</button>`;
  const all = TK.data.cards.filter(meOpen), mine = all.filter(tkIsMine), shown = (TK.mine ? mine : all).slice().sort((a, b) => (a.due ? +new Date(a.due) : 9e15) - (b.due ? +new Date(b.due) : 9e15)).slice(0, 3);
  const late = c => c.due && new Date(c.due) < new Date();
  return `<div class="me-seg" role="group" aria-label="Show cards"><button class="${TK.mine ? "" : "on"}" data-memine="0">Whole team <b>${all.length}</b></button><button class="${TK.mine ? "on" : ""}" data-memine="1">My cards <b>${mine.length}</b></button></div>
    <div class="me-next">${shown.length ? shown.map(c => `<a class="me-card ${late(c) ? "late" : ""}" href="#tasks/${c.id}"><b>${esc(c.name)}</b><small>${c.due ? (late(c) ? "overdue · " : "due ") + new Date(c.due).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "no date"}</small></a>`).join("") : `<span class="me-none">${TK.mine ? "Nothing assigned to you right now." : "No open cards."}</span>`}</div>
    <a class="me-open" href="#tasks">Open board ›</a>`;
}
function meBarRender(id) {
  const v = $(id); if (!v || id === "task-view" || id === "ci-view") return;
  const apps = v.querySelector(".apps"); if (!apps) return;
  let el = v.querySelector(".me-bar"); if (!el) { apps.insertAdjacentHTML("afterend", `<div class="me-bar" aria-label="My cards and the whole team"></div>`); el = v.querySelector(".me-bar"); }
  const h = meBarHTML(); if (el.innerHTML !== h) el.innerHTML = h;
  if (!TK.data && !TK.busy && typeof tkLoad === "function" && !meBarRender.tried) { meBarRender.tried = 1; tkLoad(true); [1500, 3500].forEach(t => setTimeout(() => Object.keys(APPS).forEach(i => $(i) && !$(i).hidden && meBarRender(i)), t)); }
}
document.addEventListener("click", e => { const b = e.target.closest("[data-memine]"); if (!b) return; TK.mine = b.dataset.memine === "1"; Object.keys(APPS).forEach(id => $(id) && !$(id).hidden && meBarRender(id)); });
