// Mentor Network pipeline: where each scouted person stands, and each project's pinned shortlist.
// GET  /api/mentors                                   -> { status: {mentorId: "contacted"…}, plan: {projectId: [mentorId…]}, log: [...] }
// POST /api/mentors {code, action:"status", id, st}   -> any teammate with a personal link (outreach is shared work)
// POST /api/mentors {code, action:"pin", p, id}       -> toggles a person on a project's shortlist
import { redis } from "./_store.js";
import { whoIs } from "./_team.js";

const ST = ["scouted", "shortlisted", "contacted", "nofeedback", "declined", "future", "accepted", "nofit"];
const ok = s => /^[a-z0-9-]{1,80}$/.test(String(s));
const read = async () => ({
  status: (await redis.get("ee:m:status")) || {},
  plan: (await redis.get("ee:m:plan")) || {},
  log: ((await redis.lrange("ee:m:log", 0, 29)) || []).map(x => typeof x === "string" ? JSON.parse(x) : x),
});

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") return res.status(200).json(await read());
    if (req.method !== "POST") return res.status(405).end();
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const who = whoIs(b.code);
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
    } else return res.status(400).json({ error: "unknown action" });
    return res.status(200).json(await read());
  } catch (e) { return res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
