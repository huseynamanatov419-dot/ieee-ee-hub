// Live embeds: Google Forms, Docs, Slides, Sheets, Looker Studio, Calendar, YouTube, Canva, LinkedIn and Instagram posts,
// pinned to a hub section (pr, hr, ops, calendar, projects) and optionally to one project.
// GET  /api/embeds                                    -> [ {id, url, title, sec, proj, by, at} ]
// POST /api/embeds {code, action:"add", url, title, sec, proj}  |  {code, action:"del", id}
import { redis } from "./_store.js";
import { whoIs, OWNER } from "./_team.js";

const HOSTS = /^https:\/\/(docs\.google\.com|drive\.google\.com|lookerstudio\.google\.com|datastudio\.google\.com|calendar\.google\.com|(www\.)?youtube\.com|youtu\.be|(www\.)?canva\.com|(www\.)?linkedin\.com|(www\.)?instagram\.com|(www\.)?google\.com\/maps|maps\.app\.goo\.gl|forms\.gle)\//;
const SECS = ["pr", "hr", "ops", "calendar", "projects"];
const ok = s => /^[a-z0-9-]{0,40}$/.test(String(s || ""));

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const read = async () => ((await redis.get("ee:embeds")) || []);
    if (req.method === "GET") return res.status(200).json(await read());
    if (req.method !== "POST") return res.status(405).end();
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const who = whoIs(b.code);
    if (!who) return res.status(403).json({ error: "Open the hub once with your personal link to add or remove embeds." });
    let l = await read();
    if (b.action === "add") {
      const url = String(b.url || "").trim();
      if (!HOSTS.test(url)) return res.status(400).json({ error: "This link can't be shown inside the hub. Google Forms, Docs, Slides, Sheets, Drive files, Looker Studio, Calendar, YouTube, Canva, LinkedIn posts and Instagram posts can." });
      if (!SECS.includes(b.sec) || !ok(b.proj)) return res.status(400).json({ error: "bad request" });
      l.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), url: url.slice(0, 600), title: String(b.title || "").slice(0, 120), sec: b.sec, proj: b.proj || "", by: who, at: Date.now() });
      l = l.slice(0, 300);
    } else if (b.action === "del") {
      const x = l.find(i => i.id === b.id); if (!x) return res.status(404).json({ error: "not found" });
      if (x.by !== who && who !== OWNER) return res.status(403).json({ error: "Only the person who added it, or the team lead, can remove it." });
      l = l.filter(i => i.id !== b.id);
    } else return res.status(400).json({ error: "unknown action" });
    await redis.set("ee:embeds", l);
    return res.status(200).json(l);
  } catch (e) { return res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
