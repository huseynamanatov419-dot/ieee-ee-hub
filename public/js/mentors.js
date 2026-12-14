// Energy Electronics Hub — Mentor Network (the same structure as the AI & Mechatronics hub)
// Classic script, loaded after app.js. Four parts, top to bottom:
//   1. the network so far: a sentence of numbers and a live map of the five team networks around the team
//   2. mentor search by project: one card per project, each with its own page (#mentors/<project>)
//   3. team networks: one collapsible block per teammate, filters and search
//   4. pipeline & expertise: the funnel and the skill map
// Status and shortlists are shared through /api/mentors; anyone with a personal link can change them.

const MSTAT = {
  accepted: ["Accepted", "ok", 6], future: ["Future collaboration", "track", 5], contacted: ["Contacted", "track", 4],
  nofeedback: ["No reply", "risk", 3], declined: ["Declined", "no", 2], shortlisted: ["Shortlisted", "no", 1], scouted: ["Scouted", "no", 0], nofit: ["Not a fit", "no", -1],
};
const M_ORDER = Object.keys(MSTAT);
const SCOL = { accepted: "#1f9d55", future: "#f2b705", contacted: "var(--accent)", nofeedback: "#d98e04", shortlisted: "var(--fg)", scouted: "var(--dim)", declined: "var(--line-2)", nofit: "var(--line-2)" };
const CONTACTED = ["contacted", "nofeedback", "declined", "future", "accepted"], RESPONDED = ["declined", "future", "accepted"], SHORT = ["shortlisted", ...CONTACTED];
const RSTATE = { done: ["Completed", "ok"], running: ["Running", "ok"], approved: ["Approved", "track"], proposed: ["Proposed", "no"], idea: ["Idea", "no"] };
const MSRV = { status: {}, plan: {}, log: [], loaded: false, busy: false, err: "" };
const mStatus = m => MSRV.status[m.id] || m.status || "scouted";
const mPill = m => { const [t, cls] = MSTAT[mStatus(m)]; return `<span class="pill ${cls}">${t}</span>`; };
let MNEW = [];
const byId = id => MENTORS.find(m => m.id === id) || MNEW.find(m => m.id === id);
const SCOUT_IDS = () => TEAM.filter(t => MENTORS.some(m => m.scouts.includes(t.id))).sort((a, b) => MENTORS.filter(m => m.scouts.includes(b.id)).length - MENTORS.filter(m => m.scouts.includes(a.id)).length).map(t => t.id);
const mSort = (a, b) => MSTAT[mStatus(b)][2] - MSTAT[mStatus(a)][2] || b.scouts.length - a.scouts.length || a.name.localeCompare(b.name);
const canEditM = () => canEdit();
const shortName = t => t.name.split(" ")[0] + (TEAM.filter(x => x.name.split(" ")[0] === t.name.split(" ")[0]).length > 1 ? " " + t.name.split(" ")[1][0] + "." : "");
/* every project with mentor keywords gets its own mentor search */
const MROUNDS = PROJECTS.filter(p => p.fit && !p.sample).map(p => ({ id: p.id, state: p.status, title: p.title, when: p.when || "", tags: p.tags || [], blurb: p.blurb, go: "#projects/" + p.id, p }));
const LIVE_R = r => ["approved", "running", "done"].includes(r.state);
const mUi2 = { q: "", st: "all", tag: null, open: {}, hub: null, tab: {}, flash: null, propOpen: false };
let mRoute = null;

