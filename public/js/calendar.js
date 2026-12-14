// Calendar, ported from the AI & Mechatronics Hub: month grid, agenda, day panel, add/change/delete for the team lead.
// Built-in events come from EVENTS (data.js); the lead's own events live in Redis (/api/notices?events=1).
const CX_PROJ = (() => {
  const o = { team: { l: "Energy Electronics team", s: "E&E team", c: "#00629b" }, chapter: { l: "IEEE ASOIU Student Branch", s: "Branch", c: "#f97316" } };
  const cols = ["#8b5cf6", "#14b8a6", "#e6408f", "#20b25a", "#f2a516"];
  (typeof PROJECTS !== "undefined" ? PROJECTS : []).filter(p => !p.sample).forEach((p, i) => (o[p.id] = { l: p.title, s: p.title.length > 16 ? p.title.slice(0, 15) + "…" : p.title, c: cols[i % cols.length] }));
  o.other = { l: "Other", s: "Other", c: "#64748b" }; return o;
})();
const CX_KIND = { session: "Session", deadline: "Deadline", registration: "Registration", meeting: "Team meeting", event: "Event", memory: "Memory", note: "Note" };
const CX_ICON = { session: "★", deadline: "⏳", registration: "📝", meeting: "👥", event: "📍", memory: "📸", note: "✎" };
const CXDB = {};
const cxUi = { y: 0, m: 0, view: "month", hide: {}, open: {}, day: null, edit: null, loaded: false, err: "" };
const cIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const cD = iso => new Date(iso + "T12:00:00");
const cAdd = (iso, n) => { const d = cD(iso); d.setDate(d.getDate() + n); return cIso(d); };
const cToday = () => cIso(new Date());
const cFmt = (iso, o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => cD(iso).toLocaleDateString("en-GB", o);
const cCol = e => (CX_PROJ[e.proj] || CX_PROJ.other).c;
{ const t = new Date(); cxUi.y = t.getFullYear(); cxUi.m = t.getMonth(); }
const cxOwner = () => typeof ME !== "undefined" && ME === OWNER_NAME && !!myCode();

function cxBuiltIn() { return EVENTS.map((e, i) => ({ id: "b" + i, date: e.date, end: e.end, time: e.time, kind: e.kind || "event", proj: e.proj || "chapter", title: e.title, note: e.note || "", builtin: true })); }
function cxAll() {
  const own = Object.entries(CXDB).map(([id, v]) => ({ id, ...v, own: true }));
  return [...cxBuiltIn(), ...own].filter(e => !cxUi.hide[e.proj in CX_PROJ ? e.proj : "other"]).sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
}
const cxOn = (iso, all = cxAll()) => all.filter(e => e.date === iso || (e.end && e.date <= iso && iso <= e.end));
const cxNext = (all = cxAll()) => all.filter(e => (e.end || e.date) >= cToday()).sort((a, b) => a.date.localeCompare(b.date))[0];
function cIn(e) { const d = Math.round((cD(e.date) - cD(cToday())) / 864e5); return d === 0 ? "today" : d === 1 ? "tomorrow" : d > 1 ? `in ${d} days` : d === -1 ? "yesterday" : `${-d} days ago`; }

function cxGrid() {
  const all = cxAll(), first = new Date(cxUi.y, cxUi.m, 1, 12), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const today = cToday(), cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const iso = cIso(d), out = d.getMonth() !== cxUi.m;
    if (i >= 35 && out && cells.length >= 35) break;
    const evs = cxOn(iso, all), ses = evs.find(e => e.kind === "session");
    const cls = ["cd", out ? "out" : "", iso === today ? "today" : "", ses ? "ses" : "", ses && iso < today ? "past" : "", iso === cxUi.day ? "sel" : "", evs.some(e => e.kind === "deadline") ? "dl" : ""].filter(Boolean).join(" ");
    cells.push(`<button class="${cls}" data-cday="${iso}" style="${ses ? `--pc:${cCol(ses)}` : ""}" aria-label="${cFmt(iso)}${evs.length ? ", " + evs.length + " event" + (evs.length > 1 ? "s" : "") : ""}">
      ${ses ? `<span class="cd-glow"></span>` : ""}<span class="cd-n">${d.getDate()}</span>
      <span class="cd-ev">${evs.slice(0, 2).map(e => `<i style="--ec:${cCol(e)}" class="k-${e.kind}">${esc(e.title)}</i>`).join("")}${evs.length > 2 ? `<b>+${evs.length - 2}</b>` : ""}</span>
      ${evs.length ? `<span class="cd-dots">${evs.slice(0, 4).map(e => `<i style="background:${cCol(e)}"></i>`).join("")}</span>` : ""}</button>`);
  }
  return `<div class="cgrid"><div class="cwd">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(w => `<span>${w}</span>`).join("")}</div><div class="cdays">${cells.join("")}</div></div>`;
}
function cxAgenda() {
  const all = cxAll(), by = {}; all.forEach(e => (by[e.date.slice(0, 7)] ||= []).push(e));
  const nowM = cToday().slice(0, 7), ks = Object.keys(by), keys = [...ks.filter(k => k >= nowM).sort(), ...ks.filter(k => k < nowM).sort().reverse()];
  return keys.map(k => { const open = cxUi.open[k] ?? k >= nowM, d = new Date(k + "-15T12:00:00");
    return `<section class="mnet ${open ? "open" : ""}"><button class="mnet-h" data-ctog="${k}" aria-expanded="${open}"><span class="mnet-who"><b>${d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><small>${by[k].length} event${by[k].length > 1 ? "s" : ""}${k < nowM ? " · memories" : k === nowM ? " · this month" : ""}</small></span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
      ${open ? `<div class="mnet-b cag">${by[k].map(e => `<button class="cag-r" data-cday="${e.date}" style="--pc:${cCol(e)}"><span class="cag-d"><b>${cD(e.date).getDate()}</b><small>${cD(e.date).toLocaleDateString("en-GB", { weekday: "short" })}</small></span><span class="cag-t"><b>${CX_ICON[e.kind] || "•"} ${esc(e.title)}</b><small>${esc(CX_PROJ[e.proj]?.l || "Other")}${e.time ? " · " + esc(e.time) : ""}${e.end ? " · until " + cFmt(e.end, { day: "numeric", month: "short" }) : ""}</small></span><span class="cag-in">${cIn(e)}</span></button>`).join("")}</div>` : ""}</section>`; }).join("") || `<p class="note">Nothing in the calendar yet.</p>`;
}
function cxCard(e) {
  const col = cCol(e);
  return `<article class="ce" style="--pc:${col}">
    <div class="ce-h"><span class="ce-k">${CX_ICON[e.kind] || "•"} ${CX_KIND[e.kind] || "Event"}</span><span class="ce-p"><i style="background:${col}"></i>${esc(CX_PROJ[e.proj]?.l || "Other")}</span></div>
    <h4>${esc(e.title)}</h4>
    ${e.time || e.end ? `<p class="ce-w">${e.time ? "🕒 " + esc(e.time) : ""}${e.end ? `${e.time ? " · " : ""}${cFmt(e.date, { day: "numeric", month: "short" })} – ${cFmt(e.end, { day: "numeric", month: "short" })}` : ""}</p>` : ""}
    ${e.note ? `<p class="ce-n">${esc(e.note)}</p>` : ""}
    <div class="ce-a">${e.link ? `<a class="btn sm ghost" href="${esc(e.link)}" target="_blank" rel="noopener">Link ↗</a>` : ""}${e.own && cxOwner() ? `<button class="btn sm ghost" data-cedit="${e.id}">Edit</button><button class="btn sm ghost danger" data-cdel="${e.id}">Delete</button>` : ""}</div></article>`;
}
function cxForm(iso, e = {}) {
  const opt = (o, v) => Object.entries(o).map(([k, x]) => `<option value="${k}" ${k === v ? "selected" : ""}>${esc(typeof x === "string" ? x : x.l)}</option>`).join("");
  return `<form class="cform" id="cform" data-id="${e.id || ""}">
    <h4>${e.id ? "Change this event" : "Add to " + cFmt(iso, { day: "numeric", month: "long" })}</h4>
    <label>What happened or is planned<input name="title" required maxlength="90" value="${esc(e.title || "")}" placeholder="e.g. ETAP course, session 1"></label>
    <div class="cf2"><label>Kind<select name="kind">${opt(CX_KIND, e.kind || "event")}</select></label><label>Project<select name="proj">${opt(CX_PROJ, e.proj || "team")}</select></label></div>
    <div class="cf2"><label>Date<input type="date" name="date" required value="${e.date || iso}"></label><label>Until (optional)<input type="date" name="end" value="${e.end || ""}"></label></div>
    <label>Time (optional)<input name="time" maxlength="30" value="${esc(e.time || "")}" placeholder="e.g. 18:00 or 11:00–14:00"></label>
    <label>Notes<textarea name="note" rows="3" maxlength="600" placeholder="What was decided, who came, what to remember">${esc(e.note || "")}</textarea></label>
    <label>Link (optional)<input name="link" type="url" maxlength="300" value="${esc(e.link || "")}" placeholder="https://"></label>
    ${cxUi.err ? `<p class="note" style="color:#b91c1c">${esc(cxUi.err)}</p>` : ""}
    <div class="ce-a"><button class="btn" type="submit">${e.id ? "Save" : "Add to the calendar"}</button><button class="btn ghost" type="button" data-ccancel>Cancel</button></div></form>`;
}
function cxDay() {
  const iso = cxUi.day; if (!iso) return "";
  const evs = cxOn(iso), t = cToday(), rel = iso === t ? "Today" : iso < t ? "A day to remember" : "Coming up";
  return `<aside class="kday" role="region" aria-label="${cFmt(iso)}">
    <div class="kday-h"><div><span class="eyebrow">${rel}</span><h3>${cFmt(iso, { weekday: "long", day: "numeric", month: "long" })}</h3><small>${cD(iso).getFullYear()}</small></div><button class="x" data-cclose aria-label="Close the day"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="kday-b">${cxUi.edit ? cxForm(iso, cxUi.edit === "new" ? {} : { id: cxUi.edit, ...CXDB[cxUi.edit] }) : (evs.map(cxCard).join("") || `<p class="note kempty">Nothing written for this day yet.${cxOwner() ? " Add what happened or what is planned." : ""}</p>`)}
      ${!cxUi.edit && cxOwner() ? `<button class="btn cadd" data-cnew>＋ Add to this day</button>` : ""}</div></aside>`;
}
function cxRender(sub) {
  if (sub !== undefined) { const m = String(sub || "").match(/^(\d{4})-(\d\d)(?:-(\d\d))?$/); if (m) { cxUi.y = +m[1]; cxUi.m = +m[2] - 1; cxUi.day = m[3] ? sub : null; } else cxUi.day = null; cxUi.edit = null; }
  const all = cxAll(), nx = cxNext(all), title = new Date(cxUi.y, cxUi.m, 15).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const used = k => cxBuiltIn().some(e => e.proj === k) || Object.values(CXDB).some(e => (e.proj || "other") === k);
  $("cv-body").innerHTML = `
    ${nx ? `<button class="cnext" data-cday="${nx.date}" style="--pc:${cCol(nx)}"><span class="cn-in"><b>${cIn(nx)}</b><small>${cFmt(nx.date, { weekday: "short", day: "numeric", month: "short" })}${nx.time ? " · " + esc(nx.time) : ""}</small></span><span class="cn-t"><span class="eyebrow">Next up · ${esc(CX_PROJ[nx.proj]?.s || "")}</span><b>${CX_ICON[nx.kind] || ""} ${esc(nx.title)}</b></span><span class="lnk">Open ›</span></button>` : `<p class="note" style="margin:0 0 12px">Nothing is scheduled ahead yet. Tap a day to see what happened, or add the next event.</p>`}
    <div class="ctool"><div class="cnav"><button class="x" data-cmon="-1" aria-label="Previous month">‹</button><h3>${title}</h3><button class="x" data-cmon="1" aria-label="Next month">›</button><button class="btn sm ghost" data-ctoday>Today</button></div>
      <div class="cseg"><button class="${cxUi.view === "month" ? "on" : ""}" data-cview="month">Month</button><button class="${cxUi.view === "agenda" ? "on" : ""}" data-cview="agenda">Agenda</button></div></div>
    <div class="cchips">${Object.entries(CX_PROJ).filter(([k]) => used(k)).map(([k, p]) => `<button class="${cxUi.hide[k] ? "off" : ""}" data-cproj="${k}" style="--pc:${p.c}"><i></i>${esc(p.s)}</button>`).join("")}</div>
    <div class="cwrap ${cxUi.day ? "has-day" : ""}"><div class="cmain">${cxUi.view === "month" ? cxGrid() : cxAgenda()}</div>${cxDay()}</div>
    <div class="pv-sec"><h4><span>Google Calendar</span><span class="legend2">the team's shared calendar, live</span></h4>${typeof embBlock === "function" ? embBlock("calendar", "", { openN: 1 }) : ""}</div>
    <p class="note ins-src">Tap any day to open it. ${cxOwner() ? "As team lead you can add, change or delete events." : "Only the team lead adds events; tell Hüseyn the dates."}</p>`;
}
function renderCal() { cxRender((location.hash.replace(/^#/, "").split("/")[1]) || ""); if (!cxUi.loaded) cxLoad(); }
async function cxLoad() { try { const j = await (await fetch("/api/notices?events=1", { cache: "no-store" })).json(); Object.keys(CXDB).forEach(k => delete CXDB[k]); Object.assign(CXDB, j.events || {}); } catch (e) {} cxUi.loaded = true; if (location.hash.startsWith("#calendar") && !cxUi.edit) cxRender(); }
function cxSet(iso) { const h = iso ? "#calendar/" + iso : `#calendar/${cxUi.y}-${String(cxUi.m + 1).padStart(2, "0")}`; if (location.hash !== h) location.hash = h; else renderCal(); }
async function cxSave(body) {
  try { const r = await fetch("/api/notices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, code: myCode() }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || "HTTP " + r.status); Object.keys(CXDB).forEach(k => delete CXDB[k]); Object.assign(CXDB, j.events || {}); cxUi.err = ""; return true; }
  catch (e) { cxUi.err = String(e.message || e); return false; }
}
document.addEventListener("click", async e => {
  const v = $("cal-view"); if (!v || v.hidden || !v.contains(e.target)) return; const q = s => e.target.closest(s); let b;
  if ((b = q("[data-cday]"))) { cxSet(cxUi.day === b.dataset.cday && cxUi.view === "month" ? null : b.dataset.cday); return; }
  if ((b = q("[data-cmon]"))) { const d = new Date(cxUi.y, cxUi.m + +b.dataset.cmon, 1); cxUi.y = d.getFullYear(); cxUi.m = d.getMonth(); cxUi.day = null; history.replaceState(null, "", `#calendar/${cxUi.y}-${String(cxUi.m + 1).padStart(2, "0")}`); cxRender(); return; }
  if (q("[data-ctoday]")) { const t = new Date(); cxUi.y = t.getFullYear(); cxUi.m = t.getMonth(); cxSet(cToday()); return; }
  if ((b = q("[data-cview]"))) { cxUi.view = b.dataset.cview; cxRender(); return; }
  if ((b = q("[data-cproj]"))) { cxUi.hide[b.dataset.cproj] = !cxUi.hide[b.dataset.cproj]; cxRender(); return; }
  if ((b = q("[data-ctog]"))) { cxUi.open[b.dataset.ctog] = !b.closest(".mnet").classList.contains("open"); cxRender(); return; }
  if (q("[data-cclose]")) { cxSet(null); return; }
  if (q("[data-cnew]")) { cxUi.edit = "new"; cxRender(); $("cform")?.querySelector("input")?.focus(); return; }
  if ((b = q("[data-cedit]"))) { cxUi.edit = b.dataset.cedit; cxRender(); return; }
  if (q("[data-ccancel]")) { cxUi.edit = null; cxUi.err = ""; cxRender(); return; }
  if ((b = q("[data-cdel]"))) { if (!cxOwner() || !confirm("Delete this event?")) return; if (await cxSave({ action: "del", id: b.dataset.cdel })) cxRender(); else alert(cxUi.err); }
});
document.addEventListener("submit", async e => {
  if (e.target.id !== "cform") return; e.preventDefault(); if (!cxOwner()) return;
  const f = Object.fromEntries(new FormData(e.target)); const id = e.target.dataset.id;
  if (await cxSave({ action: "save", id: id || undefined, e: f })) { cxUi.edit = null; cxSet(f.date); } else { cxRender(); }
});
document.addEventListener("keydown", e => { const v = $("cal-view"); if (!v || v.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; if (e.key === "Escape" && cxUi.day) cxSet(null); else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && cxUi.day) cxSet(cAdd(cxUi.day, e.key === "ArrowLeft" ? -1 : 1)); });
if (location.hash.startsWith("#calendar")) renderCal();
