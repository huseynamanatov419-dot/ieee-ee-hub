// Shared helpers: Upstash Redis (connected through Vercel Storage, shared with the AI & Mechatronics hub —
// every key here starts with "ee:") and Web Push with VAPID keys kept in it.
import { Redis } from "@upstash/redis";
import webpush from "web-push";

export const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || process.env.STORAGE_KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.STORAGE_KV_REST_API_TOKEN,
});
export async function vapid() {
  let k = await redis.get("ee:vapid");
  if (!k) { k = webpush.generateVAPIDKeys(); await redis.set("ee:vapid", k, { nx: true }); k = await redis.get("ee:vapid"); }
  webpush.setVapidDetails("mailto:huseynamanatov419@gmail.com", k.publicKey, k.privateKey);
  return k;
}
/* send one message to every device whose owner passes `who` (a name test); returns how many went out */
export async function pushTo(who, msg) {
  await vapid();
  const subs = (await redis.hgetall("ee:subs")) || {};
  let n = 0;
  for (const [sid, s] of Object.entries(subs)) {
    if (!who(s.name)) continue;
    try { await webpush.sendNotification(s.sub, JSON.stringify(msg)); n++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await redis.hdel("ee:subs", sid); }
  }
  return n;
}
/* hub-made notices (weekly summary, Trello assignments) kept in the store so the bell shows them too */
export async function addNotice(n) {
  await redis.lpush("ee:notices", JSON.stringify(n)); await redis.ltrim("ee:notices", 0, 49);
}
export { webpush };
