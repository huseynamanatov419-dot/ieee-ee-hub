// Energy Electronics Hub — app
// Classic script: reads the lists in data.js and draws the home page and one page per section.
// Every section follows the address (#team, #projects/etap, #calendar …); empty lists show what will live there.

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const tierOf = t => TIERS[t] || TIERS.member;
const avatar = (m, size = "") => `<span class="av ${size}" style="--c:${tierOf(m.tier).color}">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : esc(initials(m.name))}</span>`;
const pav = (name, cls = "") => `<span class="pav ${cls}">${name ? esc(initials(name)) : "G"}</span>`;
const isPhone = () => matchMedia("(max-width: 720px)").matches;
const fmtDate = (d, o = { day: "numeric", month: "short", year: "numeric" }) => new Date(d + (d.length === 10 ? "T12:00:00" : "")).toLocaleDateString("en-GB", o);
const STAGES = [["idea", "Idea"], ["proposed", "Proposed"], ["approved", "Approved"], ["running", "Running"], ["done", "Done"]];
const stageName = s => (STAGES.find(x => x[0] === s) || STAGES[0])[1];
const ICON = {
  team: '<svg class="ic" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.6c2.8.2 5 2 5 5"/></svg>',
  proj: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 9v11"/></svg>',
  ment: '<svg class="ic" viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M2.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5"/></svg>',
  drive: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>',
  cal: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  bell: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
};

/* ---------- who is here: personal link (?me=CODE), Home Screen app (?who=Name), or a one-time pick ---------- */
let ME = null;
try { ME = localStorage.getItem("ee-me"); } catch (e) {}
async function sha256(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function setMe(n) { ME = n; try { n ? localStorage.setItem("ee-me", n) : localStorage.removeItem("ee-me"); } catch (e) {} renderMe(); renderBell(); }
async function readIdentity() {
  const q = new URLSearchParams(location.search);
  const code = q.get("me"), who = q.get("who");
  if (code && crypto.subtle) { const n = ME_LINKS[await sha256(code)]; if (n) { setMe(n); try { localStorage.setItem("ee-code", code); } catch (e) {} } }
  else if (who && TEAM.some(m => m.name === who)) setMe(who);
  if (code || who) { q.delete("me"); if (ME) q.set("who", ME); else q.delete("who"); history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); }
  let guest = false; try { guest = localStorage.getItem("ee-guest") === "1"; } catch (e) {}
  if (!ME && !guest) setTimeout(openPicker, $("splash") ? 1900 : 300);
}
function openPicker() {
  $("picker-list").innerHTML = TEAM.map(m => `<button class="pk" data-pick="${esc(m.name)}">${pav(m.name)}<span>${esc(m.name)}</span><small>${esc(m.role)}</small></button>`).join("");
  $("picker").hidden = false;
}
function renderMe() {
  const m = TEAM.find(x => x.name === ME);
  $("me-chip").innerHTML = `${pav(ME, ME ? "me" : "anon")}<span class="mc-t"><b>${ME ? esc(ME.split(" ")[0]) : "Guest"}</b><small>${m ? esc(m.role) : "Pick your name"}</small></span>`;
}

