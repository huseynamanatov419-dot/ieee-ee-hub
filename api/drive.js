// "Add file": the hub uploads straight into the team's Google Drive folders, and lists what is inside them.
// The browser sends the file itself to Google (a resumable upload session this function opens), so size is no problem here.
// POST /api/drive {code, action:"status"}                         -> {ready}
//      /api/drive {code, action:"start", folder, name, mime, size} -> {url}   (the browser then PUTs the file to this url)
//      /api/drive {code, action:"list", folder}                    -> {files:[{id,name,link,at,size,mime}]}
// Needs ONE of these in Vercel -> Settings -> Environment Variables (the person who owns the Drive adds them, never the hub):
//   GDRIVE_CLIENT_ID + GDRIVE_CLIENT_SECRET + GDRIVE_REFRESH_TOKEN   (uploads count against the owner's own Drive space)
//   GDRIVE_SA                                                          (a service account's JSON key; the root folder must be shared with it)
import crypto from "node:crypto";
import { whoIs } from "./_team.js";

const ROOT = "1xzEFNgYSfjlQms1mWdDRPMYcOthiBg1m";
const BAD = /\.(exe|bat|cmd|com|msi|scr|ps1|vbs|jar|apk|dmg|pif|lnk|dll|sh)$/i;
const MAX = 500 * 1024 * 1024;
let tok = null;
const inTree = new Map();

async function token() {
  if (tok && tok.exp > Date.now() + 30e3) return tok.v;
  const e = process.env;
  let j;
  if (e.GDRIVE_CLIENT_ID && e.GDRIVE_CLIENT_SECRET && e.GDRIVE_REFRESH_TOKEN) {
    const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: e.GDRIVE_CLIENT_ID, client_secret: e.GDRIVE_CLIENT_SECRET, refresh_token: e.GDRIVE_REFRESH_TOKEN, grant_type: "refresh_token" }) });
    j = await r.json();
  } else if (e.GDRIVE_SA) {
    const sa = JSON.parse(e.GDRIVE_SA), b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url"), now = Math.floor(Date.now() / 1000);
    const head = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/drive", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
    const sig = crypto.createSign("RSA-SHA256").update(head).sign(sa.private_key, "base64url");
    const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + sig }) });
    j = await r.json();
  } else { const x = new Error("not-configured"); x.nc = true; throw x; }
  if (!j.access_token) throw new Error("Google refused the sign-in: " + (j.error_description || j.error || "unknown"));
  tok = { v: j.access_token, exp: Date.now() + (j.expires_in || 3000) * 1000 };
  return tok.v;
}
const G = async (path, t, init = {}) => { const r = await fetch("https://www.googleapis.com/drive/v3/" + path, { ...init, headers: { Authorization: "Bearer " + t, ...(init.headers || {}) } }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || "Drive " + r.status); return j; };

// a folder is allowed only when it sits somewhere under the team's root folder
async function allowed(id, t) {
  if (!/^[\w-]{10,80}$/.test(id)) return false;
  if (inTree.has(id)) return inTree.get(id);
  let cur = id, ok = false;
  for (let i = 0; i < 7 && cur; i++) {
    if (cur === ROOT) { ok = true; break; }
    const f = await G(`files/${cur}?fields=parents,mimeType&supportsAllDrives=true`, t);
    if (f.mimeType !== "application/vnd.google-apps.folder") break;
    cur = (f.parents || [])[0];
  }
  inTree.set(id, ok); return ok;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  try {
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const who = whoIs(b.code);
    if (!who) return res.status(403).json({ error: "Unlock editing with your personal code first (Tasks page or the bell)." });
    let t;
    try { t = await token(); } catch (e) { if (e.nc) return res.status(200).json({ ready: false }); throw e; }
    if (b.action === "status") return res.status(200).json({ ready: true });
    const folder = String(b.folder || ROOT);
    if (!(await allowed(folder, t))) return res.status(400).json({ error: "That folder is not part of the team Drive." });
    if (b.action === "list") {
      const q = encodeURIComponent(`'${folder}' in parents and trashed=false`);
      const j = await G(`files?q=${q}&orderBy=modifiedTime desc&pageSize=15&fields=files(id,name,mimeType,webViewLink,modifiedTime,size)&supportsAllDrives=true&includeItemsFromAllDrives=true`, t);
      return res.status(200).json({ ready: true, files: (j.files || []).map(f => ({ id: f.id, name: f.name, mime: f.mimeType, link: f.webViewLink, at: f.modifiedTime, size: +f.size || 0 })) });
    }
    if (b.action === "start") {
      const name = String(b.name || "").replace(/[\\/\u0000-\u001f]/g, "-").trim().slice(0, 180), size = +b.size || 0;
      if (!name || BAD.test(name)) return res.status(400).json({ error: "This kind of file can't be added." });
      if (size > MAX) return res.status(400).json({ error: "Files up to 500 MB can be added here." });
      const r = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,webViewLink", { method: "POST",
        headers: { Authorization: "Bearer " + t, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": String(b.mime || "application/octet-stream").slice(0, 120), ...(size ? { "X-Upload-Content-Length": String(size) } : {}), ...(req.headers.origin ? { Origin: req.headers.origin } : {}) },
        body: JSON.stringify({ name, parents: [folder], description: "Added from the Energy Electronics hub by " + who }) });
      const url = r.headers.get("location");
      if (!r.ok || !url) { const j = await r.json().catch(() => ({})); throw new Error(j.error?.message || "Drive " + r.status); }
      return res.status(200).json({ url });
    }
    return res.status(400).json({ error: "bad request" });
  } catch (e) { return res.status(500).json({ error: String(e.message || e) }); }
}
