import { redis } from "./_store.js";
// Notices the hub made by itself (Monday summary, Trello assignments), for the bell. "to" limits who sees one.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try { const l = (await redis.lrange("ee:notices", 0, 49)) || []; res.status(200).json(l.map(x => typeof x === "string" ? JSON.parse(x) : x)); }
  catch (e) { res.status(200).json([]); }
}
