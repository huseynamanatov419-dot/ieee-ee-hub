// Energy Electronics Hub — Hub Guide: the full tutorial, chapter by chapter (same layout as the AI & Mechatronics hub's guide).
// Classic script, loaded after app.js. Screens are published next to the page as g/<img>.jpg; bump GUIDE_SHOTS.ver after retaking them.
const GUIDE_SHOTS = { ver: "2", date: "14 Dec 2026" };
const WHO = { all: "Everyone with the link", member: "Team members: pick your name, or open your personal link", owner: "Team lead only (personal link)" };
/* who: all · member = someone who opened the hub with their personal link · owner = the team lead */
const GUIDE_CH = [
  { id: "start", title: "Getting around", go: "", blurb: "The home screen, the side rail, light and dark, and links you can send.",
    steps: [
      { img: "home-main", t: "The home screen", d: "The hub opens with a greeting, today's date and a card for every section: this Hub Guide first, then Team, Projects, Tasks, Mentors, PR & Media, HR & Recruitment, Attendance & Certificates, Drive and Calendar. The bell at the top shows news; a blue badge means something is new.", can: ["Read each section at a glance without opening it", "Open any section from its card"], who: "all" },
      { img: "home-rail", t: "The side rail", d: "The column of icons on the left is the main menu. Move the mouse over an icon and the section's name appears beside it. Every section has its own colour, and the open one stays lit. On a phone the rail sits at the bottom of the screen.", can: ["Jump between sections with one click", "Hover an icon to read its name"], who: "all" },
      { img: "home-dark", t: "Light and dark", d: "The sun icon at the bottom of the rail switches between the light and the dark theme. The hub remembers your choice in this browser.", can: ["Switch theme at any time", "Everyone keeps their own choice"], who: "all" },
      { img: "pr-home", t: "Open in …, on every page", d: "Under each section's title there is a row of big buttons with the real logo of the program that part of the work lives in: Google Drive, Trello, Canva, LinkedIn, Google Forms and so on. They are always there, never inside a menu, and open the right folder, board or tool in a new tab. The blue “Add file” button at the end of the row sends files straight to Drive.", can: ["Go from the hub to the exact folder or tool in one click", "Add a file to Drive from any section"], who: "all" },
      { t: "Every page has its own link", d: "The address changes as you move through the hub, so any page can be sent to someone and opens exactly there.", routes: [["#team", "The team"], ["#projects/autocad", "one project page"], ["#mentors", "the mentor network"], ["#tasks", "the Trello board"], ["#files/pr", "a Drive folder"]], who: "all" },
      { t: "One scroll for everything", d: "Every page scrolls with the browser's own scrollbar, like a normal website, instead of having a little scrollbar of its own. The name chip and the bell sit at the top of the page and scroll away with it, so they never cover what you are reading.", who: "all" },
      { t: "Closing things", d: "Every page and window closes in the same simple ways, so you never get stuck.", keys: [["✕", "the button at the top right"], ["Home", "the first icon in the rail"], ["Back", "the browser's back button"]], who: "all" },
    ] },
  { id: "team", title: "Team", go: "#team", blurb: "Who is in Energy Electronics and what each person works on.",
    steps: [
      { img: "team-roster", t: "The team", d: "The Team page shows the people of IEEE ASOIU Energy Electronics, the team lead first, each with a photo, a role and a colour for their level. A link to the team lead's LinkedIn sits in the Open in … row.", can: ["Open a person to see their profile", "Find who is responsible for what"], who: "all" },
      { t: "Picking your name and personal links", d: "Top right, the name chip asks who you are. Pick your name from the list and the hub signs what you do with it: that is enough for Trello cards, pinned links, mentors and Add file. Each teammate also has a personal link that ends in ?me= with a private code. The hub keeps only the code's fingerprint, never the code. The code is needed for the few things only the team lead may do, such as connecting Trello, adding calendar events and moving new mentors to the main list. Visitors who pick no name can look at everything but change nothing.", can: ["Pick your name once; this device remembers you", "The team lead opens the hub with the personal link for lead-only actions"], who: "member" },
    ] },
  { id: "projects", title: "Projects", go: "#projects", blurb: "Every idea, course and workshop with its stage, sessions and documents.",
    steps: [
      { img: "proj-home", t: "All projects", d: "Projects are grouped by stage: proposed, approved and completed. Each card shows the title, the number of sessions, the date and the topics. Click a card to open the project's own page.", can: ["See what is running and what is proposed", "Open a project"], who: "all" },
      { img: "proj-page", t: "A project page", d: "Every project has its own page with tabs: overview, the programme session by session, the mentors who fit it, the original proposal as a PDF, attendance and the project's Forms & media. The Open in … row links to the project's Drive folder, the original proposal and the attendance sheet.", can: ["Read the programme and the risks", "See which mentors suit the topic", "Open the original proposal"], who: "all" },
      { img: "proj-live", t: "Forms & media", d: "The Forms & media tab shows the project's Google Forms, slides, posters and posts right inside the hub. Paste a link with “+ Pin a link here”: Google Forms (you can fill them in here), Docs, Slides, Sheets, Drive files, Looker Studio, Canva, LinkedIn posts and Instagram posts all work. Whoever pinned a link can remove it again; the original file is never touched.", can: ["Pin a Form or a post to a project", "Open it larger in its own program"], who: "member" },
      { t: "Door check-in", d: "On event days, the project's attendance page has a check-in screen for the laptop at the door: a participant finds their name and taps it. When the session is closed, the attendance tracker takes the result by itself.", can: ["Check people in at the door", "Undo a wrong tap"], who: "member" },
    ] },
  { id: "tasks", title: "Tasks", go: "#tasks", blurb: "The team's Trello board, live, and fully manageable from the hub.",
    steps: [
      { img: "tasks-board", t: "The board", d: "Tasks shows the Energy & Electronics Team board from Trello: every list as a column, every card with its labels, people, due date and checklist progress. Whatever changes in Trello shows up here, and the other way round.", can: ["See what is open, in progress and done", "Search and filter by label"], who: "all" },
      { img: "tasks-card", t: "A card in its own window", d: "Click a card and it opens centred on the screen. Change the title and description, tick checklist items, add comments, set labels, people and the due date. “Open in Trello · This card” in the corner opens the same card in Trello.", can: ["Edit everything on a card", "Comment and tick checklists"], who: "member" },
      { img: "tasks-unlock", t: "Connecting Trello (team lead, once)", d: "Everyone who picked their name can edit the board. The one thing that needs the team lead is the first connection to Trello: a yellow bar asks the lead to paste the personal link or code once. After that the board is live for everybody and nobody else sets anything up.", can: ["Paste your personal link or code in the yellow bar", "Then the board stays connected for the whole team"], who: "owner" },
      { t: "Lists and moving cards", d: "Drag a card to reorder it or move it to another list, add a card at the bottom of any list, and rename, add or archive lists from the list menu. Each change is saved to Trello straight away.", can: ["Drag cards between lists", "Add, rename and archive lists"], who: "member" },
    ] },
  { id: "mentors", title: "Mentor Network", go: "#mentors", blurb: "Everyone the team knows who could speak or mentor, matched to the projects.",
    steps: [
      { img: "ment-map", t: "The map", d: "The teammates sit at the centre as a constellation, and each person's mentors orbit around them. The status colour of a dot shows where that person is: not contacted, contacted, accepted, declined. Lines no longer cross between teammates, so each network reads on its own.", can: ["See whose network is the biggest", "Spot who still needs to be contacted"], who: "all" },
      { img: "ment-round", t: "A project's mentor page", d: "Each project has a page that ranks the mentors by how well their field fits the project. Tabs: Shortlist, Line-up, Candidate pool and Sourcing. Change a mentor's status or pin them to the project's line-up; everyone sees the change.", can: ["Move a mentor through the pipeline", "Pin a mentor to a project"], who: "member" },
      { img: "ment-profile", t: "A mentor's profile", d: "Click a mentor's name and a panel slides in from the right: field, who knows them, which projects they fit, a status selector, notes and the history of changes. The blue “in” button beside every mentor goes straight to their LinkedIn.", can: ["Read everything we know about a person", "Set the status and leave a note"], who: "member" },
      { img: "ment-add", t: "Add mentor", d: "The blue “Add mentor” button opens one small window with only what matters: the full name, the LinkedIn link, who in the team found this person, and a note on what they can give. Nothing else is asked, so adding someone takes under a minute.", can: ["Add a person in under a minute", "Tick everyone who knows them"], who: "member" },
      { img: "ment-new", t: "New mentors: the waiting list", d: "Everyone added with “Add mentor” lands in a separate page, New mentors, reached from the bar at the top of the Mentor Network. They stay there, out of the main list, the map and all the counts, until the team lead decides. The lead sees two buttons on each card: Move to main list, and Remove. Everyone else can open the profile and the LinkedIn link.", can: ["See who was added, by whom, and what they can give", "Team lead: move someone to the main list or remove them"], who: "all" },
      { t: "LinkedIn in the middle of the screen", d: "LinkedIn does not allow its profile pages to be shown inside another website, so the hub opens the real LinkedIn page in a window in the exact centre of the screen and dims the hub behind it. Close that window and you are back exactly where you were. If the browser blocks the window the first time, allow pop-ups for the hub once.", can: ["Read the whole profile without leaving the hub behind", "Copy the link or open it in a tab instead"], who: "all" },
    ] },
  { id: "work", title: "PR, HR & Attendance", go: "#pr", blurb: "The three workspaces of the one team that does all the work.",
    steps: [
      { img: "pr-home", t: "PR & Media", d: "One team handles everything, so PR has its own workspace. A numbered flow explains the steps from photos and videos to posters and posts. A tile for every folder opens it in the hub or in Drive, and a block per project holds that project's pinned posts and posters.", can: ["Follow the PR steps in order", "Open a folder or pin a post"], who: "all" },
      { img: "hr-home", t: "HR & Recruitment", d: "Application forms go in, responses come out as Excel, the shortlist is made and interviews are scheduled. The page lays this out as four steps (Form, Responses, Shortlist, Interviews) with the matching folders under each, and a place to pin the live Google Form for each project.", can: ["Open the form, the responses or the interview schedule", "See the form live inside the hub"], who: "all" },
      { img: "ops-home", t: "Attendance & Certificates", d: "Check-in lists, certificates and feedback for every event: the flow goes Check-in, Certificates, Feedback. Each event has its own folder, with the certificate design from Canva and the feedback Form pinned next to it.", can: ["Find an event's lists, certificates and feedback", "Pin the feedback Form"], who: "all" },
    ] },
  { id: "drive", title: "Drive & Add file", go: "#files", blurb: "The team's Google Drive in four folders, and how to put files into it.",
    steps: [
      { img: "drive-root", t: "Four numbered folders", d: "The Drive is kept strictly in order: 01 Projects, 02 PR & Media, 03 HR & Recruitment, 04 Attendance & Certificates. The Drive page mirrors it exactly, with the number of items in each folder and a link to the real one.", can: ["Browse every folder", "Open any folder in Google Drive"], who: "all" },
      { img: "drive-folder", t: "Inside a folder", d: "Open a folder to see its subfolders and what it is for: per-event folders for photos, forms and certificates, and the proposal rounds under Projects. “Open in Google Drive” goes to the real folder.", can: ["Understand what belongs where", "Jump to the real folder"], who: "all" },
      { img: "up-modal", t: "Add file", d: "Every section has a blue “Add file” button. Press it and your computer's file window opens straight away; choose one or several files and each one uploads with a progress bar. Pick the folder first if you want another than the one suggested for that section. When it is done, the list below shows the latest files in that folder, each with its link. Up to 500 MB per file.", can: ["Add several files at once", "Pick another folder from the list"], who: "member" },
      { t: "Where the files live", d: "Files go into the hub's own storage (a Vercel Blob store, already switched on), grouped by folder, and every file keeps a link that anyone with it can open. They are not copied into Google Drive by themselves. To send them into Drive as well, the team lead would add Google keys once in Vercel → Settings → Environment Variables; keys are never typed into the hub.", modes: [["Storage", "Vercel Blob store, connected to this project"], ["Link", "public link per file, random ending"], ["Google Drive copy", "optional, needs GDRIVE_* keys in Vercel"]], can: ["Share a file by copying its link", "Ask the team lead if Drive copies are wanted"], who: "owner" },
    ] },
  { id: "calendar", title: "Calendar", go: "#calendar", blurb: "Meetings, deadlines and events by month, with a panel for every day.",
    steps: [
      { img: "cal-month", t: "The month view", d: "The calendar shows the team's meetings, deadlines and events as coloured labels on the days they happen: one colour per project, an hourglass on deadline days. A card at the top says what is coming next and how many days away it is. The arrows change the month, Today jumps back, and the coloured chips under the title hide or show one project at a time.", can: ["See what is coming up", "Hide a project with its chip"], who: "all" },
      { img: "cal-day", t: "A day in its own panel", d: "Tap any day and a panel opens beside the month with everything on it: the kind, the project, the time, the notes and a link if there is one. Tap the same day again or the ✕ to close it; the arrow keys move to the previous or next day.", can: ["Open a day to read what happened", "Step through days with the arrow keys"], who: "all" },
      { img: "cal-agenda", t: "Agenda", d: "Agenda lists the same events month by month as one toggle each. The current month and the future are open, older months are folded and marked as memories. Every row shows how far away it is.", can: ["Read the calendar as a list", "Open or fold a month"], who: "all" },
      { img: "cal-form", t: "Adding events (team lead)", d: "The team lead opens a day and presses “Add to this day”: a title, the kind, the project, the date (and an end date if it runs for days), the time, notes and a link. Saved events appear for everybody straight away, and the lead can change or delete them from the same panel. Everyone else tells the lead the date.", can: ["Add, change or delete events", "Link a form, a Drive folder or a Meet"], who: "owner" },
      { t: "The Google Calendar below", d: "Under the month the team's real Google Calendar is shown live, and the Open in … row goes to it. Pin the calendar's public link once with “+ Pin a link here” and it appears for everyone.", can: ["See the live Google Calendar inside the hub", "Open it in Google Calendar"], who: "all" },
    ] },
];
const GUIDE_ROLES = [
  ["Read every section", 1, 1, 1],
  ["Move mentors through the pipeline and pin them to a project", 1, 1, 0],
  ["Add a mentor (it waits in New mentors)", 1, 1, 0],
  ["Move a new mentor to the main list, or remove one", 1, 0, 0],
  ["Add, move, edit and archive Trello cards", 1, 1, 0],
  ["Pin a Form, Doc or post to a page (and remove your own)", 1, 1, 0],
  ["Add files (they go to the hub's storage)", 1, 1, 0],
  ["Check people in at the door", 1, 1, 0],
  ["Add, change or delete calendar events", 1, 0, 0],
  ["Connect Trello, remove links pinned by someone else, link the check-in sheet", 1, 0, 0],
];
const GUIDE_NEW = ["mentors", "drive", "calendar"];
const G_ALL = [...GUIDE_CH, { id: "roles", title: "Who can do what", blurb: "Every action in the hub and who is allowed to do it.", go: null, steps: [] }];
const gImg = id => "g/" + id + ".jpg?v=" + GUIDE_SHOTS.ver;
const gThumb = c => c.steps.find(x => x.img)?.img || "home-main";
let gSeen = [], gRoute = { ch: null, n: 0 };
try { gSeen = JSON.parse(localStorage.getItem("ee-guide-seen") || "[]"); } catch (e) {}
const gMarkSeen = id => { if (gSeen.includes(id)) return; gSeen.push(id); try { localStorage.setItem("ee-guide-seen", JSON.stringify(gSeen)); } catch (e) {} };
const gReadN = () => gSeen.filter(x => G_ALL.some(c => c.id === x)).length;

