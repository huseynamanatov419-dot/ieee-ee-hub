// Trello calls this when something happens on the board. When someone is added to a card,
// that person gets a phone notification and a notice on the bell.
import { pushTo, addNotice } from "./_store.js";
import { hubNameOf } from "./_team.js";
export default async function handler(req, res) {
  if (req.method === "HEAD" || req.method === "GET") return res.status(200).end();   // Trello checks the address with HEAD
  try {
    const a = (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}).action || {};
    if (a.type === "addMemberToCard") {
      const name = hubNameOf(a.member?.fullName || a.data?.member?.name), card = a.data?.card || {};
      if (name) {
        const n = { id: "tr-" + a.id, at: Date.now(), kind: "task", title: "New task for you", body: `${card.name} · added by ${a.memberCreator?.fullName || "someone"}`, link: `#tasks/${card.id}`, to: [name] };
        await addNotice(n); await pushTo(s => s === name, n);
      }
    }
  } catch (e) {}
  res.status(200).json({ ok: true });
}
