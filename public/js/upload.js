// Add file: every section can add files to the hub's own storage (the right folder is pre-selected); optional Google Drive copy later.
// Needs a personal code like every other write. The file goes browser -> Google directly (api/drive.js only opens the upload).
const UP = { mode: "", open: false, folder: "", sec: "", ready: null, q: [], list: null, err: "", busy: false };
const UP_DEFAULT = { "team-view": "", "proj-view": "projects", "ci-view": "attendance", "task-view": "", "mentor-view": "", "pr-view": "pr", "hr-view": "hr", "ops-view": "att", "drive-view": "", "cal-view": "att", "guide-view": "" };
const UP_IC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5m0 0-4 4m4-4 4 4M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>`;
const upBtn = id => `<button class="app-btn up-btn" data-upopen="${id}" type="button"><span class="app-ic up-ic">${UP_IC}</span><span><b>Add file</b><small>Saved in the hub, with a link</small></span><i aria-hidden="true">+</i></button>`;
function upDefault(id) {
  if (id === "drive-view") { const k = location.hash.slice(1).split("/").slice(1).join("/"); return typeof dFolder === "function" && dFolder(k) ? k : ""; }
  if (id === "proj-view") { const [, pid] = location.hash.slice(1).split("/"), p = typeof PROJECTS !== "undefined" && PROJECTS.find(x => x.id === pid); return p ? (p.status === "approved" ? "approved" : "proposed") : "projects"; }
  return UP_DEFAULT[id] || "";
}
const upDepth = f => { let d = 0, p = f; while (p && p.parent) { d++; p = DFOLDERS.find(x => x.id === p.parent); } return d; };
const upSize = n => n > 1e9 ? (n / 1e9).toFixed(1) + " GB" : n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1e3)) + " KB";
const upErrText = e => String(e && e.message || e || "");
async function upApi(body) {
  const r = await fetch("/api/drive", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, ...authBody() }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "HTTP " + r.status); return j;
}
function upRoot() { let m = document.getElementById("up-root"); if (!m) { m = document.createElement("div"); m.id = "up-root"; document.body.appendChild(m); } return m; }
function upRender() {
  const root = upRoot();
  if (!UP.open) { root.innerHTML = ""; return; }
  const f = dFolder(UP.folder) || DFOLDERS[0];
  const opts = DFOLDERS.map(x => `<option value="${esc(x.key)}" ${x.key === UP.folder ? "selected" : ""}>${"  ".repeat(upDepth(x))}${esc(x.title)}</option>`).join("");
  let body;
  if (!canEdit()) body = `<div class="up-note warn"><b>Pick your name first.</b> Choose who you are in the top right corner, then come back here.</div>`;
  else if (UP.ready === false) body = `<div class="up-note warn"><b>Add file is not switched on yet.</b> The team lead creates a free Blob store in Vercel once (Storage → Create → Blob → connect to this project) and redeploys; or adds the Google keys (Guide → Drive & Add file). Until then, open the folder in Drive and drop the files there.</div>${appBtn("drive", dFolderUrl(f.id), f.title)}`;
  else if (UP.ready === null) body = `<div class="up-note">Checking the connection…</div>`;
  else body = `<label class="up-drop" id="up-drop"><input type="file" id="up-file" multiple hidden><span class="up-big">${UP_IC}</span><b>Drop files here or tap to choose</b><small>Up to 500 MB each · ${UP.mode === "blob" ? "saved in the hub" : "added to"} <i>${esc(f.title)}</i></small></label>
    ${UP.q.length ? `<div class="up-q">${UP.q.map(x => `<div class="up-row ${x.st}"><span class="n"><b>${esc(x.name)}</b><small>${upSize(x.size)}${x.st === "err" ? " · " + esc(x.msg) : ""}</small></span>${x.st === "done" ? `<a class="up-ok" href="${esc(x.link)}" target="_blank" rel="noopener">Open in Drive ↗</a>` : x.st === "err" ? `<span class="up-bad">✕</span>` : `<span class="up-bar"><i style="width:${x.pct}%"></i></span>`}</div>`).join("")}</div>` : ""}
    <details class="up-list" ${UP.list && UP.list.length ? "open" : ""}><summary>Latest in this folder${UP.list ? ` · ${UP.list.length}` : ""}</summary>${UP.list == null ? `<p class="note">Loading…</p>` : UP.list.length ? UP.list.map(x => `<a href="${esc(x.link)}" target="_blank" rel="noopener"><span>${esc(x.name)}</span><small>${new Date(x.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></a>`).join("") : `<p class="note">Nothing here yet.</p>`}</details>`;
  root.innerHTML = `<div class="up-back" data-upclose></div><div class="up-box" role="dialog" aria-modal="true" aria-label="Add files to Drive">
    <div class="up-h"><div><div class="eyebrow">Team files</div><h3>Add files</h3></div><button class="x" data-upclose aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <label class="up-sel"><span>Folder</span><select id="up-folder">${opts}</select></label>${UP.err ? `<div class="up-note warn">${esc(UP.err)}</div>` : ""}${body}</div>`;
}
async function upLoadList() {
  if (!canEdit() || UP.ready !== true) return; UP.list = null; upRender();
  try { UP.list = (await upApi({ action: "list", folder: dFolder(UP.folder)?.id || DRIVE_FOLDER, key: UP.folder })).files || []; } catch (e) { UP.list = []; UP.err = upErrText(e); }
  upRender();
}
async function upOpen(sec) {
  UP.open = true; UP.sec = sec; UP.folder = upDefault(sec); UP.q = UP.q.filter(x => x.st === "run"); UP.err = ""; UP.list = null; upRender();
  if (!canEdit()) return;
  if (UP.ready === null || UP.ready === false) { try { { const st = await upApi({ action: "status" }); UP.ready = !!st.ready; UP.mode = st.mode || ""; } } catch (e) { UP.ready = null; UP.err = upErrText(e); } upRender(); }
  if (UP.ready === true) document.getElementById("up-file")?.click();
  upLoadList();
}
function upBar(it) { const rows = [...document.querySelectorAll(".up-row.run")], i = UP.q.filter(q => q.st === "run").indexOf(it); const bar = rows[i]?.querySelector(".up-bar i"); if (bar) bar.style.width = it.pct + "%"; }
function upSend(file) {
  const it = { name: file.name, size: file.size, pct: 0, st: "run", link: "", msg: "" }; UP.q.unshift(it); upRender();
  const fid = dFolder(UP.folder)?.id || DRIVE_FOLDER;
  if (UP.mode === "blob") {
    if (!window.blobUpload) { it.st = "err"; it.msg = "Upload tool did not load, reload the page"; upRender(); return Promise.resolve(); }
    return window.blobUpload(`hub/${UP.folder || "root"}/${file.name.replace(/[\\/]/g, "-")}`, file, { access: "public", handleUploadUrl: "/api/drive", clientPayload: JSON.stringify({ code: myCode(), who: ME || "" }), multipart: file.size > 40e6, onUploadProgress: p => { it.pct = Math.round(p.percentage || 0); upBar(it); } })
      .then(r => { it.st = "done"; it.link = r.url; }).catch(e => { it.st = "err"; it.msg = upErrText(e); }).then(() => upRender());
  }
  return upApi({ action: "start", folder: fid, name: file.name, mime: file.type || "application/octet-stream", size: file.size }).then(({ url }) => new Promise(ok => {
    const x = new XMLHttpRequest(); x.open("PUT", url);
    x.upload.onprogress = e => { if (e.lengthComputable) { it.pct = Math.round(e.loaded / e.total * 100); upBar(it); } };
    x.onload = () => { try { const j = JSON.parse(x.responseText); it.st = "done"; it.link = j.webViewLink || (j.id ? `https://drive.google.com/file/d/${j.id}/view` : dFolderUrl(fid)); } catch (e) { it.st = x.status < 300 ? "done" : "err"; it.link = dFolderUrl(fid); it.msg = "Upload failed"; } ok(); };
    x.onerror = () => { it.st = "err"; it.msg = "Connection lost"; ok(); };
    x.send(file);
  })).catch(e => { it.st = "err"; it.msg = upErrText(e); }).then(() => upRender());
}
async function upFiles(files) {
  if (!files.length || UP.busy) return; UP.busy = true;
  await Promise.all([...files].map(upSend)); UP.busy = false; upLoadList();
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-upopen]"); if (o) { e.preventDefault(); upOpen(o.dataset.upopen); return; }
  if (e.target.closest("[data-upclose]")) { UP.open = false; upRender(); }
});
document.addEventListener("change", e => {
  if (e.target.id === "up-folder") { UP.folder = e.target.value; UP.err = ""; upLoadList(); }
  else if (e.target.id === "up-file") { upFiles(e.target.files); e.target.value = ""; }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && UP.open) { UP.open = false; upRender(); } });
document.addEventListener("dragover", e => { if (UP.open && e.target.closest?.("#up-drop")) { e.preventDefault(); e.target.closest("#up-drop").classList.add("hot"); } });
document.addEventListener("dragleave", e => e.target.closest?.("#up-drop")?.classList.remove("hot"));
document.addEventListener("drop", e => { const d = e.target.closest?.("#up-drop"); if (!d) return; e.preventDefault(); d.classList.remove("hot"); upFiles(e.dataTransfer.files); });
