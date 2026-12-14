// Who may change things through the API: the SHA-256 hash of each personal-link code (?me=CODE) and its owner.
export const WRITERS = {
  "0f7a51dd77b62c04cca226b1a229a2853ebc877aa60ba587f4cae2028d35d598": "Hüseyn Amanatov",
  "f7477fee4e41f8c0ff3e066ab35ebe5bb1e70e1f30a1bea4decfa1098ed04fc7": "Nilufer Cavadlı",
  "9eeafc48023631337f4db38341ad438818b803144e4bdd424e6a29488475b191": "Nilufer Seferli",
  "a4e8dfdf1069b55b6d83cd397c40243ec65f2bc450eccffdd08fccbc697a0193": "Gulbahar Ahmedzade",
  "dd84e5842956ec9b203592e51dfe0f23135d709a42c4db754b2546fc1069ee10": "Salman Hacıyev",
  "6039c4b5b8300721339a0a0aff0325da03d3c18a879f53bc4f8802d31bdefd9b": "Gülxanım"
};
export const OWNER = "Hüseyn Amanatov";
export const TEAM = Object.values(WRITERS);
import { createHash } from "node:crypto";
export const whoIs = code => WRITERS[createHash("sha256").update(String(code || "")).digest("hex")] || null;
/* a Trello member belongs to the hub person whose name shares the most words with it (Hüseyn ~ Huseyn too) */
const fold = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ə/g, "e").toLowerCase().split(/\s+/).filter(Boolean);
/* Trello and pinned links are open to anyone who picked a team member's name (Vercel env EE_REQUIRE_CODE=1 turns this off); everything else needs the personal code */
export const whoIsOpen = (code, name) => whoIs(code) || (!process.env.EE_REQUIRE_CODE && TEAM.includes(name) ? name : null);
export const hubNameOf = fullName => {
  const w = fold(fullName); let best = null, top = 0;
  for (const n of TEAM) { const sc = fold(n).filter(x => w.includes(x)).length + (w.includes(fold(n)[0]) ? 0.5 : 0); if (sc > top) { top = sc; best = n; } }
  return top >= 1 ? best : null;
};
