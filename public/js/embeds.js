// Energy Electronics Hub — live embeds
// Classic script, loaded after app.js. Paste a link and it lives inside the hub: Google Forms (fill them in here),
// Docs, Slides, Sheets, Drive files, Looker Studio reports, Google Calendar, YouTube, Canva designs, LinkedIn and
// Instagram posts. Each embed is pinned to a section (PR, HR, attendance, calendar, a project page) and, if wanted,
// to one project, so per-project blocks show only their own. Shared for everyone through /api/embeds.

const EMB = { list: [], loaded: false, adding: null, err: "" };
/* turn an ordinary share link into the address that is allowed inside a frame */
function embKind(u) {
  let m;
  if (/docs\.google\.com\/forms|forms\.gle/.test(u)) return { k: "form", src: /forms\.gle/.test(u) ? u : u.replace(/\/(viewform|edit|formResponse)(\?.*)?$/, "/viewform") + (u.includes("embedded=true") ? "" : (/\?/.test(u.replace(/\/(viewform|edit)(\?.*)?$/, "/viewform")) ? "&" : "?") + "embedded=true"), h: 900, ic: "📝", n: "Google Form" };
  if ((m = u.match(/docs\.google\.com\/document\/d\/([\w-]+)/))) return { k: "doc", src: `https://docs.google.com/document/d/${m[1]}/preview`, h: 760, ic: "📄", n: "Google Doc" };
  if ((m = u.match(/docs\.google\.com\/presentation\/d\/([\w-]+)/))) return { k: "slides", src: `https://docs.google.com/presentation/d/${m[1]}/embed?start=false&loop=false`, ar: 16 / 9.4, ic: "🖼️", n: "Google Slides" };
  if ((m = u.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/))) return { k: "sheet", src: `https://docs.google.com/spreadsheets/d/${m[1]}/edit?rm=minimal`, h: 640, ic: "📊", n: "Google Sheet" };
  if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return { k: "file", src: `https://drive.google.com/file/d/${m[1]}/preview`, h: 760, ic: "📎", n: "Drive file" };
  if ((m = u.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)/))) return { k: "folder", src: `https://drive.google.com/embeddedfolderview?id=${m[1]}#grid`, h: 520, ic: "📁", n: "Drive folder" };
  if ((m = u.match(/(?:lookerstudio|datastudio)\.google\.com\/(?:u\/\d+\/)?(?:embed\/)?reporting\/([\w-]+)(?:\/page\/([\w-]+))?/))) return { k: "looker", src: `https://lookerstudio.google.com/embed/reporting/${m[1]}${m[2] ? "/page/" + m[2] : ""}`, ar: 4 / 3, ic: "📈", n: "Looker Studio" };
  if (/calendar\.google\.com/.test(u)) { const src = /\/embed\?/.test(u) ? u : (m = u.match(/[?&]cid=([^&]+)/) || u.match(/[?&]src=([^&]+)/)) ? `https://calendar.google.com/calendar/embed?src=${m[1]}&ctz=Asia%2FBaku` : u; return { k: "calendar", src, h: 620, ic: "🗓️", n: "Google Calendar" }; }
  if ((m = u.match(/youtube\.com\/watch\?v=([\w-]{11})/) || u.match(/youtu\.be\/([\w-]{11})/) || u.match(/youtube\.com\/(?:shorts|live|embed)\/([\w-]{11})/))) return { k: "youtube", src: `https://www.youtube-nocookie.com/embed/${m[1]}`, ar: 16 / 9, ic: "▶️", n: "YouTube" };
  if ((m = u.match(/canva\.com\/design\/([\w-]+)\/([\w-]+)/))) return { k: "canva", src: `https://www.canva.com/design/${m[1]}/${m[2]}/view?embed`, ar: 16 / 9, ic: "🎨", n: "Canva" };
  if ((m = u.match(/urn:li:(activity|share|ugcPost):(\d+)/) || u.match(/(activity|share|ugcPost)[-:](\d{15,})/))) return { k: "linkedin", src: `https://www.linkedin.com/embed/feed/update/urn:li:${m[1]}:${m[2]}`, h: 640, w: 540, ic: "in", n: "LinkedIn post" };
  if ((m = u.match(/instagram\.com\/(p|reel)\/([\w-]+)/))) return { k: "instagram", src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, h: 720, w: 480, ic: "📷", n: "Instagram post" };
  if (/google\.com\/maps|maps\.app\.goo\.gl/.test(u)) { const q = decodeURIComponent((u.match(/\/place\/([^/@]+)/) || u.match(/[?&]q=([^&]+)/) || [])[1] || "ASOIU Baku").replace(/\+/g, " "); return { k: "map", src: `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`, h: 420, ic: "📍", n: "Map" }; }
  return null;
}
const EMB_APP = { form: "forms", doc: "docs", slides: "slides", sheet: "sheets", file: "drive", folder: "drive", looker: "looker", calendar: "calendar", youtube: "youtube", canva: "canva", linkedin: "linkedin", instagram: "instagram", map: "maps" };
const EMB_HINT = {
  pr: "LinkedIn or Instagram posts we published, YouTube reels, Canva posters",
  hr: "the application Google Form, the responses Sheet, the interview schedule",
  ops: "the feedback Form, certificate designs, a Looker Studio report",
  calendar: "the team's Google Calendar (Settings → Integrate calendar → public URL)",
  projects: "this project's Form, slides, poster, report or post",
};
async function embLoad() { const first = !EMB.loaded; try { const r = await fetch("/api/embeds", { cache: "no-store" }); if (r.ok) EMB.list = await r.json(); } catch (e) {} EMB.loaded = true;
  /* the first time, redraw the open page so pages drawn before this file loaded get their blocks */
  if (first && location.hash && typeof route === "function") route(); else embRefresh(); }
