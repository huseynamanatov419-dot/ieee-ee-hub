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

## Tasks ↔ Trello

`api/trello.js` is a Vercel function that reads the team's Trello board and writes changes back to it. It needs three environment variables in Vercel (Project → Settings → Environment Variables), which never reach the browser:

| Variable | Value |
| --- | --- |
| `TRELLO_KEY` | API key from a Trello Power-Up (trello.com/power-ups/admin → New → API key) |
| `TRELLO_TOKEN` | token generated next to that key (authorise read and write) |
| `TRELLO_BOARD` | the board's short id, the part after `trello.com/b/` in its address |

Anyone can read the board in the hub; only someone who opened the hub with their personal link (`?me=CODE`) can create, move, finish, assign, comment on or archive cards. Trello changes show in the hub within 30 seconds.
