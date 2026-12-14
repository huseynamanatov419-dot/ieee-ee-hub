import { redis } from "./_store.js";
import { whoIs, OWNER } from "./_team.js";
// GET            -> notices the hub made by itself (Monday summary, Trello assignments), for the bell.
// GET ?events=1  -> { events: { id: {title,date,end,time,kind,proj,note,link} } }  the calendar's own events
// POST {code, action:"save"|"del", id, e} -> only the team lead (strict personal code) adds, changes or removes calendar events
const KINDS = ["session", "deadline", "registration", "meeting", "event", "memory", "note"];
const t = (x, n) => String(x || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const iso = x => /^\d{4}-\d\d-\d\d$/.test(String(x || "")) ? String(x) : "";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      if (whoIs(b.code) !== OWNER) return res.status(403).json({ error: "Only the team lead adds calendar events (open the hub with your personal link)." });
      const ev = (await redis.get("ee:cal")) || {};
      if (b.action === "del") { if (!/^[a-z0-9-]{1,40}$/.test(String(b.id))) return res.status(400).json({ error: "bad id" }); delete ev[b.id]; }
      else if (b.action === "save") {
        const e = b.e || {}, date = iso(e.date), title = t(e.title, 90);
        if (!date || !title) return res.status(400).json({ error: "A title and a date are needed." });
        const link = /^https?:\/\//i.test(e.link || "") ? t(e.link, 300) : "";
        const id = /^[a-z0-9-]{1,40}$/.test(String(b.id || "")) ? b.id : "e" + Date.now().toString(36);
        ev[id] = { title, date, end: iso(e.end), time: t(e.time, 30), kind: KINDS.includes(e.kind) ? e.kind : "event", proj: t(e.proj, 30) || "other", note: t(e.note, 600), link };
      } else return res.status(400).json({ error: "unknown action" });
      await redis.set("ee:cal", ev);
      return res.status(200).json({ events: ev });
    }
    if (req.query && req.query.events) return res.status(200).json({ events: (await redis.get("ee:cal")) || {} });
    const l = (await redis.lrange("ee:notices", 0, 49)) || []; res.status(200).json(l.map(x => typeof x === "string" ? JSON.parse(x) : x));
  } catch (e) { res.status(req.method === "POST" ? 500 : 200).json(req.method === "POST" ? { error: String(e.message || e).slice(0, 200) } : (req.query && req.query.events ? { events: {} } : [])); }
}