/* ---------- notifications: badge on the bell until opened ---------- */
const forMe = n => !n.to || (ME && n.to.includes(ME));
const seen = () => { try { return JSON.parse(localStorage.getItem("ee-seen") || "[]"); } catch (e) { return []; } };
let SRV_NOTICES = [];
const allNotices = () => [...HUB_NOTICES, ...SRV_NOTICES.filter(n => !HUB_NOTICES.some(h => h.id === n.id))];
const NICON = { task: "🗂️", reminder: "🗓️", attendance: "📋", custom: "📣" };
async function loadSrvNotices() { try { SRV_NOTICES = await (await fetch("/api/notices", { cache: "no-store" })).json(); renderBell(); } catch (e) {} }
function renderBell() {
  const list = allNotices().filter(forMe), s = seen(), fresh = list.filter(n => !s.includes(n.id)).length;
  $("bell-n").hidden = !fresh; $("bell-n").textContent = fresh; $("bell").classList.toggle("ring", !!fresh);
  document.title = (fresh ? `(${fresh}) ` : "") + "Energy Electronics Hub · IEEE ASOIU";
  $("npop").innerHTML = `<h4>Notifications</h4><div class="nlist">${list.length ? [...list].sort((a, b) => b.at - a.at).map(n => `
    <button class="nrow ${s.includes(n.id) ? "" : "new"}" data-go="${esc(n.link || "")}"><span class="ni">${NICON[n.kind] || "📣"}</span><span><b>${esc(n.title)}</b><small>${esc(n.body)}</small><i>${new Date(n.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</i></span></button>`).join("")
    : `<div class="empty"><span>No notifications yet.</span></div>`}</div><button class="btn ghost sm" data-popen style="margin-top:10px;width:100%;justify-content:center">🔔 Notifications on this phone or computer</button>`;
}
function openBell() {
  const p = $("npop"); p.hidden = !p.hidden;
  if (!p.hidden) setTimeout(() => { try { localStorage.setItem("ee-seen", JSON.stringify(allNotices().map(n => n.id))); } catch (e) {} const keep = p.innerHTML; renderBell(); p.innerHTML = keep; }, 600);
}

/* ---------- home ---------- */
function renderTop() {
  const h = new Date().getHours(), part = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  $("greet").innerHTML = `${part}, <em>${ME ? esc(ME.split(" ")[0]) : "Energy Electronics"}</em>`;
  $("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const up = EVENTS.filter(e => e.date >= new Date().toISOString().slice(0, 10)).length;
  $("chips").innerHTML = [["Members", TEAM.length, ""], ["Projects", PROJECTS.length, PROJECTS.filter(p => p.status === "running").length + " running"], ["Upcoming", up, "events"], ["Mentors", MENTORS.length, ""]]
    .map(([k, v, s]) => `<div class="chip"><div class="k">${k}</div><div class="v">${v}${s ? `<small>${s}</small>` : ""}</div></div>`).join("");
}
function renderHome() {
  renderTop();
  $("roster").innerHTML = [...TEAM].sort((a, b) => (a.tier === "lead" ? 0 : 1) - (b.tier === "lead" ? 0 : 1)).map(m => `
    <button class="mem" data-go="#team/${m.id}" aria-label="${esc(m.name)}, ${esc(m.role)}">${avatar(m)}<span class="who"><div class="nm">${esc(m.name)}</div><div class="rl"><span class="tier-dot" style="background:${tierOf(m.tier).color}"></span>${esc(m.role)}</div></span></button>`).join("");
  $("branch-home").innerHTML = BRANCH.length ? `<div class="roster">${BRANCH.map(b => `<div class="mem">${pav(b.name)}<span class="who"><div class="nm">${esc(b.name)}</div><div class="rl">${esc(b.role)}</div></span></div>`).join("")}</div>`
    : `<div class="empty"><b>Branch leadership will appear here</b><span>The IEEE ASOIU Student Branch is newly established. Chair, Vice-Chair, Secretary, Treasurer and Counselor go here once announced.</span></div>`;
  $("proj-home").innerHTML = PROJECTS.filter(p => !p.sample).map(projCard).join("");
  if (typeof renderMentorHome === "function") renderMentorHome();
  $("cal-home").innerHTML = weekStrip() + nextEvents(3);
  $("drive-home").innerHTML = `<div class="ee-grid">${dKids(DRIVE_FOLDER).map(k => `<button class="pj" data-go="#files/${k.key}"><div class="pj-m"><span class="st">📁</span><span class="tag">${dDeep(k.id)} item${dDeep(k.id) === 1 ? "" : "s"}</span></div><h3>${esc(k.title)}</h3><p>${esc(k.blurb)}</p></button>`).join("")}</div>`;
  renderTaskHome();
}
const leadOf = p => TEAM.find(m => m.id === p.lead);
const ideaBy = p => (p.idea || []).map(id => TEAM.find(m => m.id === id)).filter(Boolean);
function projCard(p) {
  const l = leadOf(p) || ideaBy(p)[0];
  return `<button class="pj" data-go="#projects/${p.id}"><div class="pj-m"><span class="st ${p.status}">${stageName(p.status)}</span>${p.sessions ? `<span class="tag">${p.sessions} session${p.sessions > 1 ? "s" : ""}</span>` : ""}</div>
    <h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p>
    <div class="pj-m">${l ? `${pav(l.name)}<span class="note">${p.lead ? "Lead" : "Idea"} · ${esc(l.name)}</span>` : `<span class="note">Idea · IEEE ASOIU team</span>`}<span class="note" style="margin-left:auto">${esc(p.when || "")}</span></div></button>`;
}
function weekStrip() {
  const t = new Date(), mon = new Date(t); mon.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return `<div class="wk">${Array.from({ length: 7 }, (_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); const iso = d.toISOString().slice(0, 10), has = EVENTS.some(e => e.date === iso);
    return `<div class="${d.toDateString() === t.toDateString() ? "today" : ""}"><small>${d.toLocaleDateString("en-GB", { weekday: "short" })}</small><b>${d.getDate()}</b>${has ? `<span class="st">event</span>` : ""}</div>`; }).join("")}</div>`;
}
function nextEvents(n) {
  const up = EVENTS.filter(e => e.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, n);
  return up.length ? `<div class="gsteps" style="margin-top:10px">${up.map(e => `<div class="gstep"><span class="gi">${ICON.cal}</span><span><b>${esc(e.title)}</b><p>${fmtDate(e.date)}${e.time ? " · " + esc(e.time) : ""}${e.note ? " · " + esc(e.note) : ""}</p></span></div>`).join("")}</div>`
    : `<div class="empty" style="margin-top:10px"><b>Nothing scheduled yet</b><span>Sessions, deadlines and team meetings will show here as soon as they get a date.</span></div>`;
}

/* ---------- section pages ---------- */
const VIEWS = { checkin: "ci-view", team: "team-view", projects: "proj-view", tasks: "task-view", mentors: "mentor-view", pr: "pr-view", hr: "hr-view", ops: "ops-view", files: "drive-view", calendar: "cal-view", guide: "guide-view" };
const NAV = { checkin: "nav-proj", team: "nav-team", projects: "nav-proj", tasks: "nav-tasks", mentors: "nav-mentors", pr: "nav-pr", hr: "nav-hr", ops: "nav-ops", files: "nav-files", calendar: "nav-cal", guide: "nav-guide" };
let calMonth = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })();

function renderTeam(sel) {
  const lead = TEAM.filter(m => m.tier === "lead"), mem = TEAM.filter(m => m.tier !== "lead"), m = TEAM.find(x => x.id === sel);
  const node = x => `<button class="node2 ${x.id === sel ? "sel" : ""}" data-go="#team/${x.id}">${avatar(x, "lg")}<span class="nm">${x.name ? esc(x.name) : `<span class="note">empty place</span>`}</span><span class="rl"><span class="tier-dot" style="background:${tierOf(x.tier).color}"></span>${esc(x.role)}</span></button>`;
  $("tv-body").innerHTML = `
    <div class="pv-sec"><h4><span>Structure</span><span class="legend2">${Object.values(TIERS).map(t => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join("")}</span></h4>
      <div class="org2"><div class="row">${lead.map(node).join("")}</div><div class="row">${mem.map(node).join("")}</div></div></div>
    ${m ? `<div class="pv-sec"><h4><span>Profile</span><a class="lnk" data-go="#team">Close profile</a></h4>
      <div class="prof">${avatar(m, "xl")}<div><h3>${esc(m.name)}</h3><div class="note">${esc(m.role)} · Energy Electronics · IEEE ASOIU</div>
        ${m.about ? `<p>${esc(m.about)}</p>` : `<p class="note">About, focus areas and links will be added.</p>`}
        <div class="tags">${(m.focus || []).map(f => `<span class="tag">${esc(f)}</span>`).join("")}${m.linkedin ? `<a class="tag hl" href="${esc(m.linkedin)}" target="_blank" rel="noopener">LinkedIn ›</a>` : ""}</div></div></div>
      <div class="facts"><div class="fact"><div class="k">Projects proposed / led</div><div class="v">${PROJECTS.filter(p => p.lead === m.id || (p.idea || []).includes(m.id)).map(p => `<a class="lnk" data-go="#projects/${p.id}">${esc(p.title)}</a>`).join("<br>") || "—"}</div></div>
        <div class="fact"><div class="k">Mentors scouted</div><div class="v">${MENTORS.filter(x => x.scouts.includes(m.id)).length}</div><a class="lnk" data-go="#mentors">Mentor Network ›</a></div>
        <div class="fact"><div class="k">Sessions on duty</div><div class="v">—</div></div><div class="fact"><div class="k">Attendance</div><div class="v">—</div></div></div></div>` : ""}
    <div class="pv-sec"><h4><span>Branch Lead Team</span></h4>${$("branch-home").innerHTML}</div>`;
}
/* ---------- projects: overview + attendance, one page per project ---------- */
const attOf = id => ATTENDANCE[id] && (typeof CI !== "undefined" ? marksWithCheckins(id, ATTENDANCE[id]) : ATTENDANCE[id]);
const held = d => !!d && Date.now() >= new Date(d + "T00:00:00+04:00").getTime();
/* a session counts as held once its date has passed or anyone has a mark for it */
const sHeld = (A, i) => held(A.sessions[i]) || A.people.some(p => p.marks[i]);
function attStats(P) {
  return P.people.map(p => {
    const counted = p.marks.filter(m => m === "A" || m === "X").length, att = p.marks.filter(m => m === "A").length;
    const pct = counted ? att / counted : 0;
    return { ...p, att, counted, pct, ok: pct >= P.rule };
  });
}
const projTabs = (p, tab) => `<nav class="ptabs" aria-label="Project pages"><button class="back" data-go="#projects">‹ All projects</button>${[["", "Overview"], ["original", "Original file"], ["live", "Forms & media"], ["mentors", "Mentor fits"], ["attendance", "Attendance"]].filter(([k]) => k !== "original" || p.file).filter(([k]) => k !== "mentors" || p.fit).map(([k, t]) => `<button class="${k === tab ? "on" : ""}" data-go="#projects/${p.id}${k ? "/" + k : ""}">${t}</button>`).join("")}</nav>`;
function renderProjects(id, tab = "") {
  const p = PROJECTS.find(x => x.id === id);
  $("pv-eb").textContent = p ? `Project · ${stageName(p.status)}${p.sample ? " · template" : ""}` : "Team · Projects";
  $("pv-h").textContent = p ? p.title : "Projects";
  if (!p) {
    $("pv-body").innerHTML = `<div class="pv-sec"><div class="at-top">${STAGES.map(([k, l]) => `<div class="at-kpi ${k === "proposed" ? "hl" : ""}"><div class="k">${l}</div><div class="v">${PROJECTS.filter(x => x.status === k).length}</div></div>`).join("")}</div></div>
      <div class="pv-sec"><h4><span>All projects</span></h4><div class="ee-grid">${PROJECTS.map(projCard).join("")}<div class="pj-slot"><b>Next project</b><span>Added as soon as it is proposed.</span></div></div></div>`;
    return;
  }
  if (tab === "attendance") { $("pv-body").innerHTML = projTabs(p, tab) + attendancePage(p); return; }
  if (tab === "live") { const other = typeof EMB !== "undefined" ? EMB.list.filter(x => x.proj === p.id && x.sec !== "projects") : [];
    $("pv-body").innerHTML = projTabs(p, tab) + `<div class="pv-sec"><h4><span>Live inside the hub</span><span class="legend2">forms you can fill in, slides, posters, reports and posts for this project</span></h4>${typeof embBlock === "function" ? embBlock("projects", p.id, { openN: 2 }) : ""}</div>
      ${other.length ? `<div class="pv-sec"><h4><span>From the PR, HR and attendance pages</span></h4><div class="emb-wrap">${other.map((x, i) => embCard(x, i < 1)).join("")}</div></div>` : ""}`; return; }
  if (tab === "original") { $("pv-body").innerHTML = projTabs(p, tab) + `<div class="pv-sec"><div class="dpdf"><iframe src="/d/${p.file}.pdf" title="${esc(p.title)}"></iframe></div><p class="note" style="margin-top:8px">The proposal as submitted (PDF copy). <a class="lnk" href="https://drive.google.com/file/d/${p.file}/view" target="_blank" rel="noopener">Open the original in Drive ↗</a></p></div>`; return; }
  if (tab === "mentors") { const f = fitsFor(p, 20); $("pv-body").innerHTML = projTabs(p, tab) + `<div class="pv-sec"><h4><span>Mentors who fit this project · ${f.length}</span><span class="legend2">matched on ${esc((p.fit || []).slice(0, 6).join(", "))}…</span></h4>${f.length ? `<div class="mlist">${f.map((m, i) => mentorRow(m, { open: i < 2 })).join("")}</div>` : `<div class="empty"><span>No one in the network matches yet.</span></div>`}</div>`; return; }
  const l = leadOf(p), si = STAGES.findIndex(s => s[0] === p.status), A = attOf(p.id), st = A ? attStats(A) : [];
  const nHeld = A ? A.sessions.filter((d, i) => sHeld(A, i)).length : 0;
  $("pv-body").innerHTML = projTabs(p, "") + `
    ${p.sample ? `<div class="pv-sec"><div class="empty"><b>Template project</b><span>A ready attendance setup with 20 empty places: copy it for the next event, or fill it in directly.</span></div></div>` : ""}
    <div class="pv-sec"><h4><span>Stage</span></h4><div class="pipe">${STAGES.map(([, n], i) => `<div class="${i < si ? "done" : i === si ? "cur" : ""}">${n}</div>`).join("")}</div>
      <div class="facts"><div class="fact"><div class="k">${l ? "Project lead" : "Idea by"}</div><div class="v">${l ? esc(l.name) : ideaBy(p).map(m => esc(m.name)).join(", ") || "IEEE ASOIU team"}</div></div><div class="fact"><div class="k">Sessions</div><div class="v">${p.sessions || "—"}${p.duration ? ` <small class="note">· ${esc(p.duration)}</small>` : ""}</div></div>
        <div class="fact"><div class="k">When</div><div class="v">${esc(p.when || "—")}</div></div>${p.round ? `<div class="fact"><div class="k">Proposal round</div><div class="v">${p.round} Proposals</div><a class="lnk" data-go="#files/proposed/${p.round}">In Team Drive ›</a></div>` : ""}${p.budget ? `<div class="fact"><div class="k">Budget</div><div class="v">${esc(p.budget)}</div></div>` : ""}${p.cert ? `<div class="fact"><div class="k">Certificate</div><div class="v" style="font-weight:500">${esc(p.cert)}</div></div>` : ""}
        <div class="fact"><div class="k">Participants</div><div class="v">${A ? `${A.people.length} registered` : "Registration not open"}</div>${A ? `<a class="lnk" data-go="#projects/${p.id}/attendance">Open the attendance tracker ›</a>` : ""}</div></div>
      <p>${esc(p.blurb)}</p><div class="tags">${(p.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div></div>
    ${p.agenda ? `<div class="pv-sec"><h4><span>Programme</span></h4><div class="gsteps">${p.agenda.map(([t, d], i) => `<div class="gstep"><span class="gi">${i + 1}</span><span><b>${esc(t)}</b>${d ? `<p>${esc(d)}</p>` : ""}</span></div>`).join("")}</div></div>` : ""}
    ${p.risks?.length ? `<div class="pv-sec"><details class="mgroup"><summary><b>Risks and how we handle them</b><span class="tag">${p.risks.length}</span></summary><ul class="risks">${p.risks.map(r => `<li>${esc(r)}</li>`).join("")}</ul></details></div>` : ""}
    ${p.fit ? `<div class="pv-sec"><h4><span>Mentors who fit</span><a class="lnk" data-go="#projects/${p.id}/mentors">All matches ›</a></h4><div class="mlist">${fitsFor(p, 3).map(m => mentorRow(m)).join("")}</div></div>` : ""}
    <div class="pv-sec" ${p.sessions || A ? "" : "hidden"}><h4><span>Sessions</span><span class="legend2">${A ? "bars: share of participants who attended" : "topics, speakers and photos fill in as the project runs"}</span></h4>
      <div class="sess">${Array.from({ length: p.sessions || 0 }, (_, i) => { const d = A?.sessions[i], on = d && sHeld(A, i), a = A ? st.filter(x => x.marks[i] === "A").length : 0;
        return `<div style="${on ? "border-style:solid" : ""}"><b>Session ${i + 1}</b><span>${d ? fmtDate(d) : "Date not set"}</span>${A ? `<span>${on ? `${a} of ${st.length} attended` : "not held yet"}</span><i class="sbar"><i style="width:${on ? Math.round(a / st.length * 100) : 0}%"></i></i>` : ""}</div>`; }).join("")}</div></div>
    <div class="pv-sec two"><div><h4><span>Attendance</span>${A ? `<a class="lnk" data-go="#projects/${p.id}/attendance">Tracker ›</a>` : ""}</h4>
        ${A ? `<div class="at-top"><div class="at-kpi hl"><div class="k">Certificate</div><div class="v">${st.filter(x => x.ok).length} <small>of ${st.length}</small></div><div class="d">${Math.round(A.rule * 100)}% rule</div></div><div class="at-kpi"><div class="k">Sessions held</div><div class="v">${nHeld} <small>of ${A.sessions.length}</small></div></div></div>`
          : `<div class="empty"><b>No sessions held yet</b><span>The tracker opens here after Session 1, in the same format as our other trackers.</span></div>`}</div>
      <div><h4><span>Documents & links</span></h4><div class="gsteps">${DRIVE_FILES.filter(f => f.project === p.id).map(f => `<button class="gstep" data-go="#files/doc/${f.id}"><span class="gi">${ICON.drive}</span><span><b>${esc(f.name)}</b><p>Team Drive · ${f.approved ? "Approved Projects" : f.proposal ? "1st Proposals" : "Attendance Lists"}</p></span></button>`).join("")}
        ${(p.links || []).map(([t, u]) => `<a class="gstep" href="${esc(u)}" target="_blank" rel="noopener"><span class="gi">${ICON.drive}</span><span><b>${esc(t)}</b><p>${esc(u.replace(/^https?:\/\//, ""))}</p></span></a>`).join("")}
        ${DRIVE_FILES.some(f => f.project === p.id) || p.links ? "" : `<div class="empty"><span>The minute sheet goes here once it is in the team Drive.</span></div>`}</div></div></div>`;
}
/* one-time link between the hub and Google Sheets: a small Apps Script web app that ticks the boxes */
let GAS = { saved: false, err: "" };
const gasSecret = () => { let k = ""; try { k = localStorage.getItem("ee-gas-secret"); if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem("ee-gas-secret", k); } } catch (e) {} return k; };
const gasCode = () => `// Energy Electronics Hub → attendance trackers. Deploy as a web app (Execute as: Me, Who has access: Anyone).
const SECRET = "${gasSecret()}";
function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  if (b.secret !== SECRET) return out({ ok: false, error: "secret" });
  const sh = SpreadsheetApp.openById(b.sheet).getSheets()[0];
  const col = 5 + 3 * b.session;                       // Session 1 = columns E (attended), F (absent), G (excused)
  b.marks.forEach(m => sh.getRange(11 + 2 * (m.n - 1), col, 1, 3).setValues([[m.mark === "A", m.mark === "X", m.mark === "E"]]));
  return out({ ok: true, rows: b.marks.length });
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }`;
function gasPanel() {
  if (Object.values(CI.data).some(d => d && d.gas)) GAS.saved = true;
  return `<div class="pv-sec"><details class="mgroup" ${GAS.saved ? "" : "open"}><summary><b>Google Sheet auto-update · one-time setup</b><span class="tag">${GAS.saved ? "connected ✓" : "only you see this"}</span></summary>
    <ol class="tk-steps" style="margin-top:10px"><li>Open <a class="lnk" href="https://script.google.com/create" target="_blank" rel="noopener">script.google.com/create ↗</a> (signed in to Google as huseynamanatov419), delete what is there and paste the code below.</li>
      <li>Press <b>Deploy → New deployment</b>, choose <b>Web app</b>, set <b>Execute as: Me</b> and <b>Who has access: Anyone</b>, press <b>Deploy</b> and <b>Authorize access</b> (Google asks once).</li>
      <li>Copy the <b>Web app URL</b> (ends in <code>/exec</code>) and paste it here.</li></ol>
    <div class="gas-code"><button class="btn ghost sm" data-gascopy>Copy code</button><pre>${esc(gasCode())}</pre></div>
    <form class="tk-add" data-gas style="max-width:620px;margin-top:10px"><input name="url" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" required><div><button class="btn sm" type="submit">Save</button></div></form>
    ${GAS.err ? `<p class="note" style="color:#c2410c">${esc(GAS.err)}</p>` : GAS.saved ? `<p class="note">Saved. From now on, one hour after the hub closes a session, the boxes in the sheet tick themselves.</p>` : ""}</details></div>`;
}
document.addEventListener("click", e => { if (e.target.closest("[data-gascopy]")) { navigator.clipboard?.writeText(gasCode()).then(() => { e.target.closest("[data-gascopy]").textContent = "Copied ✓"; }); } });
document.addEventListener("submit", async e => { if (e.target.dataset.gas === undefined) return; e.preventDefault(); GAS.err = "";
  try { const r = await fetch("/api/checkin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: myCode(), action: "gas", url: new FormData(e.target).get("url").trim(), secret: gasSecret(), p: "x", s: 0, n: 1 }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error); GAS.saved = true; } catch (x) { GAS.err = String(x.message || x); } route(); });
/* the attendance page: numbers first, then the people, then the live Google Sheet itself */
let attQ = "", attF = "all";
function attendancePage(p) {
  const A = attOf(p.id);
  if (!A) return `<div class="pv-sec"><div class="empty"><b>No tracker yet</b><span>After Session 1 an attendance tracker is built in the team Drive (Attendance Lists), in the same format as the IMechE trackers, and it opens here.</span></div></div>`;
  const st = attStats(A), nH = A.sessions.filter((d, i) => sHeld(A, i)).length;
  const rows = st.filter(x => (attF === "all" || (attF === "ok" ? x.ok : !x.ok)) && x.name.toLowerCase().includes(attQ.toLowerCase()));
  const MK = { A: ["s-A", "Attended"], X: ["s-X", "Absent"], E: ["s-E", "Excused"], "": ["s-N", "Not held"] };
  return `${A.sample ? `<div class="pv-sec"><div class="empty"><b>Template</b><span>20 empty places, ready for the next event. Send the list of selected participants and the dates, and they go in here and in the Google Sheet.</span></div></div>` : ""}
    <div class="pv-sec"><div class="at-top">
      <div class="at-kpi hl"><div class="k">Certificate</div><div class="v">${st.filter(x => x.ok).length} <small>of ${st.length}</small></div><div class="d">attended ≥ ${Math.round(A.rule * 100)}% of counted sessions</div></div>
      <div class="at-kpi"><div class="k">Participants</div><div class="v">${st.length}</div></div>
      <div class="at-kpi"><div class="k">Sessions</div><div class="v">${A.sessions.length}</div><div class="d">${nH} held</div></div>
      <div class="at-kpi"><div class="k">Average attendance</div><div class="v">${Math.round(st.reduce((a, x) => a + x.pct, 0) / st.length * 100)}%</div></div></div></div>
    ${ciOpen(p.id).map(o => `<div class="pv-sec"><div class="empty" style="border-style:solid"><b>Session ${o.s + 1} · ${o.n} checked in at the door</b><span>The tracker below takes them in at ${new Date(o.closes).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} (one hour after the last arrival); the Google Sheet follows an hour after that.</span></div></div>`).join("")}
    ${Object.entries((CI.data[p.id] || {}).final || {}).map(([s, f]) => `<div class="pv-sec" style="padding-top:0;padding-bottom:0"><p class="note">Session ${+s + 1}: closed ${new Date(f.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${f.synced ? "✓ written to the Google Sheet" : "Google Sheet update pending"}</p></div>`).join("")}
    <div class="pv-sec"><div class="ci-cta"><div><b>Door check-in</b><p class="note">On the day, open this on the laptop at the door: people type their name and this tracker fills itself.</p></div><button class="btn" data-go="#checkin/${p.id}">Open check-in screen</button></div></div>
    <div class="pv-sec"><h4><span>Participants</span><span class="legend2"><span><i class="c-att"></i>Attended</span><span><i class="c-abs"></i>Absent</span><span><i class="c-exc"></i>Excused (not counted)</span></span></h4>
      <div class="att-tools"><input id="att-q" placeholder="Search a name" value="${esc(attQ)}" aria-label="Search participants"><div class="seg">${[["all", "All"], ["ok", "Certificate"], ["no", "No certificate"]].map(([k, l]) => `<button class="${attF === k ? "on" : ""}" data-attf="${k}">${l}</button>`).join("")}</div></div>
      <div class="att-table" role="table" style="--ns:${A.sessions.length}"><div class="att-r h" role="row"><span>№</span><span>Full name</span>${A.sessions.map((d, i) => `<span title="${d ? fmtDate(d) : "date not set"}">S${i + 1}</span>`).join("")}<span>Count</span><span>Progress</span><span>Certificate</span></div>
      ${rows.map(x => `<div class="att-r" role="row"><span>${x.n}</span><span class="nm">${x.name ? esc(x.name) : `<span class="note">empty place</span>`}</span>${x.marks.map(m => `<span><i class="mk ${MK[m][0]}" title="${MK[m][1]}">${m || "–"}</i></span>`).join("")}<span>${x.att}/${x.counted}</span><span><i class="sbar ${x.ok ? "ok" : ""}"><i style="width:${Math.round(x.pct * 100)}%"></i></i><small>${Math.round(x.pct * 100)}%</small></span><span><span class="pill ${x.ok ? "ok" : "no"}">${!x.counted ? "—" : x.ok ? "Awarded" : "Not awarded"}</span></span></div>`).join("")}</div></div>
    ${ME === OWNER_NAME && myCode() ? gasPanel() : ""}
    <div class="pv-sec"><h4><span>The live sheet</span><a class="lnk" href="https://docs.google.com/spreadsheets/d/${A.sheet}/edit" target="_blank" rel="noopener">Open in Google Sheets ↗</a></h4>${sheetFrame(A.sheet, "Attendance tracker")}</div>`;
}

/* ---------- Mentor Network: the speakers file, merged; grouped by who scouted them; fit scored against each project ---------- */
const SCOUT = id => TEAM.find(m => m.id === id);
const mText = m => (m.name + " " + m.field + " " + (m.topics || "") + " " + m.notes.map(n => n.t).join(" ")).toLowerCase();
const fitScore = (m, p) => (p.fit || []).reduce((a, k) => a + (mText(m).includes(k) ? 1 : 0), 0);
const fitsFor = (p, n = 8) => MENTORS.map(m => [m, fitScore(m, p)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || b[0].scouts.length - a[0].scouts.length).slice(0, n).map(([m]) => m);
const projFits = m => PROJECTS.filter(p => p.fit && fitScore(m, p) > 0).sort((a, b) => fitScore(m, b) - fitScore(m, a));
const MTAGS = [["Power systems", ["power system", "power engineer", "substation", "distribution", "transmission", "grid"]], ["Protection", ["relay", "protection", "commissioning", "high voltage"]], ["Renewables", ["renewable", "solar", "wind", "green", "pv"]], ["Design software", ["autocad", "etap", "e3d", "dialux", "revit", "eplan", "matlab"]], ["Oil & gas", ["oil", "gas", "socar", "bp "]], ["Academia", ["lecturer", "teacher", "phd", "professor", "dean", "trainer"]]];
const mTags = m => MTAGS.filter(([, ks]) => ks.some(k => mText(m).includes(k))).map(([t]) => t);
function mentorRow(m, opts = {}) {
  return `<details class="mtr" ${opts.open ? "open" : ""}><summary>${pav(m.name)}<span class="who"><b>${esc(m.name)}</b><small>${esc(m.field || "")}</small></span>
    <span class="mscouts">${m.scouts.map(id => `<span class="pav" title="Added by ${esc(SCOUT(id)?.name || id)}">${esc(initials(SCOUT(id)?.name || id))}</span>`).join("")}</span></summary>
    <div class="mtr-b">${m.notes.map(n => `<p><b>${esc((SCOUT(n.by)?.name || n.by).split(" ")[0])}:</b> ${esc(n.t)}</p>`).join("") || `<p class="note">No notes yet.</p>`}
      ${m.topics ? `<p><b>Topics:</b> ${esc(m.topics)}</p>` : ""}
      <div class="tags">${mTags(m).map(t => `<span class="tag">${t}</span>`).join("")}${projFits(m).slice(0, 3).map(p => `<button class="tag hl" data-go="#projects/${p.id}/mentors">Fits · ${esc(p.title)}</button>`).join("")}${m.url ? `<a class="tag" href="${esc(m.url)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ""}</div></div></details>`;
}

/* ---------- Team Drive: the same structure as the IMechE hub — folders, live folder view, sheets that open editable in the hub ---------- */
const dFolder = key => DFOLDERS.find(f => f.key === key);
const dFolderById = id => DFOLDERS.find(f => f.id === id);
const dKids = id => DFOLDERS.filter(f => f.parent === id);
const dFiles = id => DRIVE_FILES.filter(f => f.parent === id);
const dDeep = id => dFiles(id).length + dKids(id).reduce((a, k) => a + dDeep(k.id), 0);
const dFolderUrl = id => `https://drive.google.com/drive/folders/${id}`;
let dSheetZoom = 1;
const sheetFrame = (id, title) => `<div class="szbar" role="toolbar" aria-label="Sheet zoom"><button class="btn ghost sm" data-szoom="-1" aria-label="Zoom out">−</button><span class="szv" id="szv">${Math.round(dSheetZoom * 100)}%</span><button class="btn ghost sm" data-szoom="1" aria-label="Zoom in">+</button><button class="btn ghost sm" data-szoom="0">Fit</button><button class="btn ghost sm" data-sfull>⛶ Full screen</button></div>
  <div class="dpdf dsheet" id="dsheet" style="--sz:${dSheetZoom}"><iframe src="https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/edit?rm=minimal" title="${esc(title)}" allow="clipboard-write" loading="lazy"></iframe></div>
  <p class="note" style="margin-top:8px">The live Google Sheet. Signed in to Google with edit access, you can edit it right here; everyone else sees it read-only.</p>`;
const fileIcon = f => f.ext === "sheet" ? "📊" : f.ext === "pdf" ? "📄" : f.ext === "docx" ? "📝" : "📎";
function renderDrive(sub, id) {
  if (sub === "doc") {
    const f = DRIVE_FILES.find(x => x.id === id); if (!f) return go("#files");
    const par = dFolderById(f.parent);
    $("dv-h").textContent = f.name;
    $("dv-body").innerHTML = `<nav class="ptabs" aria-label="File"><button class="back" data-go="#files/${par.key}">‹ ${esc(par.title)}</button>${f.project ? `<button data-go="#projects/${f.project}${f.proposal ? "" : "/attendance"}">Project page ›</button>` : ""}</nav>
      <div class="pv-sec">${f.ext === "sheet" ? sheetFrame(f.id, f.name) : `<div class="dpdf"><iframe src="/d/${encodeURIComponent(f.id)}.pdf" title="${esc(f.name)}"></iframe></div><p class="note" style="margin-top:8px">${f.ext === "pdf" ? "The PDF stored in Google Drive." : "PDF copy of the Word file."} <a class="lnk" href="https://drive.google.com/file/d/${f.id}/view" target="_blank" rel="noopener">Open in Drive ↗</a></p>`}</div>`;
    return;
  }
  const key = sub ? [sub, id].filter(Boolean).join("/") : "", F = dFolder(key) || dFolder("");
  $("dv-h").textContent = F.title;
  const crumbs = []; for (let x = F; x; x = dFolderById(x.parent)) crumbs.unshift(x);
  const kids = dKids(F.id), files = dFiles(F.id);
  const prop = ["proposed/1st", "proposed/2nd"].map(dFolder), appr = dFolder("approved"), att = dFolder("attendance");
  $("dv-body").innerHTML = `
    <nav class="ptabs" aria-label="Folder path">${crumbs.map((c, i) => `<button class="${i === crumbs.length - 1 ? "on" : ""}" data-go="#files${c.key ? "/" + c.key : ""}">${i ? "" : "📁 "}${esc(c.title)}</button>`).join("")}</nav>
    ${F.key === "" ? `<div class="pv-sec"><div class="at-top">
      <div class="at-kpi"><div class="k">1st proposals</div><div class="v">${dDeep(prop[0].id)}</div></div><div class="at-kpi"><div class="k">2nd proposals</div><div class="v">${dDeep(prop[1].id)}</div></div>
      <div class="at-kpi hl"><div class="k">Approved</div><div class="v">${dDeep(appr.id)}</div><div class="d">minute sheets</div></div><div class="at-kpi"><div class="k">Attendance lists</div><div class="v">${dDeep(att.id)}</div></div></div>
      <p class="note" style="margin-top:10px">Mirror of the Google Drive folder · last synced ${esc(DRIVE_SYNC)}. Anything added in Drive also appears in the live view below.</p></div>
      <div class="pv-sec"><h4><span>Proposal pipeline</span></h4><div class="pipe">${[["1st", prop[0]], ["2nd", prop[1]], ["Approved", appr]].map(([l, x]) => `<div class="${dDeep(x.id) ? "cur" : ""}" data-go="#files/${x.key}" role="button" tabindex="0" style="cursor:pointer">${l} · ${dDeep(x.id)}</div>`).join("")}<div>Running · ${PROJECTS.filter(p => p.status === "running").length}</div><div>Done · ${PROJECTS.filter(p => p.status === "done").length}</div></div></div>` : `<div class="pv-sec"><p class="note" style="margin:0">${esc(F.blurb)}</p></div>`}
    ${kids.length ? `<div class="pv-sec"><h4><span>Folders</span></h4><div class="ee-grid">${kids.map(k => `<button class="pj" data-go="#files/${k.key}"><div class="pj-m"><span class="st">📁 Folder</span><span class="tag">${dDeep(k.id)} item${dDeep(k.id) === 1 ? "" : "s"}</span></div><h3>${esc(k.title)}</h3><p>${esc(k.blurb)}</p></button>`).join("")}</div></div>` : ""}
    <div class="pv-sec"><h4><span>Files</span></h4>${files.length ? `<div class="gsteps">${files.map(f => `<button class="gstep" data-go="#files/doc/${f.id}"><span class="gi" style="font-size:20px">${fileIcon(f)}</span><span><b>${esc(f.name)}${f.sample ? ` <span class="st proposed">example</span>` : ""}</b><p>${f.ext === "sheet" ? "Google Sheet · opens editable in the hub" : f.ext.toUpperCase()} · ${fmtDate(f.modified)}</p></span></button>`).join("")}</div>`
      : `<div class="empty"><b>Nothing here yet</b><span>${F.key.startsWith("proposed") ? "Minute sheets go here when the team proposes a project." : F.key === "approved" ? "A copy of each minute sheet goes here once the branch approves it." : "Files added to this folder in Drive show up in the live view below."}</span></div>`}</div>
    <div class="pv-sec"><details class="d-live" ${F.key === "" ? "" : "open"}><summary>Live view of this folder in Google Drive</summary><iframe src="https://drive.google.com/embeddedfolderview?id=${esc(F.id)}#list" title="${esc(F.title)} in Google Drive" loading="lazy"></iframe></details>
      <p class="note" style="margin-top:8px"><a class="lnk" href="${dFolderUrl(F.id)}" target="_blank" rel="noopener">Open in Google Drive ↗</a></p></div>`;
}

/* ---------- Tasks: the team's Trello board, read live and fully managed from here (through /api/trello) ----------
   Everything Trello does day to day works here: add cards (Enter keeps adding), drag cards to reorder or move them,
   tick a card done, open a card in a centred window to edit title, description, labels, people, due date,
   checklists and comments, and add, rename or archive lists. Editing needs the person's code once on a device:
   type it in the bar at the top (or open the personal link) and this browser remembers it. */
const TK = { data: null, err: "", busy: false, open: null, adding: null, mine: false, q: "", lbl: "", det: {}, lmenu: null, ledit: null, newList: false, unlockErr: "" };
const myCode = () => { try { return localStorage.getItem("ee-code") || ""; } catch (e) { return ""; } };
const LBL = { green: "#4bce97", yellow: "#e2b203", orange: "#faa53d", red: "#f87462", purple: "#9f8fef", blue: "#579dff", sky: "#6cc3e0", lime: "#94c748", pink: "#e774bb", black: "#8590a2" };
const tkEditing = () => document.activeElement?.closest?.(".tk-modal, .tk-add, .tk-lform, .tk-unlock");
async function tkLoad(quiet) {
  if (!quiet) TK.err = "";
  try { const r = await fetch("/api/trello", { cache: "no-store" }); if (!r.ok) throw new Error("HTTP " + r.status); TK.data = await r.json(); TK.err = ""; }
  catch (e) { TK.err = "Could not reach Trello right now."; }
  if (location.hash.startsWith("#tasks") && !tkEditing() && !TK.drag) renderTasks(location.hash.split("/")[1]); renderTaskHome(); if (typeof sxRefresh === "function") sxRefresh("task-view");
}
async function tkCardLoad(id) {
  try { const r = await fetch("/api/trello?card=" + id, { cache: "no-store" }); if (r.ok) TK.det[id] = await r.json(); } catch (e) {}
  if (TK.open === id && !tkEditing()) renderTasks(id);
}
async function tkDo(payload, opt = {}) {
  if (!myCode()) { TK.err = "Unlock editing first: type your personal code in the bar above."; renderTasks(TK.open); return; }
  TK.busy = true; if (!opt.quiet) renderTasks(TK.open);
  try {
    const r = await fetch("/api/trello", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, code: myCode() }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || "HTTP " + r.status); TK.data = j; TK.err = "";
  } catch (e) { TK.err = String(e.message || e); }
  TK.busy = false; if (opt.card) await tkCardLoad(opt.card); if (!tkEditing() || opt.force) renderTasks(TK.open); renderTaskHome();
}
const tkMembers = c => (c.idMembers || []).map(id => TK.data.members.find(m => m.id === id)).filter(Boolean);
const tkLabels = c => (c.idLabels || []).map(id => TK.data.labels.find(l => l.id === id)).filter(Boolean);
const tkIsMine = c => ME && tkMembers(c).some(m => m.fullName.toLowerCase().includes(ME.split(" ")[0].toLowerCase().replace("ü", "u")) || m.fullName.toLowerCase().includes(ME.split(" ")[0].toLowerCase()));
const tkLate = c => c.due && !c.dueComplete && new Date(c.due) < new Date();
const tkDue = c => { if (!c.due) return ""; const d = new Date(c.due), late = tkLate(c), soon = !late && !c.dueComplete && d - new Date() < 2 * 864e5;
  return `<span class="due ${c.dueComplete ? "done" : late ? "late" : soon ? "soon" : ""}">${c.dueComplete ? "✓ " : "⏰ "}${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>`; };
const tkShown = c => (!TK.mine || tkIsMine(c)) && (!TK.lbl || (c.idLabels || []).includes(TK.lbl)) && (!TK.q || (c.name + " " + (c.desc || "")).toLowerCase().includes(TK.q.toLowerCase()));
function tkCard(c) {
  const labels = tkLabels(c), b = c.badges || {};
  return `<div class="tk-card ${c.dueComplete ? "is-done" : ""} ${tkLate(c) ? "late" : ""}" style="${labels[0] ? `--tkc:${LBL[labels[0].color] || "#8590a2"}` : ""}" draggable="${myCode() ? "true" : "false"}" data-card="${c.id}" data-open="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}">
    ${myCode() ? `<button class="tk-done ${c.dueComplete ? "on" : ""}" data-tkdone="${c.id}" title="${c.dueComplete ? "Mark not done" : "Mark done"}" aria-label="Done">✓</button>` : ""}
    ${labels.length ? `<span class="tk-lbls">${labels.map(l => `<i style="background:${LBL[l.color] || "#8590a2"}">${esc(l.name)}</i>`).join("")}</span>` : ""}
    <b>${esc(c.name)}</b>
    <span class="tk-meta">${tkDue(c)}${c.desc ? `<span title="Has a description">≡</span>` : ""}${b.checkItems ? `<span class="${b.checkItemsChecked === b.checkItems ? "ok" : ""}">☑ ${b.checkItemsChecked}/${b.checkItems}</span>` : ""}${b.comments ? `<span>💬 ${b.comments}</span>` : ""}${b.attachments ? `<span>📎 ${b.attachments}</span>` : ""}<span class="tk-avs">${tkMembers(c).map(m => pav(m.fullName)).join("")}</span></span></div>`;
}
function renderTaskHome() {
  const el = $("task-home"); if (!el) return; const D = TK.data;
  if (!D) { el.innerHTML = `<div class="empty"><span>Loading the Trello board…</span></div>`; return; }
  if (!D.configured) { el.innerHTML = `<div class="empty"><b>Trello is not connected yet</b><span>Once the board is linked, every card shows here and changes made in the hub go straight to Trello.</span></div>`; return; }
  const cards = D.cards, late = cards.filter(tkLate).length;
  el.innerHTML = `<div class="at-top">${D.lists.slice(0, 4).map(l => `<button class="at-kpi" data-go="#tasks"><div class="k">${esc(l.name)}</div><div class="v">${cards.filter(c => c.idList === l.id).length}</div></button>`).join("")}<div class="at-kpi ${late ? "hl" : ""}"><div class="k">Overdue</div><div class="v">${late}</div></div></div>`;
}
/* one-time connection, done by the team lead inside the hub: no settings anywhere else */
let TKC = { boards: null, err: "" };
function tkConnectHtml(D) {
  if (ME === OWNER_NAME && !myCode()) return `<div class="pv-sec">${tkUnlockHtml()}</div>`;
  if (ME !== OWNER_NAME || !myCode()) return `<div class="pv-sec"><div class="empty"><b>Trello is not connected yet</b><span>${esc(OWNER_NAME.split(" ")[0])} connects the team board once from this page. After that everyone sees the board here; nobody else has to set anything up.</span></div></div>`;
  if (TKC.boards || D.step === "board") return `<div class="pv-sec"><h4><span>Step 3 of 3 · Pick the team board</span></h4>${TKC.boards ? `<div class="ee-grid">${TKC.boards.map(b => `<button class="pj" data-tkpick="${b.id}"><h3>${esc(b.name)}</h3><p>${esc(b.url.replace("https://", ""))}</p></button>`).join("")}</div>` : `<button class="btn" data-tkboards>Show my Trello boards</button>`}${TKC.err ? `<p class="note" style="color:#c2410c">${esc(TKC.err)}</p>` : ""}</div>`;
  return `<div class="pv-sec"><h4><span>Connect the team's Trello board · once, about 2 minutes</span></h4>
    <ol class="tk-steps">
      <li><b>Get the key.</b> Open <a class="lnk" href="https://trello.com/power-ups/admin" target="_blank" rel="noopener">trello.com/power-ups/admin ↗</a>, press <b>New</b>, name it "EE Hub", pick the team's workspace and save. On the next page open <b>API key</b>, press <b>Generate a new API key</b> and copy it.</li>
      <li><b>Get the token.</b> On the same page, press the <b>Token</b> link next to the key, press <b>Allow</b>, and copy the long token Trello shows.</li>
      <li><b>Paste both here</b> and pick the board. They are stored on the server only; the page never shows them again.</li></ol>
    <form class="tk-add" data-tkconnect style="max-width:560px"><input name="key" placeholder="API key" autocomplete="off" required><input name="token" placeholder="Token" autocomplete="off" required><div><button class="btn sm" type="submit">Connect Trello</button></div></form>
    ${TKC.err ? `<p class="note" style="color:#c2410c">${esc(TKC.err)}</p>` : ""}</div>`;
}
async function tkConnect(payload) {
  TKC.err = "";
  try { const r = await fetch("/api/trello", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, code: myCode() }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || "HTTP " + r.status);
    if (j.boards) TKC.boards = j.boards; if (j.configured) { TK.data = j; TKC = { boards: null, err: "" }; renderTaskHome(); } }
  catch (e) { TKC.err = String(e.message || e); }
  renderTasks(TK.open);
}
/* editing is unlocked per device with the person's own code (the part after ?me= in their personal link) */
function tkUnlockHtml() {
  return `<form class="tk-unlock" data-tkunlock><span class="tk-lock">🔒</span><span class="tk-ut"><b>View only on this device</b><small>Type your personal code once (the part after <code>?me=</code> in your link) and this browser can add, move and edit cards.</small></span>
    <input name="code" type="password" placeholder="Personal code" autocomplete="off" required><button class="btn sm" type="submit">Unlock editing</button>${TK.unlockErr ? `<span class="tk-uerr">${esc(TK.unlockErr)}</span>` : ""}</form>`;
}
async function tkUnlock(code) {
  const n = crypto.subtle ? ME_LINKS[await sha256(code.trim())] : null;
  if (!n) { TK.unlockErr = "That code doesn't match anyone on the team."; renderTasks(TK.open); return; }
  try { localStorage.setItem("ee-code", code.trim()); localStorage.removeItem("ee-guest"); } catch (e) {}
  TK.unlockErr = ""; setMe(n); renderTop(); renderTasks(TK.open);
}
function tkModal(c) {
  const D = TK.data, d = TK.det[c.id], ed = !!myCode(), list = D.lists.find(l => l.id === c.idList);
  const cl = d?.checklists || [], all = cl.reduce((a, x) => a + x.checkItems.length, 0), done = cl.reduce((a, x) => a + x.checkItems.filter(i => i.state === "complete").length, 0);
  return `<div class="tk-modal" data-tkclose><div class="tk-mcard" role="dialog" aria-modal="true" aria-label="${esc(c.name)}">
    <div class="tk-mhead" style="${tkLabels(c)[0] ? `--tkc:${LBL[tkLabels(c)[0].color]}` : ""}">
      <div class="eyebrow">in list <b>${esc(list?.name || "")}</b>${c.dueComplete ? ` · <span class="due done">✓ done</span>` : tkLate(c) ? ` · <span class="due late">overdue</span>` : ""}</div>
      ${ed ? `<textarea class="tk-mtitle" data-tkf="name" rows="1">${esc(c.name)}</textarea>` : `<h3>${esc(c.name)}</h3>`}
      <button class="x" data-tkclosebtn aria-label="Close">✕</button></div>
    <div class="tk-mbody"><div class="tk-mmain">
      <div class="tk-mrow"><div><h5>Labels</h5><div class="tk-chips">${D.labels.filter(l => l.name || (c.idLabels || []).includes(l.id)).map(l => `<button class="tk-lchip ${(c.idLabels || []).includes(l.id) ? "on" : ""}" style="--lc:${LBL[l.color] || "#8590a2"}" ${ed ? `data-tklabel="${l.id}"` : "disabled"}>${esc(l.name || l.color)}</button>`).join("") || `<span class="note">No labels on this board</span>`}</div></div>
        <div><h5>Members</h5><div class="tk-who">${D.members.map(m => `<button type="button" class="${(c.idMembers || []).includes(m.id) ? "on" : ""}" ${ed ? `data-tkmem="${m.id}"` : "disabled"}>${pav(m.fullName)}${esc(m.fullName.split(" ")[0])}</button>`).join("")}</div></div>
        <div><h5>Due date</h5><div class="tk-duef"><input type="date" data-tkf="due" value="${c.due ? c.due.slice(0, 10) : ""}" ${ed ? "" : "disabled"}><label class="fl chk"><input type="checkbox" data-tkf="dueComplete" ${c.dueComplete ? "checked" : ""} ${ed ? "" : "disabled"}> Done</label></div></div></div>
      <div class="tk-msec"><h5>Description</h5>${ed ? `<textarea class="tk-mdesc" data-tkf="desc" rows="4" placeholder="Add more detail: what, why, links…">${esc(c.desc || "")}</textarea><p class="note">Saved to Trello when you click outside the box.</p>` : `<p>${esc(c.desc || "No description.")}</p>`}</div>
      <div class="tk-msec"><h5>Checklists ${all ? `<span class="note">${done}/${all}</span>` : ""}</h5>
        ${!d ? `<p class="note">Loading…</p>` : cl.map(x => { const n = x.checkItems.length, k = x.checkItems.filter(i => i.state === "complete").length; return `<div class="tk-cl"><div class="tk-clh"><b>${esc(x.name)}</b><span class="note">${k}/${n}</span></div><span class="tk-prog"><i style="width:${n ? k / n * 100 : 0}%"></i></span>
          ${x.checkItems.sort((a, b) => a.pos - b.pos).map(i => `<label class="tk-ci ${i.state === "complete" ? "on" : ""}"><input type="checkbox" ${i.state === "complete" ? "checked" : ""} ${ed ? `data-tkcheck="${i.id}"` : "disabled"}><span>${esc(i.name)}</span>${ed ? `<button class="tk-cix" data-tkcheckdel="${i.id}" title="Delete item">✕</button>` : ""}</label>`).join("")}
          ${ed ? `<form class="tk-add tk-cadd" data-tkcheckadd="${x.id}"><input name="name" placeholder="Add an item" autocomplete="off" required></form>` : ""}</div>`; }).join("")}
        ${ed ? `<form class="tk-add tk-cladd" data-tkchecklist><input name="name" placeholder="New checklist name" autocomplete="off" required><button class="btn ghost sm" type="submit">+ Checklist</button></form>` : ""}</div>
      <div class="tk-msec"><h5>Comments</h5>${ed ? `<form class="tk-com" data-comment="${c.id}"><textarea name="text" rows="2" placeholder="Write a comment (posted in Trello with your name)"></textarea><button class="btn sm" type="submit">Comment</button></form>` : ""}
        ${(d?.comments || []).map(x => `<div class="tk-cmt">${pav(x.by)}<div><b>${esc(x.by)}</b><small>${new Date(x.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small><p>${esc(x.text)}</p></div></div>`).join("") || (d ? `<p class="note">No comments yet.</p>` : "")}</div>
    </div><aside class="tk-mside"><h5>Actions</h5>
      ${ed ? `<label class="fl">Move to<select data-tkf="idList">${D.lists.map(l => `<option value="${l.id}" ${l.id === c.idList ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select></label>
        <button class="btn sm ${c.dueComplete ? "ghost" : ""}" data-tkdone="${c.id}">${c.dueComplete ? "Mark not done" : "✓ Mark done"}</button>
        <button class="btn ghost sm" data-tkarchive="${c.id}">Archive card</button>` : tkUnlockHtml()}
      <a class="btn ghost sm" href="${esc(c.shortUrl)}" target="_blank" rel="noopener">Open in Trello ↗</a>
      ${(d?.attachments || []).length ? `<h5 style="margin-top:12px">Attachments</h5>${d.attachments.map(a => `<a class="lnk" href="${esc(a.url)}" target="_blank" rel="noopener">📎 ${esc(a.name)}</a>`).join("")}` : ""}
      ${TK.busy ? `<p class="note">Saving to Trello…</p>` : ""}</aside></div></div></div>`;
}
function renderTasks(cardId) {
  TK.open = cardId || null;
  const D = TK.data, body = $("tk-body"); if (!body) return;
  if (!D) { body.innerHTML = `<div class="pv-sec"><div class="empty"><span>Loading the Trello board…</span></div></div>`; return; }
  if (!D.configured) { body.innerHTML = tkConnectHtml(D); return; }
  const lists = D.lists, ed = !!myCode(), c = D.cards.find(x => x.id === cardId);
  if (c && !TK.det[c.id]) tkCardLoad(c.id);
  const usedL = D.labels.filter(l => D.cards.some(x => (x.idLabels || []).includes(l.id)));
  body.innerHTML = `${ed ? "" : `<div class="pv-sec">${tkUnlockHtml()}</div>`}
    <div class="pv-sec tk-bar"><div class="seg"><button class="${TK.mine ? "" : "on"}" data-tkmine="0">Whole team</button><button class="${TK.mine ? "on" : ""}" data-tkmine="1">My cards</button></div>
      <label class="search"><svg class="ic" viewBox="0 0 24 24" style="width:16px;height:16px"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="tk-q" placeholder="Search cards" value="${esc(TK.q)}"></label>
      ${usedL.length ? `<span class="tk-chips">${usedL.map(l => `<button class="tk-lchip sm ${TK.lbl === l.id ? "on" : ""}" style="--lc:${LBL[l.color] || "#8590a2"}" data-tklf="${l.id}">${esc(l.name || l.color)}</button>`).join("")}</span>` : ""}
      <span class="note">${TK.busy ? "Saving to Trello…" : TK.err ? `<b style="color:#c2410c">${esc(TK.err)}</b>` : `Live · ${new Date(D.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}${ed ? " · drag cards to move them" : ""}`}</span>
      <a class="btn ghost sm" href="${esc(D.board.url)}" target="_blank" rel="noopener">Open in Trello ↗</a></div>
    <div class="tk-board">${lists.map(l => { const cs = D.cards.filter(x => x.idList === l.id).sort((a, b) => a.pos - b.pos), shown = cs.filter(tkShown);
      return `<section class="tk-col" data-list="${l.id}"><header>${TK.ledit === l.id ? `<form class="tk-lform" data-lrename="${l.id}"><input name="name" value="${esc(l.name)}" required></form>` : `<b ${ed ? `data-ledit="${l.id}" title="Double-click to rename"` : ""}>${esc(l.name)}</b>`}<span>${shown.length}${shown.length !== cs.length ? "/" + cs.length : ""}</span>
          ${ed ? `<button class="tk-lm" data-lmenu="${l.id}" aria-label="List actions">⋯</button>` : ""}
          ${TK.lmenu === l.id ? `<div class="tk-lpop"><button data-ledit2="${l.id}">Rename list</button><button data-tkadd="${l.id}">Add a card</button><button data-larchive="${l.id}" class="danger">Archive list</button></div>` : ""}</header>
        <div class="tk-cards" data-drop="${l.id}">${shown.map(tkCard).join("")}</div>
        ${TK.adding === l.id ? `<form class="tk-add" data-addlist="${l.id}"><textarea name="name" rows="2" placeholder="Card title · Enter adds, Esc closes" required></textarea><input name="due" type="date" aria-label="Due date"><div><button class="btn sm" type="submit">Add card</button><button class="btn ghost sm" type="button" data-tkadd="">Cancel</button></div></form>`
          : ed ? `<button class="tk-new" data-tkadd="${l.id}">+ Add a card</button>` : ""}</section>`; }).join("")}
      ${ed ? `<section class="tk-col tk-newcol">${TK.newList ? `<form class="tk-lform" data-listadd><input name="name" placeholder="List name" required><div class="row"><button class="btn sm" type="submit">Add list</button><button class="btn ghost sm" type="button" data-newlist="0">Cancel</button></div></form>` : `<button class="tk-new" data-newlist="1">+ Add another list</button>`}</section>` : ""}</div>
`;
  /* the card window lives on the page itself, above everything */
  let mr = $("tk-mroot"); if (!mr) { mr = document.createElement("div"); mr.id = "tk-mroot"; document.body.appendChild(mr); }
  mr.innerHTML = c && location.hash.startsWith("#tasks") ? tkModal(c) : "";
  document.body.classList.toggle("tk-modal-open", !!c);
  if (TK.adding) body.querySelector(`[data-addlist="${TK.adding}"] textarea`)?.focus();
  if (TK.ledit) { const i = body.querySelector("[data-lrename] input"); i?.focus(); i?.select(); }
  mr.querySelectorAll(".tk-mtitle").forEach(t => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; });
}
/* local change first (the board answers instantly), then Trello */
function tkLocal(id, patch) { const c = TK.data.cards.find(x => x.id === id); if (c) Object.assign(c, patch); }
function tkSave(id, k, v) {
  const c = TK.data.cards.find(x => x.id === id); if (!c) return;
  const val = k === "due" ? (v ? v + "T12:00:00+04:00" : "") : v;
  if ((k === "due" ? (c.due || "").slice(0, 10) : c[k]) === (k === "due" ? v : v)) return;
  tkLocal(id, { [k]: k === "due" ? (v ? val : null) : v }); renderTasks(TK.open);
  tkDo({ action: "update", id, [k]: val }, { quiet: true });
}
document.addEventListener("click", e => {
  if (!e.target.closest("#task-view") && !e.target.closest(".tk-modal")) return;
  const pk = e.target.closest("[data-tkpick]"); if (pk) { tkConnect({ action: "pick", board: pk.dataset.tkpick }); return; }
  if (e.target.closest("[data-tkboards]")) { tkConnect({ action: "connect-list" }); return; }
  if (e.target.matches("[data-tkclose]") || e.target.closest("[data-tkclosebtn]")) { go("#tasks"); return; }
  const dn = e.target.closest("[data-tkdone]"); if (dn) { e.stopPropagation(); const c = TK.data.cards.find(x => x.id === dn.dataset.tkdone); tkLocal(c.id, { dueComplete: !c.dueComplete }); renderTasks(TK.open); tkDo({ action: "update", id: c.id, dueComplete: c.dueComplete }, { quiet: true }); return; }
  const m = e.target.closest("[data-tkmine]"); if (m) { TK.mine = m.dataset.tkmine === "1"; renderTasks(TK.open); return; }
  const lf = e.target.closest("[data-tklf]"); if (lf) { TK.lbl = TK.lbl === lf.dataset.tklf ? "" : lf.dataset.tklf; renderTasks(TK.open); return; }
  const lm = e.target.closest("[data-lmenu]"); if (lm) { TK.lmenu = TK.lmenu === lm.dataset.lmenu ? null : lm.dataset.lmenu; renderTasks(TK.open); return; }
  const le = e.target.closest("[data-ledit2]"); if (le) { TK.ledit = le.dataset.ledit2; TK.lmenu = null; renderTasks(TK.open); return; }
  const la = e.target.closest("[data-larchive]"); if (la) { TK.lmenu = null; if (confirm("Archive this list in Trello? Its cards go with it; both can be restored from Trello's archive.")) tkDo({ action: "list-archive", idList: la.dataset.larchive }); else renderTasks(TK.open); return; }
  const nl = e.target.closest("[data-newlist]"); if (nl) { TK.newList = nl.dataset.newlist === "1"; renderTasks(TK.open); document.querySelector("[data-listadd] input")?.focus(); return; }
  const a = e.target.closest("[data-tkadd]"); if (a) { TK.adding = a.dataset.tkadd || null; TK.lmenu = null; renderTasks(TK.open); return; }
  const mem = e.target.closest("[data-tkmem]"); if (mem) { const c = TK.data.cards.find(x => x.id === TK.open), on = !mem.classList.contains("on"); tkLocal(c.id, { idMembers: on ? [...c.idMembers, mem.dataset.tkmem] : c.idMembers.filter(x => x !== mem.dataset.tkmem) }); renderTasks(TK.open); tkDo({ action: "member", id: c.id, idMember: mem.dataset.tkmem, on }, { quiet: true }); return; }
  const lb = e.target.closest("[data-tklabel]"); if (lb) { const c = TK.data.cards.find(x => x.id === TK.open), on = !lb.classList.contains("on"); tkLocal(c.id, { idLabels: on ? [...(c.idLabels || []), lb.dataset.tklabel] : c.idLabels.filter(x => x !== lb.dataset.tklabel) }); renderTasks(TK.open); tkDo({ action: "label", id: c.id, idLabel: lb.dataset.tklabel, on }, { quiet: true }); return; }
  const ck = e.target.closest("[data-tkcheck]"); if (ck) { const id = TK.open, it = TK.det[id]?.checklists.flatMap(x => x.checkItems).find(i => i.id === ck.dataset.tkcheck); if (it) it.state = ck.checked ? "complete" : "incomplete"; tkDo({ action: "check", id, idCheckItem: ck.dataset.tkcheck, done: ck.checked }, { quiet: true, card: id, force: true }); return; }
  const cd = e.target.closest("[data-tkcheckdel]"); if (cd) { e.preventDefault(); tkDo({ action: "check-del", id: TK.open, idCheckItem: cd.dataset.tkcheckdel }, { quiet: true, card: TK.open, force: true }); return; }
  const ar = e.target.closest("[data-tkarchive]"); if (ar && confirm("Archive this card in Trello? It can be restored from Trello's archive.")) { tkDo({ action: "update", id: ar.dataset.tkarchive, closed: true }); go("#tasks"); return; }
  if (!e.target.closest(".tk-lpop, [data-lmenu]") && TK.lmenu) { TK.lmenu = null; renderTasks(TK.open); }
  const op = e.target.closest("[data-open]"); if (op && !e.target.closest("button, a, input")) go("#tasks/" + op.dataset.open);
});
document.addEventListener("dblclick", e => { const l = e.target.closest("[data-ledit]"); if (l) { TK.ledit = l.dataset.ledit; renderTasks(TK.open); } });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.querySelector(".tk-modal")) { e.stopImmediatePropagation(); go("#tasks"); return; }
  if (e.key === "Escape" && (TK.adding || TK.ledit || TK.newList)) { e.stopImmediatePropagation(); TK.adding = TK.ledit = null; TK.newList = false; renderTasks(TK.open); return; }
  if (e.key === "Enter" && !e.shiftKey && e.target.matches?.("[data-addlist] textarea, .tk-mtitle")) { e.preventDefault(); e.target.matches(".tk-mtitle") ? e.target.blur() : e.target.form.requestSubmit(); return; }
  if (e.key === "Enter" && e.target.matches?.("[data-open]")) go("#tasks/" + e.target.dataset.open);
}, true);
document.addEventListener("input", e => { if (e.target.id === "tk-q") { TK.q = e.target.value; const p = e.target.selectionStart; renderTasks(TK.open); const q = $("tk-q"); q.focus(); q.setSelectionRange(p, p); } });
document.addEventListener("change", e => { const f = e.target.closest(".tk-modal [data-tkf]"); if (!f || f.matches("textarea")) return; tkSave(TK.open, f.dataset.tkf, f.type === "checkbox" ? f.checked : f.value); });
document.addEventListener("focusout", e => { const f = e.target.closest?.(".tk-modal textarea[data-tkf]"); if (f) setTimeout(() => tkSave(TK.open, f.dataset.tkf, f.value.trim()), 0); });
document.addEventListener("submit", e => {
  const f = e.target, d = Object.fromEntries(new FormData(f));
  if (f.dataset.tkunlock !== undefined) { e.preventDefault(); tkUnlock(d.code); return; }
  if (f.dataset.tkconnect !== undefined) { e.preventDefault(); tkConnect({ action: "connect", key: d.key, token: d.token }); return; }
  if (f.dataset.addlist) { e.preventDefault(); const name = d.name.trim(); if (!name) return; const id = "tmp" + Date.now(); TK.data.cards.push({ id, idList: f.dataset.addlist, name, pos: 1e12, idMembers: [], idLabels: [], badges: {}, due: d.due || null }); tkDo({ action: "create", idList: f.dataset.addlist, name, due: d.due ? d.due + "T12:00:00+04:00" : null }, { quiet: true }); renderTasks(TK.open); return; }
  if (f.dataset.lrename) { e.preventDefault(); const l = TK.data.lists.find(x => x.id === f.dataset.lrename); TK.ledit = null; if (d.name.trim() && d.name.trim() !== l.name) { l.name = d.name.trim(); tkDo({ action: "list-rename", idList: l.id, name: l.name }); } else renderTasks(TK.open); return; }
  if (f.dataset.listadd !== undefined) { e.preventDefault(); TK.newList = false; tkDo({ action: "list-add", name: d.name.trim() }); return; }
  if (f.dataset.tkcheckadd) { e.preventDefault(); tkDo({ action: "check-add", idChecklist: f.dataset.tkcheckadd, name: d.name.trim() }, { quiet: true, card: TK.open, force: true }); return; }
  if (f.dataset.tkchecklist !== undefined) { e.preventDefault(); tkDo({ action: "checklist", id: TK.open, name: d.name.trim() }, { quiet: true, card: TK.open, force: true }); return; }
  if (f.dataset.comment) { e.preventDefault(); if (d.text.trim()) tkDo({ action: "comment", id: f.dataset.comment, text: d.text.trim() }, { quiet: true, card: f.dataset.comment, force: true }); }
});
/* drag a card: reorder inside a list or move it to another, with a gap showing where it lands */
const tkPh = document.createElement("div"); tkPh.className = "tk-ph";
document.addEventListener("dragstart", e => { const c = e.target.closest?.("[data-card]"); if (!c || !myCode()) return; TK.drag = c.dataset.card; e.dataTransfer.setData("text/card", c.dataset.card); e.dataTransfer.effectAllowed = "move"; requestAnimationFrame(() => c.classList.add("dragging")); });
document.addEventListener("dragend", () => { TK.drag = null; tkPh.remove(); document.querySelectorAll(".dragging, .tk-col.over").forEach(x => x.classList.remove("dragging", "over")); });
document.addEventListener("dragover", e => {
  if (!TK.drag) return; const zone = e.target.closest?.(".tk-col")?.querySelector(".tk-cards"); if (!zone) return; e.preventDefault();
  document.querySelectorAll(".tk-col.over").forEach(x => x !== zone.parentElement && x.classList.remove("over")); zone.parentElement.classList.add("over");
  const after = [...zone.querySelectorAll("[data-card]:not(.dragging)")].find(x => e.clientY < x.getBoundingClientRect().top + x.offsetHeight / 2);
  after ? zone.insertBefore(tkPh, after) : zone.appendChild(tkPh);
});
document.addEventListener("drop", e => {
  if (!TK.drag) return; const zone = e.target.closest?.(".tk-col")?.querySelector(".tk-cards"); if (!zone) return; e.preventDefault();
  const id = TK.drag, list = zone.dataset.drop, c = TK.data.cards.find(x => x.id === id);
  const sib = [...zone.children].filter(x => x === tkPh || (x.dataset.card && x.dataset.card !== id)), i = sib.indexOf(tkPh);
  const card = x => TK.data.cards.find(y => y.id === x?.dataset?.card), prev = card(sib[i - 1]), next = card(sib[i + 1]);
  const pos = prev && next ? (prev.pos + next.pos) / 2 : prev ? prev.pos + 65536 : next ? next.pos / 2 : 65536;
  TK.drag = null; tkPh.remove();
  if (c.idList === list && Math.abs(c.pos - pos) < 1e-6) return renderTasks(TK.open);
  tkLocal(id, { idList: list, pos }); renderTasks(TK.open);
  tkDo({ action: "update", id, idList: list, pos }, { quiet: true });
});
/* Trello → hub: refresh every 30 s while the page is open, and when the tab comes back */
setInterval(() => { if (!document.hidden && !TK.busy) tkLoad(true); }, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) tkLoad(true); });

