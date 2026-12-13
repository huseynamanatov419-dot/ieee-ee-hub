// Door check-in: each arrival is saved by participant number for one session of one project.
// GET  /api/checkin?p=PROJECT            -> { "0": { "3": 1797…, … }, "1": {…} }  (session index -> number -> time)
// POST /api/checkin {code, p, s, n, undo} -> needs a personal link (the check-in screen runs on the team's own computer)
import { redis } from "./_store.js";
import { whoIs } from "./_team.js";
const ok = s => /^[a-z0-9-]{1,40}$/.test(String(s));
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const p = req.query.p; if (!ok(p)) return res.status(400).json({ error: "project" });
      const out = {};
      for (let s = 0; s < 12; s++) { const h = await redis.hgetall(`ee:ci:${p}:${s}`); if (h && Object.keys(h).length) out[s] = h; }
      return res.status(200).json(out);
    }
    if (req.method !== "POST") return res.status(405).end();
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    if (!whoIs(b.code)) return res.status(403).json({ error: "Open the check-in screen with your personal link." });
    if (!ok(b.p) || !(b.s >= 0 && b.s < 12) || !(b.n > 0 && b.n < 1000)) return res.status(400).json({ error: "bad request" });
    const key = `ee:ci:${b.p}:${b.s}`;
    if (b.undo) await redis.hdel(key, String(b.n)); else await redis.hset(key, { [String(b.n)]: Date.now() });
    await redis.set(`ee:ci-last:${b.p}`, Date.now());
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