/* mentors added from the hub (stored in Redis) join the built-in list */
function mMerge() {
  for (let i = MENTORS.length - 1; i >= 0; i--) if (MENTORS[i].extra) MENTORS.splice(i, 1);
  MNEW = [];
  (MSRV.extra || []).forEach(x => { if (MENTORS.some(m => m.id === x.id)) return;
    const o = { id: x.id, name: x.name, field: "", url: x.url || "", topics: "", notes: x.note ? [{ by: (x.scouts || [])[0] || "huseyn", t: x.note }] : [],
      scouts: x.scouts && x.scouts.length ? x.scouts : ["huseyn"], extra: true, at: x.at, addedBy: x.by };
    // only approved people join the main list, map and counts; the rest wait in "New mentors"
    (x.approved === false ? MNEW : MENTORS).push(o); });
}
async function mLoad() {
  try { const r = await fetch("/api/mentors", { cache: "no-store" }); if (!r.ok) throw 0; Object.assign(MSRV, await r.json(), { loaded: true }); mMerge(); } catch (e) { MSRV.loaded = true; }
  if (location.hash.startsWith("#mentors") && !document.activeElement?.matches?.("#mv-body input, #mv-body select")) renderMentors(); renderMentorHome(); if (typeof sxRefresh === "function") sxRefresh("mentor-view"); if (typeof sxRefresh === "function") sxRefresh("mentor-view");
}
async function mDo(payload) {
  if (!canEditM()) { alert("Pick your name first (top right), then you can change the pipeline."); return; }
  MSRV.busy = true;
  try { const r = await fetch("/api/mentors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, ...authBody() }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || "HTTP " + r.status); Object.assign(MSRV, j); mMerge(); MSRV.err = ""; return true; }
  catch (e) { MSRV.err = String(e.message || e); if (!payload.quiet) alert("Could not save: " + MSRV.err); }
  MSRV.busy = false; renderMentors(); renderMentorHome(); if (typeof sxRefresh === "function") sxRefresh("mentor-view");
}

/* ---------- matching: keyword fit, past replies, and teammates who picked the same person ---------- */
const fitHits = (m, p) => (p.fit || []).filter(k => mText(m).includes(k));
const fitWhy = (m, p) => { const h = fitHits(m, p); return h.length ? h.slice(0, 2).join(" + ") : "adjacent field"; };
function mScore(m, p) {
  const bonus = { accepted: 2, future: 2, contacted: .6, shortlisted: .4, scouted: 0, nofeedback: -1, declined: -3, nofit: -9 };
  return fitHits(m, p).length * 2 + (m.scouts.length - 1) * .8 + (bonus[mStatus(m)] || 0);
}
const poolOf = r => MENTORS.filter(m => fitHits(m, r.p).length);
/* suggestions spread people across projects, so the same names do not fill every card */
function matchPlan() {
  const used = [], plan = {};
  [...MROUNDS].sort((a, b) => (LIVE_R(b) ? 1 : 0) - (LIVE_R(a) ? 1 : 0)).forEach(r => {
    const pins = (MSRV.plan[r.id] || []).map(byId).filter(Boolean);
    if (pins.length) { plan[r.id] = pins; pins.forEach(m => used.push(m.id)); return; }
    const rank = poolOf(r).map(m => [m, mScore(m, r.p)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    let picks = rank.filter(m => !used.includes(m.id)).slice(0, 3); if (picks.length < 3) picks = picks.concat(rank.filter(m => !picks.includes(m)).slice(0, 3 - picks.length));
    picks.forEach(m => used.push(m.id)); plan[r.id] = picks;
  });
  return plan;
}
function mStats() {
  const st = MENTORS.map(mStatus), c = k => st.filter(s => k.includes(s)).length;
  return { total: MENTORS.length, multi: MENTORS.filter(m => m.scouts.length > 1).length, short: c(SHORT), contacted: c(CONTACTED), responded: c(RESPONDED), accepted: c(["accepted"]), future: c(["future"]) };
}

/* ---------- home card ---------- */
function renderMentorHome() {
  const el = $("mentor-home"); if (!el) return;
  const S = mStats(), plan = matchPlan(), live = MROUNDS.filter(LIVE_R);
  el.innerHTML = `<div class="mh-grid">${[["Scouted", S.total, `${SCOUT_IDS().length} team networks`], ["Picked by 2+", S.multi, "strongest candidates"], ["Contacted", S.contacted, `${S.responded} replied`], ["Said yes", S.accepted + S.future, `${S.future} for future work`]]
    .map(([k, v, d]) => `<button class="at-kpi" data-go="#mentors"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></button>`).join("")}</div>
    ${live.map(r => `<div class="mh-next"><span class="eyebrow">${esc(r.title)} · ${RSTATE[r.state][0].toLowerCase()} · ${(MSRV.plan[r.id] || []).length ? "shortlist" : "suggested mentors"}</span>
      <div class="mchips">${(plan[r.id] || []).map(m => `<button class="mchip" data-go="#mentors/${r.id}"><b>${esc(m.name)}</b><span>${esc(m.field || fitWhy(m, r.p))}</span></button>`).join("")}</div></div>`).join("")}`;
}

/* ---------- 1. the map: five team networks around the team ---------- */
const SKY = { card: { z: 1 }, max: { z: 0 } };
let SKY_AR = 1100 / 700;
function skySVG(o = {}) {
  const P = !!o.portrait, ids = SCOUT_IDS(), n = ids.length, cx = 0, cy = 0;
  const rx = P ? 250 : 390, ry = P ? 380 : 230, rot = P ? -90 : 90;
  const hubs = ids.map((id, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return { id, t: TEAM.find(t => t.id === id), x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }; });
  const pos = {}, extra = [], lab = {};
  hubs.forEach(h => {
    const mine = MENTORS.filter(m => m.scouts[0] === h.id).sort(mSort), out = Math.atan2(h.y - cy, h.x - cx);
    const inner = Math.min(12, mine.length);
    mine.forEach((m, i) => {
      const ring = i < inner ? 0 : 1, k = ring ? i - inner : i, cnt = ring ? Math.max(1, mine.length - inner) : inner;
      const spread = ring ? 2.7 : 3.6, r = ring ? 112 : 74, th = out + (cnt === 1 ? 0 : (k / (cnt - 1) - .5) * spread);
      pos[m.id] = { x: h.x + r * Math.cos(th), y: h.y + r * Math.sin(th), h: h.id };
    });
    const d = mine.length > inner ? 172 : 128; lab[h.id] = { x: h.x + d * Math.cos(out), y: h.y + d * Math.sin(out) + (Math.sin(out) > .3 ? 18 : Math.sin(out) < -.3 ? -8 : 4) };
  });
  MENTORS.forEach(m => m.scouts.slice(1).forEach(s => { const h = hubs.find(x => x.id === s); if (h && pos[m.id]) extra.push([pos[m.id], h]); }));
  /* fit the picture to what is drawn: dots, hubs and their labels */
  const xs = [], ys = []; Object.values(pos).forEach(p => { xs.push(p.x); ys.push(p.y); }); hubs.forEach(h => { xs.push(h.x - 40, h.x + 40); ys.push(h.y - 40, h.y + 40); const l = lab[h.id]; xs.push(l.x - 80, l.x + 80); ys.push(l.y - 24, l.y + 24); });
  const pad = 26, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, W = Math.max(...xs) + pad - x0, H = Math.max(...ys) + pad - y0;
  if (!P) SKY_AR = W / H;
  const dim = id => mUi2.hub && mUi2.hub !== id;
  return `<svg viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${W.toFixed(0)} ${H.toFixed(0)}" class="sky" role="img" aria-label="Mentor network: ${n} teammates and the ${MENTORS.length} people they found">
    <defs><radialGradient id="skyglow${P ? "p" : ""}"><stop offset="0" stop-color="var(--accent)" stop-opacity=".22"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="190" fill="url(#skyglow${P ? "p" : ""})"/>
    ${hubs.map(h => `<line class="sp ${dim(h.id) ? "dim" : ""}" x1="${cx}" y1="${cy}" x2="${h.x}" y2="${h.y}"/>`).join("")}
    ${MENTORS.map((m, i) => { const p = pos[m.id]; if (!p) return ""; const h = hubs.find(x => x.id === p.h), st = mStatus(m), big = m.scouts.length;
      return `<g class="nd ${dim(p.h) && !m.scouts.includes(mUi2.hub) ? "dim" : ""} st-${st}" data-mdot="${esc(m.id)}" style="animation-delay:${(i % 30) * 16}ms" tabindex="0" role="button" aria-label="${esc(m.name)}, ${MSTAT[st][0]}, picked by ${big}">
        <line x1="${h.x}" y1="${h.y}" x2="${p.x}" y2="${p.y}"/>${st === "accepted" || st === "future" || big > 2 ? `<circle class="halo" cx="${p.x}" cy="${p.y}" r="${9 + big * 2.5}" fill="${st === "accepted" || st === "future" ? SCOL[st] : "var(--accent)"}"/>` : ""}
        <circle class="hit" cx="${p.x}" cy="${p.y}" r="14"/>
        <circle cx="${p.x}" cy="${p.y}" r="${5 + big * 1.8}" fill="${["declined", "nofit"].includes(st) ? "var(--sheet)" : SCOL[st]}" stroke="${big > 1 && st === "scouted" ? "var(--accent)" : SCOL[st]}" stroke-width="${big > 1 ? 2.4 : 1.6}"/>
        <title>${esc(m.name)} — ${esc(m.field)} · ${MSTAT[st][0]} · picked by ${m.scouts.map(s => esc(TEAM.find(t => t.id === s)?.name.split(" ")[0] || s)).join(", ")}</title></g>`; }).join("")}
    <g class="core ${mUi2.hub ? "sel" : ""}" data-hubclear tabindex="0" role="button" aria-label="Energy and Electronics: show everyone"><title>Show everyone</title><circle class="cpulse" cx="${cx}" cy="${cy}" r="58"/><circle cx="${cx}" cy="${cy}" r="58"/><text x="${cx}" y="${cy - 4}" text-anchor="middle">Energy &amp;</text><text x="${cx}" y="${cy + 15}" text-anchor="middle">Electronics</text></g>
    ${hubs.map(h => { const all = MENTORS.filter(m => m.scouts.includes(h.id)), ac = all.filter(m => ["accepted", "future"].includes(mStatus(m))).length, l = lab[h.id];
      return `<g class="hub ${mUi2.hub === h.id ? "on" : ""} ${dim(h.id) ? "dim" : ""}" data-hub="${h.id}" tabindex="0" role="button" aria-label="${esc(h.t.name)}'s network, ${all.length} people">
        <circle class="ring" cx="${h.x}" cy="${h.y}" r="34"/><circle cx="${h.x}" cy="${h.y}" r="29" fill="${h.t.tier === "lead" ? "var(--lead)" : "var(--member)"}"/>
        <text x="${h.x}" y="${h.y + 6}" text-anchor="middle" class="ini" style="fill:#fff;font-size:17px">${esc(initials(h.t.name))}</text>
        <text class="hn" x="${l.x}" y="${l.y}" text-anchor="middle">${esc(shortName(h.t))}</text>
        <text class="hs" x="${l.x}" y="${l.y + 18}" text-anchor="middle">${all.length} people${ac ? ` · ${ac} yes` : ""}</text></g>`; }).join("")}
  </svg>`;
}
const skyLegend = () => `<div class="legend2 sky-lg">${[["accepted", "Accepted"], ["future", "Future"], ["contacted", "Contacted"], ["nofeedback", "No reply"], ["shortlisted", "Shortlisted"], ["scouted", "Scouted"], ["declined", "Declined / not a fit"]].map(([k, t]) => `<span><i style="background:${k === "declined" ? "transparent;border:1.5px solid var(--line-2)" : SCOL[k]};border-radius:50%"></i>${t}</span>`).join("")}<span><i style="background:transparent;border:2.4px solid var(--accent);border-radius:50%;width:12px;height:12px"></i>bigger = picked by more teammates</span></div>`;
function skyTools(max) {
  return `<button class="sk-b" data-sky="out" aria-label="Zoom out" title="Zoom out"><svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
    <button class="sk-z" data-sky="reset" title="Reset the zoom">100%</button>
    <button class="sk-b" data-sky="in" aria-label="Zoom in" title="Zoom in"><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    ${max ? `<button class="sk-b sk-x" data-sky="min" aria-label="Close full screen" title="Close full screen"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`
      : `<button class="sk-b sk-max" data-sky="max" aria-label="Open the map full screen" title="Full screen"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>`}`;
}
const skyRoot = k => k === "max" ? $("sky-max") : $("mn-sky");
const skyOff = (st, svg) => { const a = st.getBoundingClientRect(), r = svg.getBoundingClientRect(); return { l: r.left - a.left + st.scrollLeft, t: r.top - a.top + st.scrollTop }; };
function skyLimits(k, st) {
  const vb = st.querySelector("svg.sky")?.viewBox?.baseVal, ar = vb && vb.height ? vb.width / vb.height : SKY_AR;
  const w = st.clientWidth, h = st.clientHeight, fitH = h * ar / w;
  return k === "max" ? { min: Math.min(1, fitH), max: Math.max(6, fitH * 3), start: Math.max(1, fitH) } : { min: 1, max: 6, start: 1 };
}
function skySet(k, z, fx = .5, fy = .5) {
  const root = skyRoot(k), st = root?.querySelector(".sky-stage"), svg = st?.querySelector("svg.sky"); if (!svg) return;
  const L = skyLimits(k, st); z = Math.min(Math.max(z, L.min), L.max);
  const W0 = svg.getBoundingClientRect().width || 1, H0 = svg.getBoundingClientRect().height || 1, o0 = skyOff(st, svg);
  const px = (st.scrollLeft + fx * st.clientWidth - o0.l) / W0, py = (st.scrollTop + fy * st.clientHeight - o0.t) / H0;
  SKY[k].z = z; svg.style.width = Math.round(st.clientWidth * z) + "px";
  const W1 = svg.getBoundingClientRect().width, H1 = svg.getBoundingClientRect().height, o1 = skyOff(st, svg);
  st.scrollLeft = px * W1 + o1.l - fx * st.clientWidth; st.scrollTop = py * H1 + o1.t - fy * st.clientHeight;
  skyLabel(k);
}
function skyLabel(k) {
  const root = skyRoot(k), st = root?.querySelector(".sky-stage"); if (!st) return;
  const L = skyLimits(k, st), z = SKY[k].z, zl = root.querySelector(".sk-z");
  if (zl) zl.textContent = Math.round(z / (k === "max" ? L.start : 1) * 100) + "%";
  const o = root.querySelector('[data-sky="out"]'), i = root.querySelector('[data-sky="in"]');
  if (o) o.disabled = z <= L.min + .001; if (i) i.disabled = z >= L.max - .001;
  root.classList.toggle("zoomed", z > L.min + .001);
}
function skyKeep(k) { const st = skyRoot(k)?.querySelector(".sky-stage"), svg = st?.querySelector("svg.sky"); if (!svg) return;
  const r = svg.getBoundingClientRect(), o = skyOff(st, svg); if (!r.width) return; SKY[k].cx = (st.scrollLeft + st.clientWidth / 2 - o.l) / r.width; SKY[k].cy = (st.scrollTop + st.clientHeight / 2 - o.t) / r.height; }
function skyRestore(k) {
  const root = skyRoot(k), st = root?.querySelector(".sky-stage"), svg = st?.querySelector("svg.sky"); if (!svg || !st.clientWidth) return;
  if (k === "card") st.style.height = Math.round(st.clientWidth / SKY_AR) + "px";
  const L = skyLimits(k, st); if (!SKY[k].z) SKY[k].z = L.start;
  SKY[k].z = Math.min(Math.max(SKY[k].z, L.min), L.max); svg.style.width = Math.round(st.clientWidth * SKY[k].z) + "px";
  const r = svg.getBoundingClientRect(), cx = SKY[k].cx ?? .5, cy = SKY[k].cy ?? .5, o = skyOff(st, svg);
  st.scrollLeft = cx * r.width + o.l - st.clientWidth / 2; st.scrollTop = cy * r.height + o.t - st.clientHeight / 2;
  skyLabel(k); skyWire(k);
}
function skyWire(k) {
  const st = skyRoot(k)?.querySelector(".sky-stage"); if (!st || st._wired) return; st._wired = true;
  st.addEventListener("scroll", () => skyKeep(k), { passive: true });
  let p0 = null;
  const mid = (a, b) => { const r = st.getBoundingClientRect(); return [((a.clientX + b.clientX) / 2 - r.left) / r.width, ((a.clientY + b.clientY) / 2 - r.top) / r.height]; };
  const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  st.addEventListener("touchstart", e => { if (e.touches.length === 2) p0 = { d: dist(e.touches[0], e.touches[1]), z: SKY[k].z }; }, { passive: true });
  st.addEventListener("touchmove", e => { if (e.touches.length !== 2 || !p0) return; e.preventDefault(); const [fx, fy] = mid(e.touches[0], e.touches[1]); skySet(k, p0.z * dist(e.touches[0], e.touches[1]) / p0.d, fx, fy); }, { passive: false });
  st.addEventListener("touchend", e => { if (e.touches.length < 2) p0 = null; }, { passive: true });
  st.addEventListener("wheel", e => { if (!e.ctrlKey) return; e.preventDefault(); const r = st.getBoundingClientRect(); skySet(k, SKY[k].z * Math.exp(-e.deltaY * .01), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  let drag = null;
  st.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, l: st.scrollLeft, t: st.scrollTop, moved: false }; });
  window.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; st.classList.add("grabbing"); st.scrollLeft = drag.l - dx; st.scrollTop = drag.t - dy; });
  window.addEventListener("pointerup", () => { if (!drag) return; const m = drag.moved; drag = null; st.classList.remove("grabbing"); if (m) { st._noClick = true; setTimeout(() => (st._noClick = false), 0); } });
  st.addEventListener("click", e => { if (st._noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
}
function skyMaxOpen() {
  skyMaxClose(true);
  const d = document.createElement("div"); d.id = "sky-max"; d.className = "sky-max"; d.dataset.skyroot = "max";
  d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Mentor network map, full screen");
  d.innerHTML = `<div class="sm-h"><div class="sm-t"><span class="eyebrow">Mentor Network</span><b>Team map</b></div><div class="sky-tools">${skyTools(true)}</div></div>
    <div class="sky-stage"></div><div class="sm-f">${skyLegend()}<p class="note">Pinch or use + and − to zoom, drag to move around. Tap a teammate to light up their network, the middle circle to show everyone, a dot to open that person.</p></div>`;
  document.body.appendChild(d); document.body.classList.add("sky-open");
  const st = d.querySelector(".sky-stage"); SKY.max.portrait = st.clientHeight > st.clientWidth * 1.1; st.innerHTML = skySVG({ portrait: SKY.max.portrait });
  SKY.max.z = 0; SKY.max.cx = .5; SKY.max.cy = .5; requestAnimationFrame(() => skyRestore("max"));
  d.querySelector('[data-sky="min"]').focus({ preventScroll: true });
}
function skyMaxClose(silent) { const d = $("sky-max"); if (!d) return; d.remove(); document.body.classList.remove("sky-open"); if (!silent) $("mn-sky")?.querySelector('[data-sky="max"]')?.focus({ preventScroll: true }); }
function skyMaxRedraw() { const st = $("sky-max")?.querySelector(".sky-stage"); if (!st) return; skyKeep("max"); const pt = st.clientHeight > st.clientWidth * 1.1; if (pt !== SKY.max.portrait) { SKY.max.portrait = pt; SKY.max.z = 0; SKY.max.cx = SKY.max.cy = .5; } st.innerHTML = skySVG({ portrait: pt }); requestAnimationFrame(() => skyRestore("max")); }

/* ---------- one compact row per person ---------- */
function mRow(m, opt = {}) {
  const ed = canEditM(), st = mStatus(m), pinned = opt.round && (MSRV.plan[opt.round] || []).includes(m.id);
  const tags = opt.why ? [`<span class="tag hl">${esc(opt.why)}</span>`] : mTags(m).slice(0, 2).map(t => `<span class="tag">${t}</span>`);
  return `<div class="mrow ${mUi2.flash === m.id ? "flash" : ""}" id="mr-${esc(opt.pre || "")}${esc(m.id)}">
    <span class="sdot" style="background:${["declined", "nofit"].includes(st) ? "transparent" : SCOL[st]};border-color:${SCOL[st]}" title="${MSTAT[st][0]}"></span>
    <span class="mr-n"><button class="mr-nb" data-mprof="${esc(m.id)}" title="Open ${esc(m.name)}'s profile">${esc(m.name)}</button><small>${esc(m.field || m.topics || "")}</small></span>
    <span class="mr-t">${tags.join("")}${m.scouts.length > 1 ? `<span class="grp" title="Picked by ${m.scouts.map(s => esc(TEAM.find(t => t.id === s)?.name || s)).join(", ")}">×${m.scouts.length}</span>` : ""}</span>
    <span class="mr-s">${ed ? `<select data-mset="${esc(m.id)}" aria-label="Status of ${esc(m.name)}">${M_ORDER.map(k => `<option value="${k}" ${st === k ? "selected" : ""}>${MSTAT[k][0]}</option>`).join("")}</select>` : mPill(m)}</span>
    <span class="mr-a"><button class="ib in ${m.url ? "" : "off"}" data-liquick="${esc(m.id)}" aria-label="LinkedIn of ${esc(m.name)}" title="${m.url ? "Open the LinkedIn page in the middle of the screen" : "No LinkedIn link in the sheet yet"}">in</button>${m.notes.length ? `<button class="ib" data-mnote aria-label="Teammates' notes" title="Teammates' notes">💬<b>${m.notes.length}</b></button>` : ""}${opt.round && ed ? `<button class="ib pin ${pinned ? "on" : ""}" data-pin="${esc(opt.round)}|${esc(m.id)}" title="${pinned ? "Remove from" : "Add to"} this project's shortlist" aria-pressed="${pinned}">${pinned ? "★" : "☆"}</button>` : ""}</span>
    <div class="mr-notes"><p class="mr-nh">Picked by ${m.scouts.map(s => `${pav(TEAM.find(t => t.id === s)?.name || s)}${esc(TEAM.find(t => t.id === s)?.name.split(" ")[0] || s)}`).join(" · ")}</p>
      ${m.notes.map(n => `<p><b>${esc((TEAM.find(t => t.id === n.by)?.name || n.by).split(" ")[0])}:</b> ${esc(n.t)}</p>`).join("")}${m.topics ? `<p><b>Topics:</b> ${esc(m.topics)}</p>` : ""}
      ${projFits(m).length ? `<p>${projFits(m).slice(0, 3).map(p => `<button class="tag hl" data-go="#mentors/${p.id}">Fits · ${esc(p.title)}</button>`).join(" ")}</p>` : ""}</div>
  </div>`;
}
function statusBar(list) {
  const c = {}; list.forEach(m => { const s = mStatus(m); c[s] = (c[s] || 0) + 1; });
  return `<span class="sbar" aria-hidden="true">${M_ORDER.filter(k => c[k]).map(k => `<i style="flex:${c[k]};background:${["declined", "nofit"].includes(k) ? "var(--line)" : k === "scouted" ? "var(--line-2)" : SCOL[k]}"></i>`).join("")}</span>`;
}

/* ---------- 3. team networks ---------- */
function mFilter(m) {
  const q = mUi2.q.trim().toLowerCase(), st = mStatus(m);
  const grp = { progress: ["shortlisted", "contacted", "nofeedback"], closed: ["declined", "nofit"], yes: ["accepted", "future"], multi: null };
  if (mUi2.st === "multi" && m.scouts.length < 2) return false;
  if (mUi2.st !== "all" && mUi2.st !== "multi" && !(grp[mUi2.st] || [mUi2.st]).includes(st)) return false;
  if (mUi2.tag && !mTags(m).includes(mUi2.tag)) return false;
  return !q || mText(m).includes(q);
}
const netToolbar = () => `<div class="at-bar">
  <div class="l"><div class="seg" role="group" aria-label="Status filter">${[["all", "All"], ["multi", "Picked by 2+"], ["yes", "Said yes"], ["progress", "In progress"], ["scouted", "Scouted"], ["closed", "Closed"]].map(([k, t]) => `<button data-mst="${k}" class="${mUi2.st === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <label class="search"><svg class="ic" viewBox="0 0 24 24" style="width:16px;height:16px"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="m-q" placeholder="Search a name, company, skill (ETAP, relay, solar…)" value="${esc(mUi2.q)}" aria-label="Search mentors"></label></div>
  <div class="l">${mUi2.tag ? `<button class="btn ghost sm" id="m-clear">${esc(mUi2.tag)} ✕</button>` : ""}<button class="btn ghost sm" data-allnets="1">Expand all</button><button class="btn ghost sm" data-allnets="0">Collapse all</button></div>
</div>`;
function netsHTML(opt = {}) {
  const filtering = mUi2.q.trim() || mUi2.st !== "all" || mUi2.tag;
  const blocks = SCOUT_IDS().map(id => {
    const t = TEAM.find(x => x.id === id), all = MENTORS.filter(m => m.scouts.includes(id) && (!opt.only || opt.only(m)));
    const list = all.filter(mFilter).sort(opt.sort || mSort);
    if (!all.length || (filtering && !list.length)) return "";
    const key = (opt.pre || "") + id, open = mUi2.open[key] ?? (filtering ? true : !!opt.openAll);
    const sh = all.filter(m => SHORT.includes(mStatus(m))).length, yes = all.filter(m => ["accepted", "future"].includes(mStatus(m))), multi = all.filter(m => m.scouts.length > 1).length;
    return `<section class="mnet ${open ? "open" : ""}">
      <button class="mnet-h" data-tnet="${key}" aria-expanded="${open}">
        ${avatar(t)}<span class="mnet-who"><b>${esc(t.name)}'s network</b><small>${esc(t.role)}${yes.length ? ` · brought in ${yes.map(m => esc(m.name.split(" ")[0])).join(", ")}` : ` · ${multi} shared with other teammates`}</small></span>
        <span class="mnet-nums"><span><b>${all.length}</b> people</span><span><b>${sh}</b> shortlisted</span><span><b>${yes.length}</b> yes</span></span>
        ${statusBar(all)}<svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      ${open ? `<div class="mnet-b">${list.map(m => mRow(m, { ...opt.row, pre: opt.pre, why: opt.why?.(m) })).join("") || `<div class="at-empty">No one here matches these filters.</div>`}</div>` : ""}
    </section>`;
  }).join("");
  return blocks || `<div class="at-empty">No one matches these filters.</div>`;
}
function renderMGrid() { const el = $("mnets"); if (!el) return; const r = mRoute && MROUNDS.find(x => x.id === mRoute); el.innerHTML = r ? netsHTML(poolOpts(r)) : netsHTML(); }
const poolOpts = r => ({ only: m => fitHits(m, r.p).length > 0, pre: r.id + "-", row: { round: r.id }, why: m => fitWhy(m, r.p), sort: (a, b) => mScore(b, r.p) - mScore(a, r.p) || mSort(a, b) });

/* ---------- funnel ---------- */
function funnelSVG(S) {
  const rows = [["Scouted", S.total], ["Picked by 2+", S.multi], ["Shortlisted", S.short], ["Contacted", S.contacted], ["Responded", S.responded], ["Said yes", S.accepted + S.future]];
  const W = 560, rh = 34, H = rows.length * rh + 4, lw = 104, max = S.total || 1;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mentor pipeline funnel">${rows.map(([k, v], i) => {
    const w = Math.max(4, (v / max) * (W - lw - 70)), y = i * rh + 4, pct = i && rows[i - 1][1] ? Math.round(v / rows[i - 1][1] * 100) : null;
    return `<text class="lbl" x="0" y="${y + 18}">${k}</text><rect x="${lw}" y="${y}" width="${w}" height="${rh - 10}" rx="6" fill="var(--accent)" opacity="${1 - i * .13}"/>
      <text class="val" x="${lw + w + 8}" y="${y + 17}">${v}${pct != null ? `<tspan class="lbl" dx="6">${pct}%</tspan>` : ""}</text>`; }).join("")}</svg>`;
}

/* ---------- 2. project cards ---------- */
function roundCard(r, plan) {
  const [st, cls] = RSTATE[r.state] || RSTATE.idea, who = (plan[r.id] || []).map(m => m.name), pins = (MSRV.plan[r.id] || []).length, pool = poolOf(r);
  const yes = pool.filter(m => ["accepted", "future"].includes(mStatus(m))).length;
  return `<button class="rcard st-${r.state === "approved" || r.state === "running" ? "next" : r.state}" data-go="#mentors/${r.id}">
    <span class="rc-top"><span class="pill ${cls}">${st}</span><span class="note">${esc(r.when)}</span></span>
    <b class="rc-t">${esc(r.title)}</b>
    <span class="tags">${r.tags.slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</span>
    <span class="rc-who">${who.slice(0, 3).map(n => `<span>${esc(n)}</span>`).join("")}</span>
    <span class="rc-f"><span class="note">${pins ? `${pins} on the shortlist` : `${pool.length} in the pool · 3 suggested`}${yes ? ` · ${yes} said yes` : ""}</span><span class="lnk">Open ›</span></span>
  </button>`;
}
function renderMentorIndex() {
  const S = mStats(), plan = matchPlan();
  const tagCount = MTAGS.map(([t]) => [t, MENTORS.filter(m => mTags(m).includes(t)).length]).filter(x => x[1]), tmax = Math.max(...tagCount.map(x => x[1]));
  const live = MROUNDS.filter(LIVE_R), rest = MROUNDS.filter(r => !LIVE_R(r)), served = MROUNDS.filter(r => (MSRV.plan[r.id] || []).length || poolOf(r).some(m => ["accepted", "future"].includes(mStatus(m)))).length;
  $("mv-body").innerHTML = `${MNEW.length ? `<button class="nm-bar" data-go="#mentors/new" type="button"><b>New mentors · ${MNEW.length}</b><span>waiting for the team lead before they join the main list</span><i>›</i></button>` : `<button class="nm-bar quiet" data-go="#mentors/new" type="button"><b>New mentors</b><span>newly added people wait here</span><i>›</i></button>`}
    <div class="pv-sec mn-hero">
      <div class="mn-l">
        <div class="eyebrow">The network so far</div>
        <p class="mn-big"><b>${SCOUT_IDS().length}</b> teammates found <b>${S.total}</b> people; <b>${S.multi}</b> were picked by more than one of us. <b>${S.contacted}</b> asked, <b>${S.responded}</b> answered, <b class="g">${S.accepted + S.future}</b> said yes.</p>
        <div class="mn-kpis">
          <div><span>Consensus</span><b>${Math.round(S.multi / (S.total || 1) * 100)}%</b></div>
          <div><span>Response rate</span><b>${S.contacted ? Math.round(S.responded / S.contacted * 100) + "%" : "—"}</b></div>
          <div><span>Projects with a shortlist</span><b>${served}<small> / ${MROUNDS.length}</small></b></div>
        </div>
        <p class="note">Tap a teammate on the map to open their network below, tap any dot to jump to that person, and tap Energy &amp; Electronics in the middle to show everyone again. Bigger dots were picked by more teammates; a dot sits with whoever found that person first. Use + and − to zoom, or ⤢ for full screen.</p>
        ${mUi2.hub ? `<button class="btn ghost sm" data-hubclear>Show everyone</button>` : ""}
      </div>
      <div class="mn-sky" id="mn-sky" data-skyroot="card"><div class="sky-tools">${skyTools(false)}</div><div class="sky-stage">${skySVG()}</div>${skyLegend()}</div>
    </div>
    <div class="pv-sec"><h4><span>Mentor search by project</span><span class="legend2">every project keeps its own page and shortlist</span></h4>
      <div class="rgrid">${live.map(r => roundCard(r, plan)).join("") || `<div class="empty"><span>No approved project yet.</span></div>`}</div>
      ${rest.length ? `<details class="mn-more prop-tog" ${mUi2.propOpen ? "open" : ""}><summary><span>Proposed &amp; ideas · ${rest.length}</span><span class="legend2" style="margin-left:auto;margin-right:10px">from the 1st proposals</span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="rgrid" style="margin-top:12px">${rest.map(r => roundCard(r, plan)).join("")}</div></details>` : ""}</div>
    <div class="pv-sec" id="nets-sec"><h4><span>Team networks</span><span class="legend2">open a network to see who is in it</span></h4>
      ${netToolbar()}<div id="mnets">${netsHTML()}</div>
      <p class="note" style="margin-top:10px">From <a class="lnk" href="https://docs.google.com/spreadsheets/d/${MENTOR_SHEET}/edit" target="_blank" rel="noopener">E&amp;E Team's Detailed Speakers File ↗</a>, one tab per teammate, merged by name. ${canEditM() ? "Change anyone's status with the menu on their row; the whole team sees it at once." : "Open your personal link once on this device to update statuses."}</p></div>
    <div class="pv-sec"><details class="mn-more"><summary><span>Pipeline &amp; expertise</span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="at-grid2" style="margin-top:14px">
        <div class="at-card at-chart"><h5><span>Pipeline</span><span>step-to-step conversion</span></h5>${funnelSVG(S)}</div>
        <div class="at-card"><h5><span>Expertise map</span><span>select to filter networks</span></h5>
          <div class="tagbars">${tagCount.map(([t, n]) => `<button data-mtag="${t}" class="${mUi2.tag === t ? "on" : ""}"><span>${t}</span><span class="b"><span style="width:${n / tmax * 100}%"></span></span><b>${n}</b></button>`).join("")}</div></div>
      </div>
      ${MSRV.log.length ? `<div class="at-card" style="margin-top:12px"><h5><span>Latest changes</span><span>who moved whom</span></h5><div class="gsteps">${MSRV.log.slice(0, 6).map(l => { const m = byId(l.id); return m ? `<div class="gstep" style="grid-template-columns:30px 1fr;padding:8px 10px">${pav(l.by)}<span><b style="font-size:13px">${esc(l.by.split(" ")[0])} ${l.pin ? (l.on ? "pinned" : "unpinned") : "moved"} ${esc(m.name)}</b><p>${l.pin ? esc(MROUNDS.find(r => r.id === l.pin)?.title || l.pin) : "→ " + MSTAT[l.st][0]} · ${new Date(l.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p></span></div>` : ""; }).join("")}</div></div>` : ""}</details></div>`;
  requestAnimationFrame(() => skyRestore("card"));
}

/* ---------- one page per project ---------- */
function rTabs(r, active) {
  return `<nav class="ptabs" aria-label="Mentor search sections"><button data-go="#mentors" class="back">‹ All projects</button>${[["overview", "Shortlist"], ["lineup", "Line-up"], ["pool", "Candidate pool"], ["sourcing", "Sourcing"]].map(([k, t]) => `<button class="${active === k ? "on" : ""}" data-rtab="${k}">${t}</button>`).join("")}</nav>`;
}
function renderRound(id) {
  const r = MROUNDS.find(x => x.id === id); if (!r) return renderMentorIndex();
  const tab = mUi2.tab[id] || "overview", [st, cls] = RSTATE[r.state] || RSTATE.idea, pool = poolOf(r), pins = (MSRV.plan[r.id] || []).map(byId).filter(Boolean), plan = matchPlan(), ed = canEditM();
  const head = `<div class="pv-sec r-head"><div><div class="eyebrow">Mentor search · <span class="pill ${cls}">${st}</span></div><p class="note">${esc(r.when)} · ${esc(r.blurb)}</p></div><a class="btn ghost sm" data-go="${r.go}">Open project ›</a></div>`;
  let body = "";
  if (tab === "overview") {
    const cov = (r.p.fit || []).map(k => [k, MENTORS.filter(m => mText(m).includes(k)).length, MENTORS.filter(m => mText(m).includes(k) && ["accepted", "future"].includes(mStatus(m))).length]).filter(x => x[1]).slice(0, 8), cmax = Math.max(1, ...cov.map(x => x[1]));
    body = `<div class="pv-sec"><div class="at-top">
        <div class="at-kpi hl"><div class="k">Pool</div><div class="v">${pool.length}</div><div class="d">people with a matching skill</div></div>
        <div class="at-kpi"><div class="k">Shortlist</div><div class="v">${pins.length}</div><div class="d">${pins.length ? "pinned by the team" : ed ? "pin people with ☆" : "suggestions below"}</div></div>
        <div class="at-kpi"><div class="k">Contacted</div><div class="v">${pool.filter(m => CONTACTED.includes(mStatus(m))).length}</div><div class="d">${pool.filter(m => RESPONDED.includes(mStatus(m))).length} replied</div></div>
        <div class="at-kpi"><div class="k">Said yes</div><div class="v">${pool.filter(m => ["accepted", "future"].includes(mStatus(m))).length}</div><div class="d">${r.p.sessions ? r.p.sessions + " session" + (r.p.sessions > 1 ? "s" : "") + " to cover" : "speakers wanted"}</div></div></div></div>
      <div class="pv-sec"><h4><span>${pins.length ? "Shortlist" : "Suggested mentors"}</span><span class="legend2">${pins.length ? "pinned for this project" : "ranked by skill fit, past replies and how many teammates picked them"}</span></h4>
        <div class="sugg">${(pins.length ? pins : plan[r.id] || []).map((m, i) => `<div class="sg"><span class="sg-n">${i + 1}</span>${mRow(m, { round: r.id, pre: "o", why: fitWhy(m, r.p) })}</div>`).join("") || `<div class="empty"><span>No one in the network matches this project's skills yet.</span></div>`}</div>
        ${ed ? `<p class="note" style="margin-top:10px">${pins.length ? "★ removes someone. Add more from the candidate pool." : "Pin people with ☆ (here or in the candidate pool) to build this project's own shortlist; it then replaces the suggestions everywhere in the hub."}</p>` : ""}</div>
      <div class="pv-sec"><h4><span>Skill coverage</span><span class="legend2">people in the network · said yes</span></h4>
        <div class="tagbars">${cov.map(([t, n, y]) => `<div class="tb-r"><span>${esc(t)}</span><span class="b"><span style="width:${n / cmax * 100}%"></span></span><b>${n}</b><b class="g">${y}</b></div>`).join("")}</div>
        ${cov.some(([, n]) => n < 2) || cov.every(([, , y]) => !y) ? `<p class="note" style="margin-top:10px">${cov.every(([, , y]) => !y) ? "Nobody in this pool has said yes yet: start outreach with the top of the shortlist." : ""} ${cov.filter(([, n]) => n < 2).length ? `Thin spots: <b>${cov.filter(([, n]) => n < 2).map(x => esc(x[0])).join(", ")}</b>. Scout a few more people with these skills.` : ""}</p>` : ""}</div>`;
  }
  if (tab === "lineup") {
    const ag = r.p.agenda || [], list = pins.length ? pins : plan[r.id] || [];
    body = `<div class="pv-sec"><h4><span>Who could lead each part</span><span class="legend2">from the proposal's agenda · best fit per part</span></h4>
      <div class="tl-m">${(ag.length ? ag : [["Whole session", r.blurb]]).map(([t, d], i) => { const words = (t + " " + d).toLowerCase(), fit = pool.map(m => [m, mScore(m, r.p) + (r.p.fit || []).filter(k => words.includes(k) && mText(m).includes(k)).length * 3]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
        const pick = fit.find(m => list.includes(m)) || fit[0];
        return `<div class="tlm"><span class="mk s-${pick ? "A" : "N"}">${i + 1}</span><div><div class="note"><b>${esc(t)}</b>${d ? " · " + esc(d) : ""}</div>
          ${pick ? `<div class="tlm-p"><span class="av" style="--c:var(--accent)">${esc(initials(pick.name))}</span><span><b>${pick.url ? `<a href="${esc(pick.url)}" target="_blank" rel="noopener">${esc(pick.name)} ↗</a>` : esc(pick.name)}</b><small>${esc(pick.field || "")} · ${MSTAT[mStatus(pick)][0]}</small></span></div>` : `<p class="note">No one in the network fits this part yet.</p>`}</div></div>`; }).join("")}</div>
      <p class="note" style="margin-top:12px">A suggestion, not a booking: it changes as statuses move. Mark people Accepted on their row once they confirm.</p></div>`;
  }
  if (tab === "pool") body = `<div class="pv-sec"><h4><span>Candidate pool</span><span class="legend2">${pool.length} people matching ${esc((r.p.fit || []).slice(0, 4).join(", "))}…, grouped by whose network they came from</span></h4>
      ${netToolbar()}<div id="mnets">${netsHTML(poolOpts(r))}</div></div>`;
  if (tab === "sourcing") {
    const rows = SCOUT_IDS().map(id => ({ t: TEAM.find(x => x.id === id), sc: pool.filter(m => m.scouts.includes(id)), pn: pins.filter(m => m.scouts.includes(id)), y: pool.filter(m => m.scouts.includes(id) && ["accepted", "future"].includes(mStatus(m))) })), mx = Math.max(1, ...rows.map(x => x.sc.length));
    body = `<div class="pv-sec"><h4><span>Whose network covers this project</span><span class="legend2"><span><i style="background:var(--line-2)"></i>in the pool</span><span><i style="background:var(--accent)"></i>on the shortlist</span><span><i style="background:#1f9d55"></i>said yes</span></span></h4>
      <div class="src">${rows.map(x => `<div class="src-r">${avatar(x.t)}<span class="src-n"><b>${esc(x.t.name)}</b><small>${x.sc.slice(0, 3).map(m => esc(m.name.split(" ")[0])).join(", ") || "—"}</small></span>
        <span class="src-b"><i style="width:${x.sc.length / mx * 100}%;background:var(--line-2)"></i><i style="width:${x.pn.length / mx * 100}%;background:var(--accent)"></i><i style="width:${x.y.length / mx * 100}%;background:#1f9d55"></i></span>
        <span class="src-v">${x.sc.length} · ${x.pn.length} · ${x.y.length}</span></div>`).join("")}</div>
      <p class="note" style="margin-top:12px">${(() => { const top = [...rows].sort((a, b) => b.sc.length - a.sc.length)[0]; return top && top.sc.length ? `${esc(top.t.name.split(" ")[0])}'s network holds the most people for this project (${top.sc.length}); they are the natural first contact for outreach.` : "Nobody's network covers this project yet."; })()}</p></div>`;
  }
  $("mv-body").innerHTML = rTabs(r, tab) + head + body;
}
function renderMentors(sub) {
  if (sub !== undefined) mRoute = sub === "new" ? "new" : sub && MROUNDS.some(r => r.id === sub) ? sub : null;
  mRoute === "new" ? renderNewMentors() : mRoute ? renderRound(mRoute) : renderMentorIndex();
  $("mv-h").textContent = mRoute === "new" ? "New mentors" : mRoute ? MROUNDS.find(r => r.id === mRoute)?.title || "Mentor Network" : "Mentor Network";
  $("mentor-view").querySelector(".sheet-h .eyebrow").textContent = mRoute === "new" ? "Mentor Network · Waiting list" : mRoute ? "Mentor Network · Project" : "Team · Network";
}
function jumpTo(id) {
  const m = byId(id); if (!m) return;
  if (mRoute) { mRoute = null; history.replaceState(null, "", location.pathname + location.search + "#mentors"); renderMentors(""); }
  mUi2.open[m.scouts[0]] = true; mUi2.flash = id; mUi2.hub = m.scouts[0];
  renderMentorIndex();
  setTimeout(() => { const el = document.getElementById("mr-" + id); el?.scrollIntoView({ behavior: "smooth", block: "center" }); el?.classList.add("show"); }, 60);
  setTimeout(() => { mUi2.flash = null; document.getElementById("mr-" + id)?.classList.remove("flash"); }, 2200);
}

/* ---------- events ---------- */
$("mentor-view").addEventListener("click", e => {
  if (e.target.closest("[data-sky]")) return;
  const hub = e.target.closest("[data-hub]"); if (hub && !e.target.closest("#sky-max")) { const id = hub.dataset.hub; mUi2.hub = mUi2.hub === id ? null : id; if (mUi2.hub) mUi2.open[id] = true; skyKeep("card"); renderMentorIndex(); if (mUi2.hub) setTimeout(() => $("nets-sec")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); return; }
  if (e.target.closest("[data-hubclear]")) { mUi2.hub = null; skyKeep("card"); return renderMentorIndex(); }
  const dot = e.target.closest("[data-mdot]"); if (dot) return jumpTo(dot.dataset.mdot);
  const tn = e.target.closest("[data-tnet]"); if (tn) { mUi2.open[tn.dataset.tnet] = !tn.closest(".mnet").classList.contains("open"); return renderMGrid(); }
  const all = e.target.closest("[data-allnets]"); if (all) { const v = all.dataset.allnets === "1", pre = mRoute ? mRoute + "-" : ""; SCOUT_IDS().forEach(id => (mUi2.open[pre + id] = v)); return renderMGrid(); }
  const rt = e.target.closest("[data-rtab]"); if (rt) { mUi2.tab[mRoute] = rt.dataset.rtab; renderRound(mRoute); scrollTo(0, 0); return; }
  const pf = e.target.closest("[data-mprof]"); if (pf) { mProfOpen(pf.dataset.mprof); return; }
  const nt = e.target.closest("[data-mnote]"); if (nt) { nt.closest(".mrow").classList.toggle("show"); return; }
  const pin = e.target.closest("[data-pin]"); if (pin) { const [p, id] = pin.dataset.pin.split("|"); mDo({ action: "pin", p, id }); return; }
  const tg = e.target.closest("[data-mtag]"); if (tg) { mUi2.tag = mUi2.tag === tg.dataset.mtag ? null : tg.dataset.mtag; renderMentorIndex(); setTimeout(() => $("nets-sec")?.scrollIntoView({ behavior: "smooth" }), 80); return; }
  const st = e.target.closest("[data-mst]"); if (st) { mUi2.st = st.dataset.mst; document.querySelectorAll("[data-mst]").forEach(b => b.classList.toggle("on", b === st)); return renderMGrid(); }
  if (e.target.closest("#m-clear")) { mUi2.tag = null; return renderMentors(); }
  const pt = e.target.closest(".prop-tog > summary"); if (pt) setTimeout(() => (mUi2.propOpen = pt.parentElement.open), 0);
});
$("mentor-view").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-hub],[data-mdot],[data-hubclear]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
$("mentor-view").addEventListener("input", e => { if (e.target.id === "m-q") { mUi2.q = e.target.value; renderMGrid(); } });
$("mentor-view").addEventListener("change", e => { const s = e.target.closest("[data-mset]"); if (!s) return; MSRV.status[s.dataset.mset] = s.value; mDo({ action: "status", id: s.dataset.mset, st: s.value }); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-sky]"); if (!b) return;
  const k = b.closest("[data-skyroot]")?.dataset.skyroot; if (!k) return;
  e.stopPropagation();
  const a = b.dataset.sky, st = skyRoot(k).querySelector(".sky-stage");
  if (a === "in") skySet(k, SKY[k].z * 1.5); else if (a === "out") skySet(k, SKY[k].z / 1.5);
  else if (a === "reset") { const L = skyLimits(k, st); SKY[k].cx = SKY[k].cy = .5; SKY[k].z = L.start; skyRestore(k); }
  else if (a === "max") skyMaxOpen(); else if (a === "min") skyMaxClose();
}, true);
document.addEventListener("click", e => {
  const d = $("sky-max"); if (!d || !d.contains(e.target)) return;
  const hub = e.target.closest("[data-hub]"); if (hub) { const id = hub.dataset.hub; mUi2.hub = mUi2.hub === id ? null : id; if (mUi2.hub) mUi2.open[id] = true; renderMentorIndex(); skyMaxRedraw(); return; }
  if (e.target.closest("[data-hubclear]")) { mUi2.hub = null; renderMentorIndex(); skyMaxRedraw(); return; }
  const dot = e.target.closest("[data-mdot]"); if (dot) { skyMaxClose(true); jumpTo(dot.dataset.mdot); }
});
document.addEventListener("keydown", e => { if (e.key !== "Escape" || !$("sky-max")) return; e.stopImmediatePropagation(); skyMaxClose(); }, true);
window.addEventListener("resize", () => requestAnimationFrame(() => { if ($("mn-sky")) skyRestore("card"); if ($("sky-max")) skyMaxRedraw(); }));
new MutationObserver(() => { if ($("mentor-view").hidden) skyMaxClose(true); }).observe($("mentor-view"), { attributes: true, attributeFilter: ["hidden"] });

/* ---------- profile panel: everything the hub knows about one person, with LinkedIn one click away ---------- */
const liHandle = u => decodeURIComponent((u.match(/linkedin\.com\/in\/([^/?#]+)/) || [])[1] || "");
let LI = null;
function liOpen(u, name) {
  /* LinkedIn refuses to be shown inside any other website, so the page itself opens in its own window,
     centred over the hub; the hub dims behind it until that window is closed */
  const aw = screen.availWidth, ah = screen.availHeight, w = Math.round(Math.min(1180, aw * .74)), h = Math.round(ah * .86);
  const l = Math.round((screen.availLeft || 0) + (aw - w) / 2), t = Math.round((screen.availTop || 0) + (ah - h) / 2);
  const win = window.open(u, "ee-linkedin", `popup=yes,width=${w},height=${h},left=${l},top=${t}`);
  liShade(u, name, !!win); if (!win) return;
  try { win.focus(); } catch (e) {}
  clearInterval(LI?.t); LI = { win, t: setInterval(() => { if (!LI?.win || LI.win.closed) liDone(); }, 400) };
}
function liShade(u, name, ok) {
  $("li-shade")?.remove();
  const d = document.createElement("div"); d.id = "li-shade"; d.className = "li-shade";
  d.innerHTML = `<div class="li-card" role="dialog" aria-modal="true"><span class="mp-in">in</span>
    <b>${ok ? `${esc(name || "LinkedIn")} is open` : "Your browser blocked the window"}</b>
    <p>${ok ? "The LinkedIn profile is open in its own window in the middle of the screen. Close it, or press the button below, to come back here." : "Allow pop-ups for this site once (the icon at the right of the address bar), then press View on LinkedIn again."}</p>
    <div class="row">${ok ? `<button class="btn sm" data-lifocus>Show LinkedIn again</button>` : `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">Open in a tab instead</a>`}<button class="btn ghost sm" data-lidone>Back to the hub</button></div></div>`;
  document.body.appendChild(d);
}
function liDone() { clearInterval(LI?.t); try { LI?.win && !LI.win.closed && LI.win.close(); } catch (e) {} LI = null; $("li-shade")?.remove(); }
document.addEventListener("click", e => {
  if (e.target.closest("[data-lidone]") || e.target.id === "li-shade") { liDone(); return; }
  if (e.target.closest("[data-lifocus]")) { try { LI?.win?.focus(); } catch (x) {} return; }
  const q = e.target.closest("[data-liquick]"); if (q) { const m = byId(q.dataset.liquick); if (m?.url) liOpen(m.url, m.name); else mProfOpen(q.dataset.liquick); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("li-shade")) { e.stopImmediatePropagation(); liDone(); } }, true);
function mProfHTML(m) {
  const st = mStatus(m), ed = canEditM(), hist = MSRV.log.filter(l => l.id === m.id), fits = projFits(m), plan = Object.entries(MSRV.plan).filter(([, l]) => l.includes(m.id)).map(([p]) => MROUNDS.find(r => r.id === p)).filter(Boolean);
  return `<div class="mp-card" role="dialog" aria-modal="true" aria-labelledby="mp-n">
    <div class="mp-head"><button class="x" data-mpclose aria-label="Close">✕</button>
      <span class="mp-av">${esc(initials(m.name))}</span>
      <div><div class="eyebrow">Mentor Network · profile</div><h3 id="mp-n">${esc(m.name)}</h3><p>${esc(m.field || "")}</p></div></div>
    <div class="mp-li">${m.url ? `<span class="mp-in">in</span><span class="mp-lh"><b>linkedin.com/in/${esc(liHandle(m.url))}</b><small>from the Speakers File</small></span>
        <button class="btn sm" data-liopen="${esc(m.url)}">View on LinkedIn</button><button class="btn ghost sm" data-licopy="${esc(m.url)}">Copy link</button>`
      : `<span class="mp-in off">in</span><span class="mp-lh"><b>No LinkedIn link yet</b><small>add it in the Speakers File and it shows up here</small></span>`}</div>
    <div class="mp-body">
      <div class="mp-row"><span class="k">Status</span>${ed ? `<select data-mset="${esc(m.id)}">${M_ORDER.map(k => `<option value="${k}" ${st === k ? "selected" : ""}>${MSTAT[k][0]}</option>`).join("")}</select>` : mPill(m)}</div>
      <div class="mp-row"><span class="k">Picked by</span><span class="mp-who">${m.scouts.map(s => { const t = TEAM.find(x => x.id === s); return `${pav(t?.name || s)}<span>${esc(t?.name || s)}</span>`; }).join("")}</span></div>
      ${mTags(m).length ? `<div class="mp-row"><span class="k">Expertise</span><span class="tags">${mTags(m).map(t => `<span class="tag">${t}</span>`).join("")}</span></div>` : ""}
      ${m.topics ? `<div class="mp-row"><span class="k">Topics</span><span>${esc(m.topics)}</span></div>` : ""}
      <div class="mp-sec"><h5>What teammates wrote</h5>${m.notes.map(n => `<div class="mp-note">${pav(TEAM.find(t => t.id === n.by)?.name || n.by)}<p><b>${esc((TEAM.find(t => t.id === n.by)?.name || n.by).split(" ")[0])}</b>${esc(n.t)}</p></div>`).join("") || `<p class="note">No notes yet.</p>`}</div>
      ${fits.length ? `<div class="mp-sec"><h5>Fits these projects</h5><div class="tags">${fits.slice(0, 5).map(p => `<button class="tag hl" data-go="#mentors/${p.id}" data-mpclose>${esc(p.title)}${plan.some(r => r.id === p.id) ? " ★" : ""}</button>`).join("")}</div></div>` : ""}
      ${hist.length ? `<div class="mp-sec"><h5>History</h5>${hist.slice(0, 6).map(l => `<p class="note">${new Date(l.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${esc(l.by.split(" ")[0])} ${l.pin ? (l.on ? "pinned for " : "unpinned from ") + esc(MROUNDS.find(r => r.id === l.pin)?.title || l.pin) : "→ " + MSTAT[l.st][0]}</p>`).join("")}</div>` : ""}
      <p class="note mp-why">LinkedIn does not let any other website show its pages inside it, so "View on LinkedIn" opens the profile in its own window in the middle of the screen, over the hub. Close it to come back.</p>
    </div></div>`;
}
function mProfOpen(id) {
  const m = byId(id); if (!m) return; mProfClose();
  const d = document.createElement("div"); d.id = "mprof"; d.className = "mprof"; d.innerHTML = mProfHTML(m); d.dataset.mid = id;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("on")); d.querySelector("[data-mpclose]").focus({ preventScroll: true });
}
function mProfClose() { const d = $("mprof"); if (!d) return; d.remove(); }
document.addEventListener("click", e => {
  const d = $("mprof"); if (!d) return;
  if (e.target === d || e.target.closest("[data-mpclose]")) { mProfClose(); return; }
  const o = e.target.closest("[data-liopen]"); if (o) { liOpen(o.dataset.liopen, byId(d.dataset.mid)?.name); return; }
  const c = e.target.closest("[data-licopy]"); if (c) { navigator.clipboard?.writeText(c.dataset.licopy); c.textContent = "Copied ✓"; setTimeout(() => (c.textContent = "Copy link"), 1500); }
});
document.addEventListener("change", e => { const s = e.target.closest("#mprof [data-mset]"); if (!s) return; MSRV.status[s.dataset.mset] = s.value; mDo({ action: "status", id: s.dataset.mset, st: s.value }).then(() => { const d = $("mprof"); if (d) d.innerHTML = mProfHTML(byId(d.dataset.mid)); }); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("mprof")) { e.stopImmediatePropagation(); mProfClose(); } }, true);

renderMentorHome(); mLoad();
if (location.hash.startsWith("#mentors")) renderMentors(location.hash.split("/")[1] || "");

/* ---------- Add mentor: one roomy window ---------- */
const AM = { open: false, err: "", busy: false };
const amBtn = () => `<button class="app-btn up-btn am-btn" data-amopen type="button"><span class="app-ic up-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span><b>Add mentor</b><small>Name, LinkedIn, note</small></span><i aria-hidden="true">+</i></button>`;
function amRender() {
  let root = document.getElementById("am-root"); if (!root) { root = document.createElement("div"); root.id = "am-root"; document.body.appendChild(root); }
  if (!AM.open) { root.innerHTML = ""; return; }
  const me = TEAM.find(t => t.name === ME)?.id;
  const f = (id, label, ph, extra = "") => `<label class="am-f ${extra}"><span>${label}</span><input id="am-${id}" placeholder="${ph}" autocomplete="off"></label>`;
  root.innerHTML = `<div class="up-back" data-amclose></div><div class="up-box am-box" role="dialog" aria-modal="true" aria-label="Add a mentor">
    <div class="up-h"><div><div class="eyebrow">Mentor network</div><h3>Add a mentor</h3></div><button class="x" data-amclose aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <p class="note">Only four things. The person waits in “New mentors” until Hüseyn moves them to the main list.</p>
    <div class="am-sec"><div class="am-g">${f("name", "Full name *", "e.g. Aysel Mammadova", "wide")}${f("url", "LinkedIn link", "https://www.linkedin.com/in/…", "wide")}</div></div>
    <div class="am-sec"><h5>Added by</h5><div class="am-chips">${TEAM.map(t => `<label class="am-chip"><input type="checkbox" value="${t.id}" ${t.id === me ? "checked" : ""}><span>${esc(t.name.split(" ")[0])}${TEAM.filter(x => x.name.split(" ")[0] === t.name.split(" ")[0]).length > 1 ? " " + esc(t.name.split(" ")[1][0]) + "." : ""}</span></label>`).join("")}</div></div>
    <label class="am-f wide"><span>Your note: what they can give</span><textarea id="am-note" rows="4" placeholder="Experience, tools, topics they could teach or help with."></textarea></label>
    ${AM.err ? `<div class="up-note warn">${esc(AM.err)}</div>` : ""}
    <div class="am-act"><button class="btn ghost" data-amclose type="button">Cancel</button><button class="btn" data-amsave type="button" ${AM.busy ? "disabled" : ""}>${AM.busy ? "Saving…" : "Add to New mentors"}</button></div></div>`;
  setTimeout(() => document.getElementById("am-name")?.focus(), 30);
}
async function amSave() {
  const v = id => (document.getElementById("am-" + id)?.value || "").trim();
  const m = { name: v("name"), url: v("url"), note: (document.getElementById("am-note")?.value || "").trim(), scouts: [...document.querySelectorAll(".am-chip input:checked")].map(x => x.value) };
  if (m.name.length < 3) { AM.err = "Please write the mentor's full name."; amRender(); return; }
  if (!canEditM()) { AM.err = "Pick your name first (top right), then you can add a mentor."; amRender(); return; }
  AM.busy = true; AM.err = ""; amRender();
  const ok = await mDo({ action: "add", m, quiet: true });
  AM.busy = false;
  if (ok) { AM.open = false; amRender(); location.hash = "#mentors/new"; }
  else { AM.err = MSRV.err || "Could not save"; amRender(); }
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-amopen]")) { AM.open = true; AM.err = ""; amRender(); return; }
  if (e.target.closest("[data-amclose]")) { AM.open = false; amRender(); return; }
  if (e.target.closest("[data-amsave]")) amSave();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && AM.open) { AM.open = false; amRender(); } });

/* ---------- New mentors: a waiting room; people stay here until the team lead moves them to the main list ---------- */
function isLead() { return typeof ME !== "undefined" && ME === "Hüseyn Amanatov"; }
function newCard(m) {
  const by = m.scouts.map(id => TEAM.find(t => t.id === id)?.name || id).join(", "), note = m.notes[0]?.t || "";
  return `<div class="nm-c"><div class="nm-h"><span class="av" style="--c:var(--accent)">${esc(initials(m.name))}</span><span><b>${esc(m.name)}</b><small>Added by ${esc(by)}${m.at ? " · " + new Date(m.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""}</small></span></div>
    <div class="nm-r"><span class="k">LinkedIn</span>${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.url.replace(/^https:\/\/(www\.)?/, ""))} ↗</a>` : `<i>not added</i>`}</div>
    <div class="nm-r"><span class="k">What they can give</span><span>${note ? esc(note) : "<i>no note</i>"}</span></div>
    <div class="nm-a"><button class="btn ghost" data-mprof="${esc(m.id)}" type="button">Open profile</button>${isLead() ? `<button class="btn" data-nmgo="${esc(m.id)}" type="button">Move to main list</button><button class="btn ghost" data-nmdrop="${esc(m.id)}" type="button">Remove</button>` : ""}</div></div>`;
}
function renderNewMentors() {
  $("mv-body").innerHTML = `<nav class="ptabs"><button class="back" data-go="#mentors">‹ Mentor Network</button></nav>
    <div class="pv-sec"><h4><span>New mentors · ${MNEW.length}</span><span class="legend2">kept apart from the main list, map and counts</span></h4>
      <p class="note">Everyone added with “Add mentor” lands here first and stays until the team lead says so. ${isLead() ? "Use “Move to main list” when someone is ready." : "Hüseyn moves people to the main list."}</p>
      ${MNEW.length ? `<div class="nm-g">${MNEW.map(newCard).join("")}</div>` : `<div class="empty"><b>Nobody waiting</b><span>People you add with “Add mentor” will appear here.</span></div>`}</div>`;
}
$("mentor-view").addEventListener("click", async e => {
  const g = e.target.closest("[data-nmgo]"), d = e.target.closest("[data-nmdrop]");
  if (g) { if (await mDo({ action: "promote", id: g.dataset.nmgo })) renderMentors(); return; }
  if (d && confirm("Remove this person from the waiting list?")) { if (await mDo({ action: "drop", id: d.dataset.nmdrop })) renderMentors(); }
});
