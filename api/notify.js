import { redis, vapid, webpush } from "./_store.js";
// Sends the hub notices published with the site (public/js/data.js) to subscribed devices.
// Safe to call any number of times: each notice reaches each device once, only notices posted after the
// device subscribed, from the last 14 days, and a notice with "to" only reaches those people.
export default async function handler(req, res) {
  try {
    await vapid();
    const src = await (await fetch(`https://${req.headers.host}/js/data.js`, { cache: "no-store" })).text();
    const list = new Function(src + "; return HUB_NOTICES;")().filter(n => n && n.id && n.at > Date.now() - 14 * 864e5);
    const subs = (await redis.hgetall("ee:subs")) || {};
    let ok = 0, gone = 0;
    for (const [sid, s] of Object.entries(subs)) {
      for (const n of list) {
        if (n.at < (s.at || 0) - 60000) continue;
        if (n.to && !n.to.includes(s.name)) continue;
        if (!(await redis.sadd("ee:dlv", `${n.id}:${sid}`))) continue;
        try { await webpush.sendNotification(s.sub, JSON.stringify({ id: n.id, title: n.title, body: n.body, link: n.link || "" })); ok++; }
        catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await redis.hdel("ee:subs", sid); gone++; break; } }
      }
    }
    res.status(200).json({ notices: list.length, devices: Object.keys(subs).length, delivered: ok, expired: gone });
  } catch (e) { res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
