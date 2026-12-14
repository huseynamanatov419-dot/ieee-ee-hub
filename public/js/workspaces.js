// Energy Electronics Hub — team workspaces: PR & Media, HR & Recruitment, Attendance & Certificates
// Classic script, loaded after app.js. In IMechE a separate team ran each of these; here our one team does all of it,
// so each job gets a page that mirrors its Drive folder: the workflow step by step, every subfolder, and one
// collapsible block per project showing that project's own folders. Every tile opens the folder live in the hub
// (#files/<key>) and has a direct link to Google Drive.

const WS = {
  pr: { view: "pr-view", body: "prv-body", root: "pr", color: "#f43f5e",
    lead: "We photograph, film, design and post everything ourselves. Each event gets its own folder under Photos; designs use the brand kit.",
    flow: [["Shoot", "pr-photos", "Photos and clips at every session, straight into the event's folder."], ["Edit", "pr-videos", "Pick the best shots, cut reels."], ["Design", "pr-posters", "Posters, banners and certificate designs from the brand kit."],
      ["Post", "pr-social", "Images and captions ready for Instagram and LinkedIn."], ["Announce", "pr-press", "Announcement texts and anything published about us."]],
    per: ["pr-photos"], perHint: "a folder with the event's name inside Photos" },
  hr: { view: "hr-view", body: "hrv-body", root: "hr", color: "#14b8a6",
    lead: "From the application form to the final list: forms are made per event, responses go to Excel, the shortlist and interview schedule decide who is selected.",
    flow: [["Form", "hr-forms", "One Google Form per event."], ["Responses", "hr-responses", "Exported to Excel, one file per event."], ["Shortlist", "hr-shortlists", "Selected / not selected, with the reason."],
      ["Interviews", "hr-schedules", "Slots, interviewers and rooms; who is finally selected."]],
    per: ["hr-forms"], perHint: "a folder with the event's name inside Application Forms" },
  ops: { view: "ops-view", body: "opv-body", root: "att", color: "#64748b",
    lead: "Who came, who gets a certificate and what they thought: the door check-in fills the attendance tracker, certificates go out per event, feedback closes the loop.",
    flow: [["Check-in", "attendance", "The door check-in fills each project's tracker (Bootcamp format)."], ["Certificates", "att-certs", "One folder per event, for everyone who met the attendance rule."], ["Feedback", "att-feedback", "After-event surveys and their results."]],
    per: ["att-certs"], perHint: "a folder with the event's name inside Certificates" },
};
const wsUi = { open: {} };
const wsAnc = (f, rootId) => { let x = f; while (x) { if (x.id === rootId) return true; x = DFOLDERS.find(p => p.id === x.parent); } return false; };
function wsTile(f, i) {
  const n = dDeep(f.id);
  return `<div class="ws-tile" style="--i:${i || 0}"><button class="ws-tb" data-go="#files/${f.key}"><span class="ws-ic">📁</span><span><b>${esc(f.title)}</b><small>${esc(f.blurb)}</small></span><span class="ws-n">${n ? `${n} item${n === 1 ? "" : "s"}` : "empty"}</span></button>
    <a class="ws-dr" href="${dFolderUrl(f.id)}" target="_blank" rel="noopener" title="Open in Google Drive">Drive ↗</a></div>`;
}
function wsPerProject(w, sec) {
  const P = PROJECTS.filter(p => !p.sample).sort((a, b) => STAGES.findIndex(s => s[0] === b.status) - STAGES.findIndex(s => s[0] === a.status));
  return `<div class="pv-sec"><h4><span>By project</span><span class="legend2">each event keeps the same folder name in every section</span></h4>
    ${P.map(p => { const mine = DFOLDERS.filter(f => f.proj === p.id && w.per.some(k => f.parent === dFolder(k)?.id)), key = w.view + p.id, open = wsUi.open[key] ?? mine.length > 0;
      return `<details class="ws-proj" ${open ? "open" : ""} data-wsp="${key}"><summary><span class="st ${p.status}">${stageName(p.status)}</span><b>${esc(p.title)}</b><span class="tag">${mine.length ? mine.length + " folder" + (mine.length > 1 ? "s" : "") : "no folder yet"}</span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="ws-pb">${mine.length ? `<div class="ws-grid">${mine.map(wsTile).join("")}</div>` : `<p class="note">No Drive folder yet. When this project gets a date, create ${w.perHint} and it appears here.</p>`}
        ${typeof embBlock === "function" ? embBlock(sec, p.id, { openN: 0, quiet: true }) : ""}
        <p class="note"><a class="lnk" data-go="#projects/${p.id}">Project page ›</a></p></div></details>`; }).join("")}</div>`;
}
function renderWS(sec) {
  const w = WS[sec], el = $(w.body); if (!el) return;
  let html = `<div class="pv-sec"><p class="ws-lead">${esc(w.lead)}</p></div>`;
  if (w.flow) {
    const root = dFolder(w.root);
    html += `<div class="pv-sec"><h4><span>How the work flows</span><span class="legend2">tap a step to open its folder</span></h4>
      <div class="ws-flow" style="--n:${w.flow.length}">${w.flow.map(([t, k, d], i) => { const f = dFolder(k), n = f ? dDeep(f.id) : 0; return `<button class="ws-step ${n ? "has" : ""}" data-go="#files/${k}" style="--i:${i}"><span class="ws-sn">${i + 1}</span><b>${t}</b><small>${esc(d)}</small><span class="ws-n">${n ? n + " item" + (n === 1 ? "" : "s") : "empty"}</span></button>`; }).join("")}</div></div>
      <div class="pv-sec"><h4><span>All folders</span><a class="lnk" href="${dFolderUrl(root.id)}" target="_blank" rel="noopener">${esc(root.title)} in Drive ↗</a></h4><div class="ws-grid">${dKids(root.id).map(wsTile).join("")}</div></div>`;
  } else {
    html += w.groups.map(k => { const g = dFolder(k); return `<div class="pv-sec"><h4><span>${esc(g.title)}</span><span class="legend2">${esc(g.blurb)} · <a class="lnk" href="${dFolderUrl(g.id)}" target="_blank" rel="noopener">Drive ↗</a></span></h4>
      ${k === "att" ? `<p class="note" style="margin:-4px 0 10px">The door check-in and each project's attendance tracker live on the project pages: <a class="lnk" data-go="#projects">Projects ›</a></p>` : ""}
      <div class="ws-grid">${dKids(g.id).map(wsTile).join("") || wsTile(g)}</div></div>`; }).join("");
  }
  html += `<div class="pv-sec"><h4><span>Live inside the hub</span><span class="legend2">forms you fill in here, posts, reels, posters and reports</span></h4>${typeof embBlock === "function" ? embBlock(sec, "", { openN: 1 }) : ""}</div>`;
  if (sec === "ops") html += `<div class="pv-sec"><p class="note">The door check-in screen and each project's live tracker are on the project pages: <a class="lnk" data-go="#projects/sample/attendance">see the sample tracker ›</a></p></div>`;
  html += wsPerProject(w, sec);
  html += `<div class="pv-sec"><p class="note">How the whole Drive is organised: <a class="lnk" href="https://docs.google.com/document/d/${DRIVE_GUIDE}/edit" target="_blank" rel="noopener">00 · Start here ↗</a> · or browse it in the hub: <a class="lnk" data-go="#files">Team Drive ›</a></p></div>`;
  el.innerHTML = html;
}
document.addEventListener("toggle", e => { const d = e.target; if (d.matches?.("details[data-wsp]")) wsUi.open[d.dataset.wsp] = d.open; }, true);
if (WS[location.hash.slice(1).split("/")[0]]) renderWS(location.hash.slice(1).split("/")[0]);
