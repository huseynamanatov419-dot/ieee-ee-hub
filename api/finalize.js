// Runs every 15 minutes (GitHub Actions) and does two timed steps after a door check-in:
//  1. one hour after the last arrival of a session, the hub's attendance for that session is closed:
//     everyone who checked in is "attended", everyone else on the list is "absent";
//  2. one hour after that, the session is written into the project's Google Sheet through the sheet's Apps Script.
import { redis, addNotice, pushTo } from "./_store.js";
const H = 3600e3;
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const done = [];
  try {
    const src = await (await fetch(`https://${req.headers.host}/js/data.js`, { cache: "no-store" })).text();
    const { ATTENDANCE, PROJECTS } = new Function(src + "; return { ATTENDANCE, PROJECTS };")();
    const gas = await redis.get("ee:gas");                       // { url, secret } saved once from the hub
    for (const [p, A] of Object.entries(ATTENDANCE)) {
      for (let s = 0; s < A.sessions.length; s++) {
        const ci = (await redis.hgetall(`ee:ci:${p}:${s}`)) || {};
        const times = Object.values(ci).map(Number); if (!times.length) continue;
        const last = Math.max(...times), fk = `ee:final:${p}:${s}`;
        let fin = await redis.get(fk);
        if (!fin && Date.now() - last >= H) {
          fin = { at: Date.now(), present: Object.keys(ci).map(Number).sort((a, b) => a - b), total: A.people.length };
          await redis.set(fk, fin);
          const title = (PROJECTS.find(x => x.id === p) || {}).title || p;
          const n = { id: `att-${p}-${s}-${fin.at}`, at: fin.at, kind: "attendance", title: `Attendance updated · ${title} S${s + 1}`, body: `${fin.present.length} of ${fin.total} attended. The Google Sheet follows in an hour.`, link: `#projects/${p}/attendance` };
          await addNotice(n); await pushTo(() => true, n); done.push(`closed ${p} S${s + 1}`);
        }
        if (fin && !fin.synced && Date.now() - fin.at >= H && gas?.url && A.sheet) {
          const marks = A.people.map(x => ({ n: x.n, mark: fin.present.includes(x.n) ? "A" : (x.marks[s] === "E" ? "E" : "X") }));
          const r = await fetch(gas.url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ secret: gas.secret, sheet: A.sheet, session: s, marks }), redirect: "follow" });
          const t = await r.text();
          if (r.ok && /"ok":true/.test(t)) { fin.synced = Date.now(); await redis.set(fk, fin); done.push(`sheet ${p} S${s + 1}`); }
          else done.push(`sheet failed ${p} S${s + 1}: ${t.slice(0, 80)}`);
        }
      }
    }
    res.status(200).json({ ok: true, done });
  } catch (e) { res.status(500).json({ error: String(e.message || e).slice(0, 200), done }); }
}
