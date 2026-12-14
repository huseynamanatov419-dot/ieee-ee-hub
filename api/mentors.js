// Mentor Network pipeline: where each scouted person stands, and each project's pinned shortlist.
// GET  /api/mentors                                   -> { status: {mentorId: "contacted"…}, plan: {projectId: [mentorId…]}, log: [...] }
// POST /api/mentors {code, action:"status", id, st}   -> any teammate with a personal link (outreach is shared work)
// POST /api/mentors {code, action:"pin", p, id}       -> toggles a person on a project's shortlist
import { redis } from "./_store.js";
import { whoIsOpen, whoIs, OWNER } from "./_team.js";

const ST = ["scouted", "shortlisted", "contacted", "nofeedback", "declined", "future", "accepted", "nofit"];
const ok = s => /^[a-z0-9-]{1,80}$/.test(String(s));
const read = async () => ({
  status: (await redis.get("ee:m:status")) || {},
  plan: (await redis.get("ee:m:plan")) || {},
  extra: (await redis.get("ee:m:extra")) || [],
  log: ((await redis.lrange("ee:m:log", 0, 29)) || []).map(x => typeof x === "string" ? JSON.parse(x) : x),
});

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") return res.status(200).json(await read());
    if (req.method !== "POST") return res.status(405).end();
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const who = whoIsOpen(b.code, b.who);
    if (!who) return res.status(403).json({ error: "Open the hub once with your personal link to change the pipeline." });
    if (b.action === "status") {
      if (!ok(b.id) || !ST.includes(b.st)) return res.status(400).json({ error: "bad request" });
      const s = (await redis.get("ee:m:status")) || {};
      if (b.st === "scouted") delete s[b.id]; else s[b.id] = b.st;
      await redis.set("ee:m:status", s);
      await redis.lpush("ee:m:log", JSON.stringify({ at: Date.now(), by: who, id: b.id, st: b.st }));
      await redis.ltrim("ee:m:log", 0, 199);
    } else if (b.action === "pin") {
      if (!ok(b.id) || !ok(b.p)) return res.status(400).json({ error: "bad request" });
      const p = (await redis.get("ee:m:plan")) || {};
      const l = p[b.p] || [], i = l.indexOf(b.id);
      i >= 0 ? l.splice(i, 1) : l.push(b.id);
      if (l.length) p[b.p] = l; else delete p[b.p];
      await redis.set("ee:m:plan", p);
      await redis.lpush("ee:m:log", JSON.stringify({ at: Date.now(), by: who, id: b.id, pin: b.p, on: i < 0 }));
      await redis.ltrim("ee:m:log", 0, 199);
    } else if (b.action === "add") {
      const t = (x, n) => String(x || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
      const m = b.m || {}, name = t(m.name, 80);
      if (name.length < 3) return res.status(400).json({ error: "Please write the mentor's full name." });
      const url = t(m.url, 300); if (url && !/^https:\/\/([\w-]+\.)?linkedin\.com\//i.test(url)) return res.status(400).json({ error: "The LinkedIn link must start with https://www.linkedin.com/" });
      const slug = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "mentor";
      const l = (await redis.get("ee:m:extra")) || [];
      const id = l.some(x => x.id === slug) ? slug + "-" + Date.now().toString(36).slice(-3) : slug;
      const scouts = (Array.isArray(m.scouts) ? m.scouts : []).filter(x => ok(x)).slice(0, 6);
      // new people wait in the "New mentors" sub-section (approved:false) until the owner moves them to the main list
      l.push({ id, name, url, note: t(m.note, 800), scouts, by: who, at: Date.now(), approved: false });
      await redis.set("ee:m:extra", l.slice(-400));
      await redis.lpush("ee:m:log", JSON.stringify({ at: Date.now(), by: who, id, added: true }));
      await redis.ltrim("ee:m:log", 0, 199);
    } else if (b.action === "promote" || b.action === "drop") {
      if (whoIs(b.code) !== OWNER) return res.status(403).json({ error: "Only the team lead can move people to the main list or remove them." });
      if (!ok(b.id)) return res.status(400).json({ error: "bad request" });
      let l = (await redis.get("ee:m:extra")) || [];
      if (b.action === "promote") l = l.map(x => x.id === b.id ? { ...x, approved: true } : x); else l = l.filter(x => x.id !== b.id);
      await redis.set("ee:m:extra", l);
      await redis.lpush("ee:m:log", JSON.stringify({ at: Date.now(), by: who, id: b.id, [b.action]: true }));
      await redis.ltrim("ee:m:log", 0, 199);
    } else return res.status(400).json({ error: "unknown action" });
    return res.status(200).json(await read());
  } catch (e) { return res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