function renderCal() {
  const y = calMonth.getFullYear(), mo = calMonth.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate(), today = new Date().toDateString();
  const cells = []; for (let i = 0; i < 42; i++) { const d = new Date(y, mo, 1 - first + i); cells.push(d); }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  $("cv-body").innerHTML = `<div class="pv-sec"><div class="cal2-nav"><button class="x" data-cal="-1" aria-label="Previous month">‹</button><h3>${calMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3><button class="x" data-cal="1" aria-label="Next month">›</button></div>
    <div class="cal2">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(w => `<div class="wd">${w}</div>`).join("")}
    ${cells.slice(0, Math.ceil((first + days) / 7) * 7).map(d => `<div class="d ${d.getMonth() !== mo ? "out" : ""} ${d.toDateString() === today ? "today" : ""}">${d.getDate()}${EVENTS.filter(e => e.date === iso(d)).map(e => `<span class="ev" title="${esc(e.title)}">${esc(e.title)}</span>`).join("")}</div>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>Coming up</span></h4>${nextEvents(8)}</div>
    <div class="pv-sec"><h4><span>Google Calendar</span><span class="legend2">the team's shared calendar, live</span></h4>${typeof embBlock === "function" ? embBlock("calendar", "", { openN: 1 }) : ""}</div>`;
}
const GUIDE = [
  ["#00629b", "team", "Home", "Greeting, the team at a glance and a card for every section. The bell shows news; a blue badge means something new.", ""],
  ["#e6408f", "team", "Team", "Who is in Energy Electronics, who leads, and each person's profile, projects and attendance.", "#team"],
  ["#3b82f6", "proj", "Projects", "Every course and workshop with its stage (idea → done), sessions, attendance and documents.", "#projects"],
  ["#0c66e4", "proj", "Tasks", "Our Trello board, live. Add, move, finish and comment on tasks here and Trello updates by itself.", "#tasks"],
  ["#1f9d55", "proj", "Door check-in", "On event days the attendance page has a check-in screen for the laptop at the door.", "#projects/sample/attendance"],
  ["#20b25a", "ment", "Mentors", "The five teammates' networks on one map, a mentor search per project, and each person's profile with LinkedIn beside the hub.", "#mentors"],
  ["#f43f5e", "drive", "PR & Media", "Photos, videos, posters and posts: the PR workflow step by step, one folder per event.", "#pr"],
  ["#14b8a6", "drive", "HR & Recruitment", "Application forms, responses in Excel, shortlists and interview schedules.", "#hr"],
  ["#64748b", "drive", "Attendance & Certificates", "Door check-in and trackers, certificates per event and feedback surveys.", "#ops"],
  ["#8b5cf6", "drive", "Drive", "The team's Google Drive in four numbered folders, browsable here with sheets you can edit inside the hub.", "#files"],
  ["#f97316", "cal", "Calendar", "Sessions, deadlines and meetings by month, with what is coming up next.", "#calendar"],
];
function renderGuide() {
  $("gv-body").innerHTML = `<div class="pv-sec"><p>This hub is new, like the branch. Sections that are still empty say what will appear there; they fill in as the team runs its first projects.</p>
    <div class="gsteps">${GUIDE.map(([c, i, t, d, g], k) => `<button class="gstep" style="--gc:${c}" data-go="${g}"><span class="gi">${ICON[i]}</span><span><b>${k + 1}. ${t}</b><p>${d}</p></span></button>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>On your phone</span></h4><p class="note">iPhone: open the hub in Safari → Share → Add to Home Screen. Android: Chrome menu → Add to Home screen. It opens like an app, with the EE icon.</p></div>`;
}

/* ---------- door check-in: participants type their name at the door; the attendance tracker fills itself ---------- */
const CI = { data: {}, p: null, s: null, q: "", flash: null };
async function ciLoad(p) { try { CI.data[p] = await (await fetch("/api/checkin?p=" + encodeURIComponent(p), { cache: "no-store" })).json(); } catch (e) { CI.data[p] = CI.data[p] || {}; } }
/* the hub's tracker takes a door session only once it is closed (one hour after the last arrival):
   checked in → attended; on the list but not checked in → absent; an excused mark stays excused */
function marksWithCheckins(p, A) {
  const fin = (CI.data[p] || {}).final || {};
  return { ...A, people: A.people.map(x => ({ ...x, marks: x.marks.map((m, i) => fin[i] ? (fin[i].present.includes(x.n) ? "A" : m === "E" ? "E" : "X") : m) })) };
}
/* a door session that is still open: how many are in and when it closes */
function ciOpen(p) {
  const d = CI.data[p] || {}, fin = d.final || {};
  return Object.entries(d).filter(([k]) => /^\d+$/.test(k) && !fin[k]).map(([s, h]) => { const t = Object.values(h).map(Number); return { s: +s, n: t.length, closes: Math.max(...t) + 3600e3 }; });
}
const ciToday = A => { if (!A.sessions.some(Boolean)) return 0; const t = new Date().toISOString().slice(0, 10); const i = A.sessions.indexOf(t); if (i >= 0) return i; const j = A.sessions.findIndex(d => d >= t); return j >= 0 ? j : A.sessions.length - 1; };
function renderCheckin(p) {
  const P = PROJECTS.find(x => x.id === p), A = ATTENDANCE[p], v = $("ci-body");
  if (!P || !A) { v.innerHTML = `<div class="ci-wrap"><div class="empty"><b>No participant list for this project yet</b><span>Send the list of registered people a day before the event and the check-in opens here.</span></div></div>`; return; }
  if (CI.s === null || CI.p !== p) { CI.p = p; CI.s = ciToday(A); }
  const ci = (CI.data[p] || {})[CI.s] || {}, here = A.people.filter(x => ci[x.n]), q = CI.q.trim().toLowerCase();
  const hits = q.length >= 2 ? A.people.filter(x => x.name && !ci[x.n] && x.name.toLowerCase().includes(q)).slice(0, 6) : [];
  $("ci-h").textContent = P.title;
  v.innerHTML = `<div class="ci-wrap">
    <div class="ci-top"><div class="seg">${A.sessions.map((d, i) => `<button class="${i === CI.s ? "on" : ""}" data-cis="${i}">S${i + 1}${d ? " · " + fmtDate(d, { day: "numeric", month: "short" }) : ""}</button>`).join("")}</div>
      <span class="ci-count"><b>${here.length}</b> of ${A.people.length} here</span></div>
    ${CI.flash ? `<div class="ci-ok" role="status"><span>✓</span><b>Welcome, ${esc(CI.flash.split(" ")[0])}!</b><small>You're checked in for Session ${CI.s + 1}. Enjoy the session.</small></div>` : `
    <label class="ci-ask" for="ci-q">Type your name to check in</label>
    <input id="ci-q" class="ci-in" autocomplete="off" placeholder="e.g. Aysel" value="${esc(CI.q)}">
    <div class="ci-hits">${hits.map(x => `<button data-cin="${x.n}">${pav(x.name)}<span>${esc(x.name)}</span><small>#${x.n}</small></button>`).join("") || (q.length >= 2 ? `<p class="note">No one by that name is on the list. Ask the organisers at the desk.</p>` : `<p class="note">Your name is on the list of selected participants.</p>`)}</div>`}
    <details class="ci-list" ${myCode() ? "" : "hidden"}><summary>Organiser view · ${here.length} checked in</summary>
      <div class="gsteps">${here.sort((a, b) => ci[b.n] - ci[a.n]).map(x => `<div class="gstep"><span class="gi">✓</span><span><b>${esc(x.name)} <small class="note">#${x.n}</small></b><p>${new Date(+ci[x.n]).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} <button class="lnk" data-ciundo="${x.n}">undo</button></p></span></div>`).join("") || `<p class="note">Nobody yet.</p>`}</div>
      <p class="note">One hour after the last arrival the hub's tracker takes everyone in (no-shows become absent); one hour after that the Google Sheet in Drive updates itself.</p></details></div>`;
  if (!CI.flash) { const i = $("ci-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}
async function ciMark(n, undo) {
  if (!myCode()) { alert("Open this screen once with your personal link (?me=…) on the check-in computer."); return; }
  const p = CI.p, s = CI.s, A = ATTENDANCE[p], x = A.people.find(y => y.n === n);
  CI.data[p] = CI.data[p] || {}; CI.data[p][s] = CI.data[p][s] || {};
  if (undo) delete CI.data[p][s][n]; else { CI.data[p][s][n] = Date.now(); CI.flash = x.name; CI.q = ""; }
  renderCheckin(p);
  try { const r = await fetch("/api/checkin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: myCode(), p, s, n, undo: !!undo }) }); if (!r.ok) throw 0; }
  catch (e) { alert("Could not save that check-in. Check the internet connection and try again."); await ciLoad(p); }
  if (!undo) setTimeout(() => { CI.flash = null; renderCheckin(p); }, 2200);
}
document.addEventListener("input", e => { if (e.target.id === "ci-q") { CI.q = e.target.value; renderCheckin(CI.p); } });
document.addEventListener("keydown", e => { if (e.target.id === "ci-q" && e.key === "Enter") { const b = document.querySelector("[data-cin]"); if (b && document.querySelectorAll("[data-cin]").length === 1) b.click(); } });
document.addEventListener("click", e => {
  const s = e.target.closest("[data-cis]"); if (s) { CI.s = +s.dataset.cis; renderCheckin(CI.p); return; }
  const n = e.target.closest("[data-cin]"); if (n) { ciMark(+n.dataset.cin); return; }
  const u = e.target.closest("[data-ciundo]"); if (u) { ciMark(+u.dataset.ciundo, true); }
});

/* ---------- router ---------- */
let HOME_Y = 0;
function route() {
  const [sec, sub, sub2] = location.hash.replace(/^#/, "").split("/");
  const view = VIEWS[sec];
  Object.values(VIEWS).forEach(v => { $(v).hidden = v !== view; });
  RAIL.querySelectorAll("button[data-c]").forEach(b => b.classList.remove("on"));
  $(view ? NAV[sec] : "nav-home").classList.add("on"); meltActive(); floatTopRow();
  if (sec === "team") renderTeam(sub);
  else if (sec === "projects") { renderProjects(sub, sub2 || ""); if (sub && ATTENDANCE[sub] && !CI.data[sub]) ciLoad(sub).then(() => location.hash.startsWith("#projects/" + sub) && renderProjects(sub, sub2 || "")); }
  else if (sec === "checkin") { renderCheckin(sub); ciLoad(sub).then(() => location.hash.startsWith("#checkin") && renderCheckin(sub)); }
  else if (sec === "tasks") { renderTasks(sub); if (!TK.data) tkLoad(); }
  if (sec !== "tasks" && $("tk-mroot")) { $("tk-mroot").innerHTML = ""; document.body.classList.remove("tk-modal-open"); }
  else if (sec === "mentors" && typeof renderMentors === "function") renderMentors(sub || "");
  else if (typeof WS !== "undefined" && WS[sec]) renderWS(sec);
  else if (sec === "files") renderDrive(sub, sub2);
  else if (sec === "calendar") renderCal();
  else if (sec === "guide") renderGuide();
  /* one scrollbar for everything: pages scroll with the browser window; home keeps its place */
  const was = document.body.classList.contains("pv-open");
  if (view && !was) HOME_Y = scrollY;
  document.body.classList.toggle("pv-open", !!view);
  if (view && !(sec === "tasks" && sub)) scrollTo(0, 0); else if (!view && was) requestAnimationFrame(() => scrollTo(0, HOME_Y));
}
function go(h) { if (!h) { history.pushState(null, "", location.pathname + location.search); route(); } else if (location.hash === h) route(); else location.hash = h; }
/* desktop page mode: the bell and name chip float above the open page */
function floatTopRow() {
  const row = document.querySelector(".top-row"), open = Object.values(VIEWS).some(v => !$(v).hidden) && !isPhone();
  if (open && row.parentElement !== document.body) { row._home = row.parentElement; document.body.appendChild(row); row.classList.add("floating"); }
  else if (!open && row._home) { row._home.prepend(row); row.classList.remove("floating"); row._home = null; }
}

/* ---------- rail: the same melting bar as the AI & Mechatronics hub ---------- */
const RAIL = document.querySelector(".rail"), MELT = { svg: null, btns: [] }, RAIL_HOME = RAIL.parentElement;
function railPlace() { if (isPhone() && RAIL.parentElement !== document.body) document.body.appendChild(RAIL); else if (!isPhone() && RAIL.parentElement !== RAIL_HOME) RAIL_HOME.prepend(RAIL); }
function meltBuild() {
  const btns = [...RAIL.querySelectorAll("button[data-c]")]; MELT.btns = btns;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"); svg.classList.add("melt-svg"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<defs><filter id="melt-goo" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>
    <filter id="melt-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <g filter="url(#melt-goo)"><rect class="bar"/>${btns.map(b => `<circle class="bump" data-for="${b.id}"/>`).join("")}</g>
    <g>${btns.map(b => `<circle class="drop glow" data-for="${b.id}" fill="${b.dataset.c}" filter="url(#melt-glow)" opacity="0"/><circle class="drop" data-for="${b.id}" fill="${b.dataset.c}"/>`).join("")}</g>`;
  RAIL.prepend(svg); MELT.svg = svg;
  const sh = document.createElement("span"); sh.className = "rail-shadow"; RAIL.prepend(sh);
  btns.forEach(b => b.style.setProperty("--bc", b.dataset.c));
  RAIL.classList.add("melt");
}
function meltLayout() {
  if (!MELT.svg) return;
  const h = isPhone(), W = h ? RAIL.scrollWidth : RAIL.offsetWidth, H = h ? RAIL.offsetHeight : RAIL.scrollHeight, top = h ? 24 : 0, barH = H - top;
  const svg = MELT.svg; svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const bar = svg.querySelector(".bar"); bar.setAttribute("x", 0); bar.setAttribute("y", top); bar.setAttribute("width", W); bar.setAttribute("height", barH); bar.setAttribute("rx", h ? 24 : 26);
  const R = h ? 22 : 21;
  MELT.btns.forEach(b => {
    const cx = b.offsetLeft + b.offsetWidth / 2, cy = h ? top + barH / 2 : b.offsetTop + b.offsetHeight / 2;
    svg.querySelectorAll(`[data-for="${b.id}"]`).forEach(c => { c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", c.classList.contains("bump") ? R + (h ? 8 : 6) : c.classList.contains("glow") ? R + 2 : R); });
  });
  const rise = h ? -(barH / 2 - 1) : 0;
  svg.style.setProperty("--rise", rise + "px");
  RAIL.style.setProperty("--irise", (h ? rise + 1 : 0) + "px");
  meltActive();
}
function meltActive() {
  if (!MELT.svg) return;
  const on = MELT.btns.find(b => b.classList.contains("on")) || MELT.btns[0];
  MELT.svg.querySelectorAll(".bump, .drop").forEach(c => c.classList.toggle("up", c.dataset.for === on?.id));
  MELT.svg.querySelectorAll(".glow").forEach(c => c.setAttribute("opacity", c.dataset.for === on?.id ? ".55" : "0"));
  if (on) RAIL.style.setProperty("--nc", on.dataset.c);
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const z = e.target.closest("[data-szoom]");
  if (z) { const d = +z.dataset.szoom; dSheetZoom = d === 0 ? 1 : Math.min(2, Math.max(0.5, Math.round((dSheetZoom + d * 0.1) * 10) / 10));
    $("dsheet")?.style.setProperty("--sz", dSheetZoom); const v = $("szv"); if (v) v.textContent = Math.round(dSheetZoom * 100) + "%"; return; }
  if (e.target.closest("[data-sfull]")) { const w = $("dsheet"); if (!w) return; if (document.fullscreenElement) document.exitFullscreen(); else w.requestFullscreen?.().catch(() => window.open(w.querySelector("iframe").src.replace("rm=minimal", ""), "_blank")); return; }
  const af = e.target.closest("[data-attf]"); if (af) { attF = af.dataset.attf; route(); }
});
document.addEventListener("input", e => { if (e.target.id === "att-q") { attQ = e.target.value; const p = e.target.selectionStart; route(); const q = $("att-q"); q?.focus(); q?.setSelectionRange(p, p); } });
document.addEventListener("click", e => {
  const pick = e.target.closest("[data-pick]"); if (pick) { setMe(pick.dataset.pick); $("picker").hidden = true; renderTop(); return; }
  if (e.target.closest("#pk-guest")) { try { localStorage.setItem("ee-guest", "1"); } catch (x) {} $("picker").hidden = true; return; }
  if (e.target.closest("#me-chip")) { openPicker(); return; }
  if (e.target.closest("#bell")) { openBell(); return; }
  if (!e.target.closest("#npop")) $("npop").hidden = true;
  const cal = e.target.closest("[data-cal]"); if (cal) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +cal.dataset.cal, 1); renderCal(); return; }
  if (e.target.closest("[data-close]") || e.target.closest("#nav-home")) { go(""); return; }
  if (e.target.closest("#nav-theme")) { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.setItem("ee-theme", t); } catch (x) {} return; }
  const g = e.target.closest("[data-go]"); if (g) { $("npop").hidden = true; go(g.dataset.go); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("picker").hidden) $("picker").hidden = true; else if (location.hash) go(""); } });
window.addEventListener("hashchange", route);
window.addEventListener("popstate", route);
window.addEventListener("resize", () => requestAnimationFrame(() => { railPlace(); meltLayout(); floatTopRow(); }));

railPlace(); meltBuild(); requestAnimationFrame(meltLayout);
renderMe(); renderBell(); renderHome(); route(); readIdentity(); tkLoad(true); loadSrvNotices(); setInterval(loadSrvNotices, 120000);
setInterval(renderTop, 60000);