async function embDo(payload) {
  if (!myCode()) { EMB.err = "Unlock editing with your personal code first (Tasks page or the bell)."; embRefresh(); return false; }
  try { const r = await fetch("/api/embeds", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, code: myCode() }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || "HTTP " + r.status); EMB.list = j; EMB.err = ""; embRefresh(); return true; }
  catch (e) { EMB.err = String(e.message || e); embRefresh(); return false; }
}
function embCard(x, open) {
  const k = embKind(x.url); if (!k) return "";
  const box = k.ar ? `style="aspect-ratio:${k.ar}"` : `style="height:${k.h}px${k.w ? `;max-width:${k.w}px` : ""}"`;
  const mine = ME && (x.by === ME || ME === OWNER_NAME);
  return `<details class="emb emb-${k.k}" ${open ? "open" : ""}><summary><span class="emb-ic ${k.k === "linkedin" ? "li" : ""}">${k.ic}</span><span class="emb-t"><b>${esc(x.title || k.n)}</b><small>${k.n}${x.proj ? " · " + esc(PROJECTS.find(p => p.id === x.proj)?.title || x.proj) : ""} · added by ${esc(x.by.split(" ")[0])}</small></span>
    ${typeof appBtn === "function" ? appBtn(EMB_APP[k.k] || "drive", x.url, "", "sm").replace("<a ", `<a onclick="event.stopPropagation()" `) : `<a class="ws-dr" href="${esc(x.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Open ↗</a>`}${mine ? `<button class="ib" data-embdel="${x.id}" title="Remove from the hub" aria-label="Remove">✕</button>` : ""}<svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
    <div class="emb-box" ${box}><iframe src="${esc(k.src)}" title="${esc(x.title || k.n)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></details>`;
}
/* one block per place: the embeds pinned here, and the add form */
function embBlock(sec, proj = "", opts = {}) {
  const l = EMB.list.filter(x => x.sec === sec && (proj ? x.proj === proj : opts.all || !x.proj)), key = sec + ":" + proj;
  return `<div class="emb-wrap" data-embblock="${key}" data-opts='${esc(JSON.stringify(opts))}'>
    ${l.length ? l.map((x, i) => embCard(x, i < (opts.openN ?? 1))).join("") : opts.quiet ? "" : `<p class="note">${EMB.loaded ? `Nothing pinned here yet: ${EMB_HINT[sec]}.` : "Loading…"}</p>`}
    ${EMB.adding === key ? `<form class="emb-add" data-embadd="${key}"><input name="url" placeholder="Paste a link: ${esc(EMB_HINT[sec])}" required autocomplete="off"><input name="title" placeholder="Title (optional)" autocomplete="off">
        ${!proj && sec !== "calendar" ? `<select name="proj"><option value="">Whole section</option>${PROJECTS.filter(p => !p.sample).map(p => `<option value="${p.id}">${esc(p.title)}</option>`).join("")}</select>` : ""}
        <div class="row"><button class="btn sm" type="submit">Show it here</button><button class="btn ghost sm" type="button" data-embcancel>Cancel</button></div>
        ${EMB.err ? `<p class="note" style="color:#c2410c">${esc(EMB.err)}</p>` : ""}</form>`
      : `<button class="tk-new emb-plus" data-embopen="${key}">+ Pin a link here</button>`}</div>`;
}
function embRefresh() { document.querySelectorAll("[data-embblock]").forEach(el => { const [sec, proj] = el.dataset.embblock.split(":"); const o = el.dataset.opts ? JSON.parse(el.dataset.opts) : {}; el.outerHTML = embBlock(sec, proj, o); }); }
document.addEventListener("click", e => {
  const o = e.target.closest("[data-embopen]"); if (o) { EMB.adding = o.dataset.embopen; EMB.err = ""; embRefresh(); document.querySelector(`[data-embadd="${o.dataset.embopen}"] input`)?.focus(); return; }
  if (e.target.closest("[data-embcancel]")) { EMB.adding = null; embRefresh(); return; }
  const d = e.target.closest("[data-embdel]"); if (d) { e.preventDefault(); if (confirm("Remove this from the hub? The original file stays where it is.")) embDo({ action: "del", id: d.dataset.embdel }); }
});
document.addEventListener("submit", async e => {
  const f = e.target.closest("[data-embadd]"); if (!f) return; e.preventDefault();
  const [sec, proj] = f.dataset.embadd.split(":"), d = Object.fromEntries(new FormData(f));
  if (!embKind(d.url.trim())) { EMB.err = "This link can't be shown inside the hub. Google Forms, Docs, Slides, Sheets, Drive files, Looker Studio, Calendar, YouTube, Canva, LinkedIn and Instagram posts can."; embRefresh(); return; }
  if (await embDo({ action: "add", url: d.url.trim(), title: d.title.trim(), sec, proj: proj || d.proj || "" })) EMB.adding = null, embRefresh();
});
embLoad();
