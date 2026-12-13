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
  if (code && crypto.subtle) { const n = ME_LINKS[await sha256(code)]; if (n) setMe(n); }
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
function renderBell() {
  const list = HUB_NOTICES.filter(forMe), s = seen(), fresh = list.filter(n => !s.includes(n.id)).length;
  $("bell-n").hidden = !fresh; $("bell-n").textContent = fresh; $("bell").classList.toggle("ring", !!fresh);
  document.title = (fresh ? `(${fresh}) ` : "") + "Energy Electronics Hub · IEEE ASOIU";
  $("npop").innerHTML = `<h4>Notifications</h4><div class="nlist">${list.length ? [...list].sort((a, b) => b.at - a.at).map(n => `
    <button class="nrow ${s.includes(n.id) ? "" : "new"}" data-go="${esc(n.link || "")}"><span class="ni">📣</span><span><b>${esc(n.title)}</b><small>${esc(n.body)}</small><i>${new Date(n.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</i></span></button>`).join("")
    : `<div class="empty"><span>No notifications yet.</span></div>`}</div>`;
}
function openBell() {
  const p = $("npop"); p.hidden = !p.hidden;
  if (!p.hidden) setTimeout(() => { try { localStorage.setItem("ee-seen", JSON.stringify(HUB_NOTICES.map(n => n.id))); } catch (e) {} const keep = p.innerHTML; renderBell(); p.innerHTML = keep; }, 600);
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
  $("proj-home").innerHTML = PROJECTS.map(projCard).join("") + `<div class="pj-slot"><b>Next project</b><span>A workshop, field trip or competition the team runs next.</span></div>`;
  $("mentor-home").innerHTML = MENTORS.length ? `<div class="roster">${MENTORS.slice(0, 6).map(mentorRow).join("")}</div>`
    : `<div class="empty"><b>No mentors scouted yet</b><span>Power-systems engineers, power-electronics researchers and energy-sector speakers the team finds go here, with where each one is in the pipeline.</span></div>`;
  $("cal-home").innerHTML = weekStrip() + nextEvents(3);
  $("drive-home").innerHTML = DRIVE_FOLDER ? `<div class="empty"><b>Drive linked</b><span>${DRIVE_FILES.length} files mirrored. Open the drive to browse them.</span></div>`
    : `<div class="empty"><b>The team Drive folder is not linked yet</b><span>Once the team has a Google Drive folder, it opens live here: proposals, minute sheets and attendance lists.</span></div>`;
}
const leadOf = p => TEAM.find(m => m.id === p.lead);
function projCard(p) {
  const l = leadOf(p);
  return `<button class="pj" data-go="#projects/${p.id}"><div class="pj-m"><span class="st ${p.status}">${stageName(p.status)}</span>${p.sessions ? `<span class="tag">${p.sessions} sessions</span>` : ""}</div>
    <h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p>
    <div class="pj-m">${l ? `${pav(l.name)}<span class="note">Lead · ${esc(l.name)}</span>` : ""}<span class="note" style="margin-left:auto">${esc(p.when || "")}</span></div></button>`;
}
function mentorRow(m) { return `<a class="mem" href="${esc(m.url || "#")}" target="_blank" rel="noopener">${pav(m.name)}<span class="who"><div class="nm">${esc(m.name)}</div><div class="rl">${esc(m.field || "")}</div></span></a>`; }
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
const VIEWS = { team: "team-view", projects: "proj-view", mentors: "mentor-view", files: "drive-view", calendar: "cal-view", guide: "guide-view" };
const NAV = { team: "nav-team", projects: "nav-proj", mentors: "nav-mentors", files: "nav-files", calendar: "nav-cal", guide: "nav-guide" };
let calMonth = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })();

