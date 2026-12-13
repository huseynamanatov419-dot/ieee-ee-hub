// Trello bridge for the Energy Electronics Hub.
// The Trello key and token live only in Vercel's environment (TRELLO_KEY, TRELLO_TOKEN, TRELLO_BOARD), never in the page.
// GET  /api/trello          -> the board: lists, open cards, members, labels (anyone can read)
// POST /api/trello {code,…} -> change the board; only someone with a personal link (?me=CODE) can write
import { createHash } from "node:crypto";

const WRITERS = {
  "0f7a51dd77b62c04cca226b1a229a2853ebc877aa60ba587f4cae2028d35d598": "Hüseyn Amanatov",
  "f7477fee4e41f8c0ff3e066ab35ebe5bb1e70e1f30a1bea4decfa1098ed04fc7": "Nilufer Cavadlı",
  "9eeafc48023631337f4db38341ad438818b803144e4bdd424e6a29488475b191": "Nilufer Seferli",
  "a4e8dfdf1069b55b6d83cd397c40243ec65f2bc450eccffdd08fccbc697a0193": "Gulbahar Ahmedzade",
  "dd84e5842956ec9b203592e51dfe0f23135d709a42c4db754b2546fc1069ee10": "Salman Hacıyev"
};
const API = "https://api.trello.com/1";

function env() {
  const { TRELLO_KEY: key, TRELLO_TOKEN: token, TRELLO_BOARD: board } = process.env;
  return key && token && board ? { key, token, board } : null;
}
async function t(e, method, path, params = {}) {
  const q = new URLSearchParams({ key: e.key, token: e.token });
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) q.set(k, String(v));
  const r = await fetch(`${API}${path}?${q}`, { method });
  const text = await r.text();
  if (!r.ok) throw Object.assign(new Error(text.slice(0, 200) || r.statusText), { status: r.status });
  return text ? JSON.parse(text) : null;
}
async function board(e) {
  const [b, lists, cards, members, labels] = await Promise.all([
    t(e, "GET", `/boards/${e.board}`, { fields: "name,url,shortLink" }),
    t(e, "GET", `/boards/${e.board}/lists`, { filter: "open", fields: "name,pos" }),
    t(e, "GET", `/boards/${e.board}/cards`, { filter: "open", fields: "name,desc,idList,due,dueComplete,idMembers,idLabels,shortUrl,pos,dateLastActivity,badges" }),
    t(e, "GET", `/boards/${e.board}/members`, { fields: "fullName,username,initials" }),
    t(e, "GET", `/boards/${e.board}/labels`, { fields: "name,color" }),
  ]);
  return { configured: true, board: b, lists, cards, members, labels, at: Date.now() };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const e = env();
  if (!e) return res.status(200).json({ configured: false });
  try {
    if (req.method === "GET") return res.status(200).json(await board(e));
    if (req.method !== "POST") return res.status(405).json({ error: "method" });
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const who = WRITERS[createHash("sha256").update(String(body.code || "")).digest("hex")];
    if (!who) return res.status(403).json({ error: "Open the hub with your personal link to edit tasks." });
    const by = `\n\n— ${who}, via the Energy Electronics Hub`;
    switch (body.action) {
      case "create": {
        const c = await t(e, "POST", "/cards", { idList: body.idList, name: String(body.name || "").slice(0, 300), desc: body.desc || "", due: body.due || null, pos: "bottom" });
        await t(e, "POST", `/cards/${c.id}/actions/comments`, { text: `Created by ${who} in the Energy Electronics Hub.` });
        break;
      }
      case "update": {
        const p = {};
        ["name", "desc", "idList", "due", "dueComplete", "closed"].forEach(k => { if (k in body) p[k] = body[k] === "" && k === "due" ? "null" : body[k]; });
        if (p.idList) p.pos = "bottom";
        await t(e, "PUT", `/cards/${body.id}`, p);
        break;
      }
      case "member": await t(e, body.on ? "POST" : "DELETE", body.on ? `/cards/${body.id}/idMembers` : `/cards/${body.id}/idMembers/${body.idMember}`, body.on ? { value: body.idMember } : {}); break;
      case "comment": await t(e, "POST", `/cards/${body.id}/actions/comments`, { text: String(body.text || "").slice(0, 2000) + by }); break;
      default: return res.status(400).json({ error: "unknown action" });
    }
    return res.status(200).json(await board(e));
  } catch (err) {
    return res.status(err.status === 401 ? 502 : 500).json({ error: String(err.message || err) });
  }
}
