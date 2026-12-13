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
  { id: "sample", status: "approved", lead: "huseyn", sample: true, title: "Sample Workshop",
    blurb: "An example project that shows how a finished page looks: five sessions, ten sample participants and a live attendance tracker. Replaced once the first real project is approved.",
    sessions: 5, when: "10 Jan – 7 Feb 2027 (example)", tags: ["Example"] },
];

/* ---------- CALENDAR — { date: "YYYY-MM-DD", time, kind: "session"|"meeting"|"deadline"|"event", title, note, proj } ---------- */
const EVENTS = [];

/* ---------- MENTORS — { name, field, url, status: "scouted"|"contacted"|"accepted"|"declined", tags } ---------- */
const MENTORS = [];

/* ---------- TEAM DRIVE — mirrors the "IEEE ASOIU · Energy Electronics" Google Drive folder (same structure as the IMechE hub) ---------- */
const DRIVE_FOLDER = "1xzEFNgYSfjlQms1mWdDRPMYcOthiBg1m";
const DRIVE_SYNC = "13 Dec 2026, 21:20";
const DFOLDERS = [
  { id: DRIVE_FOLDER, key: "", title: "Energy Electronics", parent: null, blurb: "The team's shared Drive folder." },
  { id: "1HWb5jZeWBwFzOsh_sysvyHptGkfZNmzz", key: "proposed", title: "Proposed projects", parent: DRIVE_FOLDER, blurb: "Minute sheets for projects the team puts forward, by proposal round." },
  { id: "1PMk3sUnYbj50JS-YzU5S9YO7GwKlrzsS", key: "proposed/1st", title: "1st Proposals", parent: "1HWb5jZeWBwFzOsh_sysvyHptGkfZNmzz", blurb: "First round of proposals." },
  { id: "1Yl4W-z-gFYZiSfDOa0isTXXn9xWkyJj5", key: "proposed/2nd", title: "2nd Proposals", parent: "1HWb5jZeWBwFzOsh_sysvyHptGkfZNmzz", blurb: "Second round of proposals." },
  { id: "1t0IMZ_73whOMOPCeJq1Gdjfp4kbf4-r7", key: "approved", title: "Approved Projects", parent: DRIVE_FOLDER, blurb: "Proposals the branch has approved: a copy of each approved minute sheet." },
  { id: "1XPoE-S4U7a44LQ5e_Wop3Klcg2sqRiuH", key: "attendance", title: "Attendance Lists", parent: DRIVE_FOLDER, blurb: "Attendance trackers, one per project, all in the same format." },
];
/* files: ext "sheet" opens live and editable inside the hub; project links it to a project page */
const DRIVE_FILES = [
  { id: "1AJbpwsOw1sGUna0dhIHzFn4NnChbV_koD6Wxn0ilJRU", name: "Attendance Tracker of Sample Workshop", ext: "sheet", parent: "1XPoE-S4U7a44LQ5e_Wop3Klcg2sqRiuH", modified: "2026-12-13", project: "sample", sample: true },
];

/* ---------- ATTENDANCE — a snapshot of each tracker for the hub's summaries; the live sheet is the source.
   marks per session: "A" attended · "X" absent · "E" excused (not counted) · "" not held yet ---------- */
const ATTENDANCE = {
  sample: { sheet: "1AJbpwsOw1sGUna0dhIHzFn4NnChbV_koD6Wxn0ilJRU", sample: true,
    sessions: ["2027-01-10", "2027-01-17", "2027-01-24", "2027-01-31", "2027-02-07"], rule: 0.8,
    people: ["AAAAA", "AAXAA", "AAAEA", "AXAAA", "AAAAX", "AEAAA", "XAAAA", "AAAAA", "AXXAA", "AAEAA"].map((m, i) => ({ n: i + 1, name: "Hüseyn Amanatov", marks: m.split("") })) },
};

/* ---------- TASKS — read live from the team's Trello board through /api/trello (see README) ---------- */
const TRELLO_BOARD_URL = "";

/* ---------- NOTICES — the bell shows a badge until each person opens it. "to" limits a notice to named people. ---------- */
const HUB_NOTICES = [
  { id: "n-push-checkin", at: Date.parse("2026-12-13T22:00:00+04:00"), kind: "custom", title: "Phone notifications, door check-in and a Monday summary",
    body: "Turn on notifications from the bell: you get a message when a Trello task is assigned to you and every Monday at 9:00 a short summary of the week.", link: "" },
  { id: "n-drive-tasks", at: Date.parse("2026-12-13T21:40:00+04:00"), kind: "custom", title: "Team Drive, attendance and Tasks are in",
    body: "The team Drive folder opens live in the hub, there is a sample attendance tracker, and the new Tasks section reads and writes our Trello board.", link: "#tasks" },
  { id: "n-welcome", at: Date.parse("2026-12-13T21:00:00+04:00"), kind: "custom", title: "The Energy Electronics hub is live",
    body: "Team, projects, calendar, mentors and drive in one place. Most sections are still empty; we fill them as the team grows.", link: "#guide" },
];