function renderTeam(sel) {
  const lead = TEAM.filter(m => m.tier === "lead"), mem = TEAM.filter(m => m.tier !== "lead"), m = TEAM.find(x => x.id === sel);
  const node = x => `<button class="node2 ${x.id === sel ? "sel" : ""}" data-go="#team/${x.id}">${avatar(x, "lg")}<span class="nm">${esc(x.name)}</span><span class="rl"><span class="tier-dot" style="background:${tierOf(x.tier).color}"></span>${esc(x.role)}</span></button>`;
  $("tv-body").innerHTML = `
    <div class="pv-sec"><h4><span>Structure</span><span class="legend2">${Object.values(TIERS).map(t => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join("")}</span></h4>
      <div class="org2"><div class="row">${lead.map(node).join("")}</div><div class="row">${mem.map(node).join("")}</div></div></div>
    ${m ? `<div class="pv-sec"><h4><span>Profile</span><a class="lnk" data-go="#team">Close profile</a></h4>
      <div class="prof">${avatar(m, "xl")}<div><h3>${esc(m.name)}</h3><div class="note">${esc(m.role)} · Energy Electronics · IEEE ASOIU</div>
        ${m.about ? `<p>${esc(m.about)}</p>` : `<p class="note">About, focus areas and links will be added.</p>`}
        <div class="tags">${(m.focus || []).map(f => `<span class="tag">${esc(f)}</span>`).join("")}${m.linkedin ? `<a class="tag hl" href="${esc(m.linkedin)}" target="_blank" rel="noopener">LinkedIn ›</a>` : ""}</div></div></div>
      <div class="facts"><div class="fact"><div class="k">Projects led</div><div class="v">${PROJECTS.filter(p => p.lead === m.id).map(p => esc(p.title)).join(", ") || "—"}</div></div>
        <div class="fact"><div class="k">Sessions on duty</div><div class="v">—</div></div><div class="fact"><div class="k">Attendance</div><div class="v">—</div></div></div></div>` : ""}
    <div class="pv-sec"><h4><span>Branch Lead Team</span></h4>${$("branch-home").innerHTML}</div>`;
}
function renderProjects(id) {
  const p = PROJECTS.find(x => x.id === id);
  $("pv-eb").textContent = p ? `Project · ${stageName(p.status)}` : "Team · Projects";
  $("pv-h").textContent = p ? p.title : "Projects";
  if (!p) {
    $("pv-body").innerHTML = `<div class="pv-sec"><div class="at-top">${STAGES.map(([k, l]) => `<div class="at-kpi ${k === "proposed" ? "hl" : ""}"><div class="k">${l}</div><div class="v">${PROJECTS.filter(x => x.status === k).length}</div></div>`).join("")}</div></div>
      <div class="pv-sec"><h4><span>All projects</span></h4><div class="ee-grid">${PROJECTS.map(projCard).join("")}<div class="pj-slot"><b>Next project</b><span>Add it in data.js · PROJECTS.</span></div></div></div>`;
    return;
  }
  const l = leadOf(p), si = STAGES.findIndex(s => s[0] === p.status);
  $("pv-body").innerHTML = `
    <div class="pv-sec"><h4><span>Stage</span></h4><div class="pipe">${STAGES.map(([, n], i) => `<div class="${i < si ? "done" : i === si ? "cur" : ""}">${n}</div>`).join("")}</div>
      <div class="facts"><div class="fact"><div class="k">Project lead</div><div class="v">${l ? esc(l.name) : "—"}</div></div><div class="fact"><div class="k">Sessions</div><div class="v">${p.sessions || "—"}</div></div>
        <div class="fact"><div class="k">When</div><div class="v">${esc(p.when || "—")}</div></div><div class="fact"><div class="k">Participants</div><div class="v">Registration not open</div></div></div>
      <p>${esc(p.blurb)}</p><div class="prof"><span></span><div class="tags">${(p.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div></div></div>
    <div class="pv-sec"><h4><span>Sessions</span><span class="legend2">topics, speakers and photos fill in as the course runs</span></h4>
      <div class="sess">${Array.from({ length: p.sessions || 0 }, (_, i) => `<div><b>Session ${i + 1}</b><span>Topic · date not set</span></div>`).join("")}</div></div>
    <div class="pv-sec two"><div><h4><span>Attendance</span></h4><div class="empty"><b>No sessions held yet</b><span>The tracker opens here after Session 1, in the same format as our other trackers.</span></div></div>
      <div><h4><span>Documents & links</span></h4><div class="gsteps">${(p.links || []).map(([t, u]) => `<a class="gstep" href="${esc(u)}" target="_blank" rel="noopener"><span class="gi">${ICON.drive}</span><span><b>${esc(t)}</b><p>${esc(u.replace(/^https?:\/\//, ""))}</p></span></a>`).join("")}
        <div class="empty"><span>The minute sheet goes here once it is in the team Drive.</span></div></div></div></div>`;
}
function renderMentors() {
  $("mv-body").innerHTML = `<div class="pv-sec"><div class="at-top">${[["Scouted", "scouted"], ["Contacted", "contacted"], ["Accepted", "accepted"], ["Declined", "declined"]].map(([l, k]) => `<div class="at-kpi"><div class="k">${l}</div><div class="v">${MENTORS.filter(m => m.status === k).length}</div></div>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>Network</span></h4>${MENTORS.length ? `<div class="roster">${MENTORS.map(mentorRow).join("")}</div>` : `<div class="empty"><b>The network is empty for now</b><span>Each teammate adds the engineers they know from LinkedIn; the pipeline (scouted → contacted → accepted) and the project they fit show here.</span></div>`}</div>`;
}
function renderDrive() {
  $("dv-body").innerHTML = DRIVE_FOLDER
    ? `<div class="pv-sec"><h4><span>Live folder</span><a class="lnk" href="https://drive.google.com/drive/folders/${esc(DRIVE_FOLDER)}" target="_blank" rel="noopener">Open in Google Drive ›</a></h4><div class="d-live"><iframe src="https://drive.google.com/embeddedfolderview?id=${esc(DRIVE_FOLDER)}#list" title="Team Drive folder" loading="lazy"></iframe></div></div>`
    : `<div class="pv-sec"><div class="at-top">${["Proposals", "Approved", "Attendance lists", "Files"].map(k => `<div class="at-kpi"><div class="k">${k}</div><div class="v">0</div></div>`).join("")}</div></div>
       <div class="pv-sec"><h4><span>Folders</span></h4><div class="ee-grid">${["Proposals", "Approved", "Attendance Lists", "Photos"].map(f => `<div class="pj-slot"><b>📁 ${f}</b><span>Empty until the team Drive is linked.</span></div>`).join("")}</div></div>`;
}
function renderCal() {
  const y = calMonth.getFullYear(), mo = calMonth.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate(), today = new Date().toDateString();
  const cells = []; for (let i = 0; i < 42; i++) { const d = new Date(y, mo, 1 - first + i); cells.push(d); }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  $("cv-body").innerHTML = `<div class="pv-sec"><div class="cal2-nav"><button class="x" data-cal="-1" aria-label="Previous month">‹</button><h3>${calMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3><button class="x" data-cal="1" aria-label="Next month">›</button></div>
    <div class="cal2">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(w => `<div class="wd">${w}</div>`).join("")}
    ${cells.slice(0, Math.ceil((first + days) / 7) * 7).map(d => `<div class="d ${d.getMonth() !== mo ? "out" : ""} ${d.toDateString() === today ? "today" : ""}">${d.getDate()}${EVENTS.filter(e => e.date === iso(d)).map(e => `<span class="ev" title="${esc(e.title)}">${esc(e.title)}</span>`).join("")}</div>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>Coming up</span></h4>${nextEvents(8)}</div>`;
}
const GUIDE = [
  ["#00629b", "team", "Home", "Greeting, the team at a glance and a card for every section. The bell shows news; a blue badge means something new."],
  ["#e6408f", "team", "Team", "Who is in Energy Electronics, who leads, and each person's profile, projects and attendance."],
  ["#3b82f6", "proj", "Projects", "Every course and workshop with its stage (idea → done), sessions, attendance and documents. The ETAP course is first."],
  ["#20b25a", "ment", "Mentors", "Engineers the team scouts as mentors and speakers, and where each one is in the pipeline."],
  ["#8b5cf6", "drive", "Drive", "The team's Google Drive folder, opened live inside the hub once it is linked."],
  ["#f97316", "cal", "Calendar", "Sessions, deadlines and meetings by month, with what is coming up next."],
];
function renderGuide() {
  $("gv-body").innerHTML = `<div class="pv-sec"><p>This hub is new, like the branch. Sections that are still empty say what will appear there; they fill in as the team runs its first projects.</p>
    <div class="gsteps">${GUIDE.map(([c, i, t, d], k) => `<button class="gstep" style="--gc:${c}" data-go="${k ? "#" + ["", "team", "projects", "mentors", "files", "calendar"][k] : ""}"><span class="gi">${ICON[i]}</span><span><b>${k + 1}. ${t}</b><p>${d}</p></span></button>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>On your phone</span></h4><p class="note">iPhone: open the hub in Safari → Share → Add to Home Screen. Android: Chrome menu → Add to Home screen. It opens like an app, with the EE icon.</p></div>`;
}

/* ---------- router ---------- */
function route() {
  const [sec, sub] = location.hash.replace(/^#/, "").split("/");
  const view = VIEWS[sec];
  Object.values(VIEWS).forEach(v => { $(v).hidden = v !== view; });
  RAIL.querySelectorAll("button[data-c]").forEach(b => b.classList.remove("on"));
  $(view ? NAV[sec] : "nav-home").classList.add("on"); meltActive(); floatTopRow();
  if (sec === "team") renderTeam(sub);
  else if (sec === "projects") renderProjects(sub);
  else if (sec === "mentors") renderMentors();
  else if (sec === "files") renderDrive();
  else if (sec === "calendar") renderCal();
  else if (sec === "guide") renderGuide();
  if (view) $(view).querySelector(".pv-body").scrollTop = 0;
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
renderMe(); renderBell(); renderHome(); route(); readIdentity();
setInterval(renderTop, 60000);
