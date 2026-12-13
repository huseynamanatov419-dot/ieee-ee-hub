// Energy Electronics Hub — data
// Classic script: shares global scope with app.js. Edit here to fill the hub; empty lists show an empty state.

/* ---------- TEAM — tier: "lead" | "member". role/about/focus can stay empty until we know them. ---------- */
const TEAM = [
  { id: "huseyn", tier: "lead", name: "Hüseyn Amanatov", role: "Team Lead",
    about: "Electrical and Electronics Engineering student at ASOIU. Leads the Energy Electronics team and proposed the ETAP course.",
    focus: ["Power systems", "Electrical design", "ETAP"], linkedin: "https://www.linkedin.com/in/h%C3%BCseyn-amanatov-620388251" },
  { id: "nilufer-c", tier: "member", name: "Nilufer Cavadlı", role: "Team Member", about: "", focus: [] },
  { id: "nilufer-s", tier: "member", name: "Nilufer Seferli", role: "Team Member", about: "", focus: [] },
  { id: "gulbahar", tier: "member", name: "Gulbahar Ahmedzade", role: "Team Member", about: "", focus: [] },
  { id: "salman", tier: "member", name: "Salman Hacıyev", role: "Team Member", about: "", focus: [] },
];
const TIERS = { lead: { label: "Team Lead", color: "var(--lead)" }, member: { label: "Member", color: "var(--member)" } };
const OWNER_NAME = "Hüseyn Amanatov";

/* Personal-link codes (?me=CODE), stored only as SHA-256 hashes. */
const ME_LINKS = {
  "0f7a51dd77b62c04cca226b1a229a2853ebc877aa60ba587f4cae2028d35d598": "Hüseyn Amanatov",
  "f7477fee4e41f8c0ff3e066ab35ebe5bb1e70e1f30a1bea4decfa1098ed04fc7": "Nilufer Cavadlı",
  "9eeafc48023631337f4db38341ad438818b803144e4bdd424e6a29488475b191": "Nilufer Seferli",
  "a4e8dfdf1069b55b6d83cd397c40243ec65f2bc450eccffdd08fccbc697a0193": "Gulbahar Ahmedzade",
  "dd84e5842956ec9b203592e51dfe0f23135d709a42c4db754b2546fc1069ee10": "Salman Hacıyev"
};

/* ---------- BRANCH — the IEEE ASOIU leadership above our team (fill in when known) ---------- */
const BRANCH = [];

/* ---------- PROJECTS — status: "idea" | "proposed" | "approved" | "running" | "done" ---------- */
const PROJECTS = [
  { id: "etap", status: "proposed", lead: "huseyn", title: "ETAP Power System Analysis & Simulation Course",
    blurb: "A six-session course on modelling and simulating power systems in ETAP, proposed and taught by Hüseyn.",
    sessions: 6, when: "Dates not set yet", tags: ["Power systems", "Simulation", "ETAP"],
    links: [["ETAP system elements", "https://etap.com/product/system-elements"]] },
];

/* ---------- CALENDAR — { date: "YYYY-MM-DD", time, kind: "session"|"meeting"|"deadline"|"event", title, note, proj } ---------- */
const EVENTS = [];

/* ---------- MENTORS — { name, field, url, status: "scouted"|"contacted"|"accepted"|"declined", tags } ---------- */
const MENTORS = [];

/* ---------- TEAM DRIVE — the Google Drive folder id, once the team has one ---------- */
const DRIVE_FOLDER = "";
const DRIVE_FILES = [];

/* ---------- NOTICES — the bell shows a badge until each person opens it. "to" limits a notice to named people. ---------- */
const HUB_NOTICES = [
  { id: "n-welcome", at: Date.parse("2026-12-13T21:00:00+04:00"), kind: "custom", title: "The Energy Electronics hub is live",
    body: "Team, projects, calendar, mentors and drive in one place. Most sections are still empty; we fill them as the team grows.", link: "#guide" },
];
