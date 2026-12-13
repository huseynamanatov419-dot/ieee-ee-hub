// Monday summary (Vercel cron, 09:00 Baku): who has overdue Trello tasks, what is due this week, which sessions
// are coming. Goes to every phone with notifications on and onto the bell. ?preview=1 only shows the text.
import { redis, pushTo, addNotice } from "./_store.js";
import { hubNameOf } from "./_team.js";
export default async function handler(req, res) {
  try {
    const now = Date.now(), week = now + 7 * 864e5, lines = [];
    const e = (await redis.get("ee:trello")) || (process.env.TRELLO_KEY && { key: process.env.TRELLO_KEY, token: process.env.TRELLO_TOKEN, board: process.env.TRELLO_BOARD });
    if (e && e.board) {
      const q = new URLSearchParams({ key: e.key, token: e.token, filter: "open", fields: "name,due,dueComplete,idMembers" });
      const [cards, members] = await Promise.all([
        fetch(`https://api.trello.com/1/boards/${e.board}/cards?${q}`).then(r => r.json()),
        fetch(`https://api.trello.com/1/boards/${e.board}/members?key=${e.key}&token=${e.token}&fields=fullName`).then(r => r.json()),
      ]);
      const nm = id => { const m = members.find(x => x.id === id); return m ? (hubNameOf(m.fullName) || m.fullName).split(" ")[0] : "?"; };
      const late = cards.filter(c => c.due && !c.dueComplete && Date.parse(c.due) < now);
      const due = cards.filter(c => c.due && !c.dueComplete && Date.parse(c.due) >= now && Date.parse(c.due) < week);
      const by = {}; late.forEach(c => (c.idMembers.length ? c.idMembers.map(nm) : ["nobody"]).forEach(n => { by[n] = (by[n] || 0) + 1; }));
      lines.push(late.length ? `Overdue: ${Object.entries(by).map(([n, k]) => `${n} ${k}`).join(", ")}.` : "Nothing overdue.");
      lines.push(due.length ? `Due this week: ${due.slice(0, 4).map(c => c.name).join("; ")}${due.length > 4 ? ` and ${due.length - 4} more` : ""}.` : "Nothing else due this week.");
    }
    const src = await (await fetch(`https://${req.headers.host}/js/data.js`, { cache: "no-store" })).text();
    const { EVENTS, ATTENDANCE, PROJECTS } = new Function(src + "; return { EVENTS, ATTENDANCE, PROJECTS };")();
    const soon = [...EVENTS.map(x => [x.date, x.title]), ...Object.entries(ATTENDANCE).filter(([p]) => !ATTENDANCE[p].sample).flatMap(([p, A]) => A.sessions.map((d, i) => [d, `${(PROJECTS.find(x => x.id === p) || {}).title || p} · Session ${i + 1}`]))]
      .filter(([d]) => { const t = Date.parse(d + "T12:00:00+04:00"); return t >= now && t < week; }).sort();
    lines.push(soon.length ? `Coming up: ${soon.map(([d, t]) => `${t} (${new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })})`).join("; ")}.` : "No sessions this week.");
    const n = { id: "wk-" + new Date().toISOString().slice(0, 10), at: now, kind: "reminder", title: "Your week in the Energy Electronics team", body: lines.join(" "), link: "#tasks" };
    if (req.query.preview) return res.status(200).json(n);
    if (await redis.set(`ee:weekly:${n.id}`, 1, { nx: true, ex: 518400 })) { await addNotice(n); await pushTo(() => true, n); }
    res.status(200).json(n);
  } catch (err) { res.status(500).json({ error: String(err.message || err).slice(0, 200) }); }
}