function renderGuideHome() {
  const el = $("guide-home"); if (!el) return;
  el.innerHTML = `<div class="gc-strip">${GUIDE_CH.slice(0, 6).map(c => `<img src="${gImg(gThumb(c))}" alt="${esc(c.title)}" loading="lazy">`).join("")}</div>
    <span class="note">${G_ALL.length} chapters · ${GUIDE_CH.reduce((a, c) => a + c.steps.length, 0)} steps${gSeen.length ? ` · ${gReadN()} read` : ""}</span>`;
}
function renderGuideIndex() {
  $("gv-eb").textContent = "Hub Guide"; $("gv-h").textContent = "How the hub works";
  const read = gReadN(), next = G_ALL.find(c => !gSeen.includes(c.id))?.id || "start";
  $("gv-body").innerHTML = `<div class="gd-hero"><div><h3>Everything in the hub, in the order you meet it</h3>
      <p>Each chapter is one part of the hub. Open it to go step by step through its screens: what you see, what you can do, and who is allowed to do it.</p>
      <p class="gd-ver">📸 Screens from version ${GUIDE_SHOTS.ver} · ${GUIDE_SHOTS.date}</p></div>
      <div style="display:grid;gap:10px;justify-items:end"><span class="gd-prog">${read} of ${G_ALL.length} read <i><b style="width:${read / G_ALL.length * 100}%"></b></i></span>
      <button class="btn" data-go="#guide/${next}">${read ? (read === G_ALL.length ? "Start again" : "Continue the tour ›") : "Start the tour ›"}</button></div></div>
    <div class="gd-grid">${G_ALL.map((c, i) => `<button class="gd-card" data-go="#guide/${c.id}" aria-label="Chapter ${i + 1}: ${esc(c.title)}">
      ${c.id === "roles" ? `<span class="gd-thumb roles"><span class="no">${i + 1}</span><span>✓ ✕</span></span>` : `<span class="gd-thumb"><img src="${gImg(gThumb(c))}" alt="" loading="lazy"><span class="no">${i + 1}</span>${gSeen.includes(c.id) ? `<span class="seen">✓ Read</span>` : ""}</span>`}
      <span class="gd-cb"><b>${esc(c.title)}${GUIDE_NEW.includes(c.id) ? ` <em class="gnew">New</em>` : ""}</b><p>${esc(c.blurb)}</p><small>${c.steps.length ? c.steps.length + " steps" : GUIDE_ROLES.length + " actions"}</small></span></button>`).join("")}</div>`;
}
function gStepVis(st) {
  if (st.img) return `<figure class="gd-shot" data-gzoom="${gImg(st.img)}" style="margin:0"><img src="${gImg(st.img)}" alt="Screenshot: ${esc(st.t)}"><span class="zoom">⤢ Enlarge</span></figure>`;
  if (st.routes) return `<div class="gd-vis">${st.routes.map(([r, l]) => `<div class="r"><code>${esc(r)}</code><span>${esc(l)}</span></div>`).join("")}</div>`;
  if (st.keys) return `<div class="gd-vis">${st.keys.map(([k, l]) => `<div class="r"><kbd>${esc(k)}</kbd><span>${esc(l)}</span></div>`).join("")}</div>`;
  return "";
}
function renderGuideChapter() {
  const ci = G_ALL.findIndex(c => c.id === gRoute.ch), c = G_ALL[ci];
  if (!c) { gRoute.ch = null; return renderGuideIndex(); }
  gMarkSeen(c.id);
  $("gv-eb").textContent = `Hub Guide · Chapter ${ci + 1} of ${G_ALL.length}`; $("gv-h").textContent = c.title;
  const nx = G_ALL[ci + 1];
  const nextCard = nx ? `<button class="gd-next" data-go="#guide/${nx.id}">${nx.id !== "roles" ? `<img src="${gImg(gThumb(nx))}" alt="">` : ""}<span><small>Next chapter · ${ci + 2}</small><b>${esc(nx.title)}</b><span class="note">${esc(nx.blurb)}</span></span></button>`
    : `<button class="gd-next" data-go="#guide"><span><small>Done</small><b>Back to all chapters</b><span class="note">You have seen the whole hub.</span></span></button>`;
  const top = `<div class="gd-top"><button class="btn ghost sm" data-go="#guide">‹ All chapters</button>${c.go !== null && c.go !== undefined ? `<button class="btn sm" data-go="${esc(c.go)}">${c.go === "" ? "Open the home screen" : "Open " + esc(c.title)} ›</button>` : ""}</div>
    <div class="gd-head"><span class="no">${ci + 1}</span><div><h3>${esc(c.title)}</h3><p>${esc(c.blurb)}</p></div></div>`;
  if (c.id === "roles") {
    $("gv-body").innerHTML = top + `<div class="gd-roles"><table><thead><tr><th>What</th><th class="c">Team lead</th><th class="c">Team members</th><th class="c">Visitors</th></tr></thead><tbody>
      ${GUIDE_ROLES.map(([w, a, b2, c2]) => `<tr><td>${esc(w)}</td>${[a, b2, c2].map(v => `<td class="c">${v ? "<b>✓</b>" : "<i>—</i>"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="note" style="margin:12px 26px 0">Team members are people who opened the hub once with their personal link and so have a code on this device. Visitors can read every section but cannot change anything.</p>${nextCard}`;
    return;
  }
  const n = Math.min(Math.max(gRoute.n, 0), c.steps.length - 1), st = c.steps[n];
  $("gv-body").innerHTML = top + `
    <div class="gd-strip" role="tablist" aria-label="Steps">${c.steps.map((x, i) => `<button role="tab" aria-selected="${i === n}" class="${i === n ? "on" : ""}" data-gst="${i}"><span class="t">${x.img ? `<img src="${gImg(x.img)}" alt="" loading="lazy">` : (x.routes ? "#" : x.keys ? "⌨" : "ℹ")}</span><span class="c"><i>${i + 1}</i>${esc(x.t)}</span></button>`).join("")}</div>
    <div class="gd-step">${gStepVis(st)}
      <div class="gd-txt"><span class="k">Step ${n + 1} of ${c.steps.length}</span><h4>${esc(st.t)}</h4><p>${esc(st.d)}</p>
        ${st.modes ? `<div class="gd-modes">${st.modes.map(([a, b2]) => `<div><b>${esc(a)}</b><span>${esc(b2)}</span></div>`).join("")}</div>` : ""}
        ${st.can?.length ? `<span class="k">What you can do</span><ul class="gd-can">${st.can.map(x => `<li><span>${esc(x)}</span></li>`).join("")}</ul>` : ""}
        <span class="gwho ${st.who}">${st.who === "all" ? "●" : st.who === "owner" ? "🔒" : "★"} ${WHO[st.who]}</span>
      </div></div>
    <div class="gd-nav"><button class="btn ghost sm" data-gst="${n - 1}" ${n === 0 ? "disabled" : ""}>‹ Previous</button><span class="cnt">← → keys to move</span><button class="btn sm" data-gst="${n + 1}" ${n === c.steps.length - 1 ? "disabled" : ""}>Next step ›</button></div>
    <details class="gd-all"><summary><span>Everything in this chapter · ${c.steps.length} steps</span><span>▾</span></summary><div class="gd-list">
      ${c.steps.map((x, i) => `<button data-gst="${i}"><span class="n">${i + 1}</span><span><b>${esc(x.t)}</b>${(x.can || []).map(y => `<small>→ ${esc(y)}</small>`).join("")}</span><span class="gwho ${x.who}">${WHO[x.who]}</span></button>`).join("")}</div></details>
    ${nextCard}`;
  $("gv-body").querySelector(".gd-strip .on")?.scrollIntoView({ block: "nearest", inline: "center" });
}
function renderGuide() {
  const m = location.hash.match(/^#guide(?:\/([\w-]+))?(?:\/(\d+))?$/); if (!m) return renderGuideIndex();
  gRoute = { ch: m[1] || null, n: m[2] ? +m[2] - 1 : 0 };
  gRoute.ch ? renderGuideChapter() : renderGuideIndex();
}
function gZoom() { let z = $("gz"); if (!z) { z = document.createElement("div"); z.className = "gz"; z.id = "gz"; z.hidden = true; z.setAttribute("role", "dialog"); z.setAttribute("aria-label", "Screenshot"); z.innerHTML = `<img id="gz-img" alt="">`; document.body.appendChild(z); z.onclick = () => { z.hidden = true; }; } return z; }
document.addEventListener("click", e => {
  const sp = e.target.closest("[data-gst]"); if (sp && $("guide-view") && $("guide-view").contains(sp)) { if (sp.disabled) return; const c = G_ALL.find(x => x.id === gRoute.ch); if (!c) return; const i = Math.min(Math.max(+sp.dataset.gst, 0), c.steps.length - 1); history.replaceState(null, "", "#guide/" + c.id + "/" + (i + 1)); gRoute.n = i; renderGuideChapter(); return; }
  const z = e.target.closest("[data-gzoom]"); if (z) { const box = gZoom(); $("gz-img").src = z.dataset.gzoom; box.hidden = false; }
});
document.addEventListener("keydown", e => {
  const gz = $("gz"); if (gz && !gz.hidden && e.key === "Escape") { gz.hidden = true; return; }
  if (!$("guide-view") || $("guide-view").hidden || !gRoute.ch || e.target.matches?.("input, textarea, select")) return;
  const c = G_ALL.find(x => x.id === gRoute.ch); if (!c?.steps.length) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const i = gRoute.n + (e.key === "ArrowRight" ? 1 : -1); if (i < 0 || i >= c.steps.length) return; e.preventDefault(); gRoute.n = i; history.replaceState(null, "", "#guide/" + c.id + "/" + (i + 1)); renderGuideChapter(); }
});
renderGuideHome();
if (location.hash.startsWith("#guide")) renderGuide();
