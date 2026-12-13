import crypto from "node:crypto";
import { redis } from "./_store.js";
// Saves (or removes) one device's push subscription together with the hub name of its owner.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { sub, name, remove } = req.body || {};
  if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint)) return res.status(400).json({ error: "bad subscription" });
  const id = crypto.createHash("sha256").update(sub.endpoint).digest("hex").slice(0, 24);
  if (remove) { await redis.hdel("ee:subs", id); return res.status(200).json({ ok: true, removed: true }); }
  await redis.hset("ee:subs", { [id]: { sub, name: String(name || "").slice(0, 80), at: Date.now() } });
  res.status(200).json({ ok: true });
}
