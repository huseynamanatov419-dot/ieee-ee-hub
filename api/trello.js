// Trello bridge for the Energy Electronics Hub.
// Connecting is done once, inside the hub, by the owner: paste the Trello key and token, pick the board.
// They are kept in the server store (never sent back to the page); TRELLO_KEY/TRELLO_TOKEN/TRELLO_BOARD in Vercel also work.
// GET  /api/trello          -> the board: lists, open cards, members, labels (anyone can read)
// POST /api/trello {code,…} -> change the board; only someone with a personal link (?me=CODE) can write
import { redis } from "./_store.js";
import { whoIs, whoIsOpen, OWNER } from "./_team.js";

const API = "https://api.trello.com/1";
async function cfg() {
  const { TRELLO_KEY: key, TRELLO_TOKEN: token, TRELLO_BOARD: board } = process.env;
  if (key && token && board) return { key, token, board };
  try { return (await redis.get("ee:trello")) || null; } catch (e) { return null; }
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
  try {
    const body = req.method === "POST" ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {})) : {};
    const who = req.method === "POST" ? whoIsOpen(body.code, body.who) : null;
    /* one-time connection, owner only */
    if (["connect", "pick", "connect-list"].includes(body.action)) {
      if (whoIs(body.code) !== OWNER) return res.status(403).json({ error: "Only the team lead can connect Trello." });
      if (body.action === "connect") {
        const e = { key: String(body.key || "").trim(), token: String(body.token || "").trim() };
        const me = await t(e, "GET", "/members/me", { fields: "fullName" });
        const boards = await t(e, "GET", "/members/me/boards", { filter: "open", fields: "name,url" });
        await redis.set("ee:trello", { ...e, board: null, by: me.fullName });
        return res.status(200).json({ configured: false, step: "board", boards });
      }
      const e = await redis.get("ee:trello"); if (!e) return res.status(400).json({ error: "Connect first." });
      if (body.action === "connect-list") return res.status(200).json({ configured: false, step: "board", boards: await t(e, "GET", "/members/me/boards", { filter: "open", fields: "name,url" }) });
      e.board = String(body.board); await redis.set("ee:trello", e);
      try { await t(e, "POST", "/webhooks", { callbackURL: `https://${req.headers.host}/api/trello-hook`, idModel: e.board, description: "Energy Electronics Hub" }); } catch (x) {}
      return res.status(200).json(await board(e));
    }
    const e = await cfg();
    if (!e || !e.board) return res.status(200).json({ configured: false, step: e && !e.board ? "board" : "connect" });
    if (req.method === "GET" && req.query.card) {
      /* one card in full: checklists, comments, attachments (read-only, anyone) */
      if (!/^[a-f0-9]{24}$/.test(req.query.card)) return res.status(400).json({ error: "card" });
      const [c, checklists, comments, attachments] = await Promise.all([
        t(e, "GET", `/cards/${req.query.card}`, { fields: "name,desc,idList,due,dueComplete,idMembers,idLabels,shortUrl,pos,badges" }),
        t(e, "GET", `/cards/${req.query.card}/checklists`, { checkItem_fields: "name,state,pos" }),
        t(e, "GET", `/cards/${req.query.card}/actions`, { filter: "commentCard", limit: 30 }),
        t(e, "GET", `/cards/${req.query.card}/attachments`, { fields: "name,url,date" }),
      ]);
      return res.status(200).json({ ...c, checklists, comments: comments.map(a => ({ id: a.id, text: a.data?.text || "", by: a.memberCreator?.fullName || "", at: a.date })), attachments });
    }
    if (req.method === "GET") return res.status(200).json(await board(e));
    if (req.method !== "POST") return res.status(405).json({ error: "method" });
    if (!who) return res.status(403).json({ error: "Open the hub with your personal link to edit tasks." });
    if (body.action === "boards") return res.status(200).json({ boards: await t(e, "GET", "/members/me/boards", { filter: "open", fields: "name,url" }) });
    switch (body.action) {
      case "create": {
        const c = await t(e, "POST", "/cards", { idList: body.idList, name: String(body.name || "").slice(0, 300), desc: body.desc || "", due: body.due || null, pos: body.pos === "top" ? "top" : "bottom" });
        await t(e, "POST", `/cards/${c.id}/actions/comments`, { text: `Created by ${who} in the Energy Electronics Hub.` });
        break;
      }
      case "update": {
        const p = {};
        ["name", "desc", "idList", "due", "dueComplete", "closed", "pos"].forEach(k => { if (k in body) p[k] = body[k] === "" && k === "due" ? "null" : body[k]; });
        if (p.idList && !("pos" in p)) p.pos = "bottom";
        await t(e, "PUT", `/cards/${body.id}`, p);
        break;
      }
      case "member": await t(e, body.on ? "POST" : "DELETE", body.on ? `/cards/${body.id}/idMembers` : `/cards/${body.id}/idMembers/${body.idMember}`, body.on ? { value: body.idMember } : {}); break;
      case "label": await t(e, body.on ? "POST" : "DELETE", body.on ? `/cards/${body.id}/idLabels` : `/cards/${body.id}/idLabels/${body.idLabel}`, body.on ? { value: body.idLabel } : {}); break;
      case "checklist": await t(e, "POST", `/cards/${body.id}/checklists`, { name: String(body.name || "Checklist").slice(0, 200) }); break;
      case "check-add": await t(e, "POST", `/checklists/${body.idChecklist}/checkItems`, { name: String(body.name || "").slice(0, 300), pos: "bottom" }); break;
      case "check": await t(e, "PUT", `/cards/${body.id}/checkItem/${body.idCheckItem}`, { state: body.done ? "complete" : "incomplete" }); break;
      case "check-del": await t(e, "DELETE", `/cards/${body.id}/checkItem/${body.idCheckItem}`); break;
      case "list-add": await t(e, "POST", "/lists", { name: String(body.name || "").slice(0, 120), idBoard: e.board, pos: "bottom" }); break;
      case "list-rename": await t(e, "PUT", `/lists/${body.idList}`, { name: String(body.name || "").slice(0, 120) }); break;
      case "list-archive": await t(e, "PUT", `/lists/${body.idList}/closed`, { value: true }); break;
      case "comment": await t(e, "POST", `/cards/${body.id}/actions/comments`, { text: String(body.text || "").slice(0, 2000) + `\n\n— ${who}, via the Energy Electronics Hub` }); break;
      default: return res.status(400).json({ error: "unknown action" });
    }
    return res.status(200).json(await board(e));
  } catch (err) {
    return res.status(err.status === 401 ? 400 : 500).json({ error: err.status === 401 ? "Trello did not accept the key or token. Check that both were copied whole." : String(err.message || err) });
  }
}
