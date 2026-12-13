# Energy Electronics Hub · IEEE ASOIU

Team hub of the IEEE ASOIU Student Branch **Energy Electronics** team: team, projects, mentor network, calendar and team drive in one place.

Built with Vite. Everything the hub shows lives in `public/js/data.js`; empty lists show an empty state that says what will appear there.

| Where | What |
| --- | --- |
| `public/js/data.js` | team, branch leads, projects, events, mentors, drive folder, notices |
| `public/js/app.js` | home page, section pages, routing, identity, notifications |
| `public/js/fx.js`, `public/js/splash.js` | visual effects and the 1.75 s entry screen |
| `src/styles/ieee.css` | IEEE blue theme and this hub's own blocks |

`npm install && npm run dev` to run locally; Vercel builds `dist/` on every push to `main`.

## Server functions (`api/`)

| File | What it does |
| --- | --- |
| `trello.js` | reads the Trello board and writes changes back; connected once from the Tasks page by the team lead (key + token kept in the store) |
| `trello-hook.js` | Trello webhook: when someone is added to a card, that person gets a phone notification |
| `checkin.js` | door check-in: saves arrivals per project and session; the attendance page counts them as attended |
| `weekly.js` | Monday 09:00 (Baku) summary: overdue tasks per person, what is due, sessions coming up (Vercel cron) |
| `vapid.js`, `subscribe.js`, `notify.js`, `notices.js` | Web Push, same flow as the AI & Mechatronics hub |

All of them share the Upstash store connected in Vercel Storage (shared with the AI & Mechatronics hub; every key here starts with `ee:`). Writing needs a personal-link code (`?me=CODE`).
