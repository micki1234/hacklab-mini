# HackLab Mini

**Live: https://hacklab-mini.hacklab-mini.workers.dev**

![HackLab Mini home page](docs/screenshot.webp)

A small, working ethical hacking course inside one fake online shop. Four challenges teach broken access control and SQL injection. Use a normal browser, reveal hints when needed, submit flags, and earn up to 600 XP. No accounts, Kali Linux, external targets, or build step.

**Tech:** Node.js and Express with Node's built-in SQLite locally; Cloudflare Workers and D1 for the online version. 24 `node:test` tests. Everything runs against a fake shop on your own machine or the hosted simulation, never a real target.

> **Spoiler:** the expected flags live in `server/flags.js`. Try the labs before reading the source.

## Start in about a minute

Install **Node.js 24.14 or newer** (the Node 24 LTS line is supported). npm comes with Node. This app uses Node's built-in SQLite, so you do not need to install a database or compile a SQLite package.

Open a terminal in the `hacklab-mini` folder and run:

```sh
npm install
npm run seed
npm start
```

Open **http://localhost:3000** in Chrome or Firefox. Leave the terminal running. Press Ctrl+C in that terminal to stop the app. Use the same browser and address each time to keep your progress together.

For this delivered copy on Windows:

```powershell
cd "D:\projects\hacklab-mini"
npm install
npm run seed
npm start
```

The server creates the fake database automatically if it is missing. `npm run seed` restores it explicitly. Stop the server before reseeding from the terminal; the in-app Reset lab button works while the app runs.

If port 3000 is already being used, stop the other copy or use PowerShell:

```powershell
$env:PORT = "3001"
npm start
```

Then open http://localhost:3001. A different port has separate browser progress.

## What learners do

| Lab | How it works | XP |
| --- | --- | --- |
| Someone Else's Order | View Alice's order, inspect its local request, and change the order number to find another fake customer's order. The server forgets to check ownership. | 100 |
| Hidden Profile Request | Open Developer Tools → Network → Fetch/XHR, then reload the profile. Change the user number in the local background request. The page URL does not contain that number. | 150 |
| Broken Product Search | Experiment with the shop's search to change a SQL condition and reveal a hidden test product. The query guide explains the basics. | 150 |
| Find the Hidden Flag | Use the same search to return a message from the fake `secret_notes` table. Progressive hints explain matching the query's columns. | 200 |

A flag looks like `FLAG{...}`. Copy the entire value from the local shop or API response and paste it in the mission panel. The server checks the answer. A correct answer opens an explanation of the flaw and how to fix it.

Each challenge has three hints, revealed one at a time. No hints earns three stars; one hint earns two; two or three hints earns one. XP never drops. Stars are saved at first completion. Repeating a flag does not award XP twice.

**Reset lab** restores only fake shop data and the current shop view. **Reset progress**, on the challenge list, clears this browser's XP, completed labs, hints, and stars after confirmation. Progress is stored with localStorage; it does not sync across browsers or devices. Clearing browser storage removes it. If storage is blocked, saving across pages or refreshes is not guaranteed.

## Project structure

```text
hacklab-mini/
├── server/
│   ├── server.js                 # Express, local-only access, flags, reset
│   ├── flags.js                  # Expected answers and XP
│   ├── routes/
│   │   ├── idor.js               # Deliberately missing ownership checks
│   │   ├── sqli.js               # Search route and bounded worker execution
│   │   └── search-worker.js      # Isolated, deliberately unsafe SQL SELECT
│   └── database/
│       ├── seed.js               # Restores all fake training data
│       └── lab.db                # SQLite database; generated on first run
├── public/
│   ├── index.html               # Landing page
│   ├── challenges.html          # Four labs and saved progress
│   ├── lab.html                 # Mission and fake shop
│   ├── favicon.svg
│   ├── css/style.css            # Responsive visual design
│   └── js/
│       ├── app.js               # Shared lesson content and challenge cards
│       ├── labs.js              # Shop, hints, flags, completion panel
│       └── progress.js          # Browser storage and duplicate XP protection
├── tests/app.test.js            # Automated server and boundary tests
├── package.json
├── package-lock.json
├── README.md
├── VALIDATION.md
├── NEXT-STEPS.md
└── .gitignore
```

Only Express is an installed runtime dependency. The interface is vanilla HTML, CSS, and JavaScript. All graphics are local CSS or SVG. The application does not need network access after installation.

## Useful commands

```sh
npm start       # Start the app
npm run dev     # Restart automatically when server files change
npm run seed    # Restore fake shop data
npm test        # Run ten automated server tests
```

Refresh the browser after editing frontend files. The server tests use a separate temporary database and do not reset your working lab.

## Training boundaries

**This application intentionally contains security vulnerabilities for local ethical hacking education. Do not expose the vulnerable lab server directly to the public Internet without proper isolation.**

- The server binds to `127.0.0.1` only. It rejects unexpected Host headers and cross-site requests. It is not configured for a public reverse proxy or LAN access.
- SQL injection is real, but restricted to reads over the fake products, notes, and SQLite schema. It runs in a short-lived worker with a timeout, an input limit, a result limit, and a concurrency limit. Extensions, writes, attached databases, and other SQL operations are denied.
- All people and addresses are fictional: Alice, Bob, Sarah, and `example.local` addresses. No real customer data is used.
- Only `public/` is served. The database, expected flags, and server code are not public assets. Returned data is inserted as text, not HTML.
- There are no shell commands from learner input, file uploads, command injection, admin functions, external request tools, or real authentication.
- Fixed flags and browser progress are teaching features, not tamper-proof assessments, certificates, or payment controls. Anyone with the project can read the server source. The two SQL labs share the same database by design, so a learner can discover the final note early.
- The local restrictions reduce accidental exposure; they are not a multi-user hosting sandbox. Do not put secrets or production data into the project.

The deliberately unsafe lines are clearly marked. For comparison, real applications should bind input as a value:

```js
// SECURE EXAMPLE FOR LEARNING
const products = db.prepare(
  'SELECT id, name, price FROM products WHERE hidden = 0 AND name LIKE ?'
).all(`%${searchText}%`);
```

For private orders, use a trusted, authenticated user identity and check ownership:

```js
// SECURE EXAMPLE FOR LEARNING
const order = db.prepare(
  'SELECT * FROM orders WHERE id = ? AND user_id = ?'
).get(orderId, authenticatedUser.id);
```

## Troubleshooting

- **`node` or `npm` not found:** install Node.js and reopen the terminal.
- **SQLite or `setAuthorizer` error:** check `node --version`; use Node 24.14 or newer.
- **Cannot reach the lab:** start the server and keep its terminal open.
- **Port already in use:** another copy may already be running; use it or stop it before starting a new one.
- **Progress appears missing:** use the same address (`localhost`, not `127.0.0.1`), port, and browser. Private browsing may discard progress.
- **A search fails:** this may be part of the SQL lesson. Check the quotes and use the query guide. Reset lab restores the fake data if needed.

See `VALIDATION.md` for what was tested and `NEXT-STEPS.md` for a deliberately small path beyond this MVP.

### Changing requests in the first lab
Click View order, then use Request practice to change the order number and click Send request. You can also open the local request in a new tab and edit the number in the address bar. For the profile lab, copy the Request URL from Network → Headers into a new tab before changing its user number. HTML, CSS, and browser JavaScript are public by design; expected flags and server source are not served.

## GitHub and future updates

The project is saved in the public repository https://github.com/syed-umer-dev/hacklab-mini on the `main` branch. After reviewing and committing future changes, `git push origin main` updates that same repository.

**Netlify is not configured.** This app uses a running Express server and a local SQLite database. Publishing only `public/` does not provide the API routes, and importing this repository into Netlify does not automatically convert the backend. The repository push is complete; online hosting needs a separate adaptation and testing step.

## Online Netlify edition

The repository now includes a Netlify-compatible online edition. It preserves the four challenges and learner experience while replacing public SQL execution with a controlled simulation. The local Express/SQLite edition remains available through `npm start`.

```sh
npm run build:online
npm run test:online
npm run dev:online
```

Netlify configuration lives in `netlify.toml`. Static browser files are built into ignored `dist/`, and one serverless function serves `/api/*`. The generated online pages clearly state that the SQL exercises are simulated and no real database is exposed.

The Netlify project is `hacklab-mini-micki1234`, with project ID `0ada5f3b-f59e-4333-a73e-5444ccc453da`. Connecting the GitHub repository to that project enables automatic deployment after future pushes to `main`.


## Community features (13 September 2026)

Open `/community.html` for your hacker profile and leaderboard. Complete all four exercises (both IDOR and SQLi tracks) to compete for one of 100 numbered founding badges. Download a PNG to share. Rankings use completed challenges, then the first time that total was reached; speed is personal only.

Choose your public handle once, then share `/r/your-handle`. A new browser profile earns referral credit after its first flag. Two credited invites OR joining the private launch list reserves Mission #03 early access after both tracks are finished. Three invites earn Trail Guide. Mission #03 is still in development; no emails are sent automatically.

Profiles use a browser cookie with no recovery/cross-device login. Launch emails require explicit consent and are never exposed on the board. Clearing local learning progress does not erase community records. Old localStorage completions must be replayed to earn a server-recorded rank. Fixed flags and browser identities do not prevent cheating or self-referrals from another browser.

Local records use a separate SQLite file beside the fake shop database; it must never be published. Online records use `@netlify/blobs` with conditional saves. Shared state is capped at 5,000 profiles and is an MVP, not a production-scale anti-abuse system. See START-HERE-FOR-AI.md for deployment status, privacy and operational limits.


## Cloudflare production hosting

Live site: https://hacklab-mini.hacklab-mini.workers.dev

Cloudflare Workers serves the controlled online simulation. D1 stores private community progress; vulnerable teaching queries never touch D1. Netlify automatic builds are stopped. Run `npm run dev:cloudflare` for local preview, `npm run db:cloudflare:local` to initialize the local database, and `npm run deploy:cloudflare` for an authorized deployment. D1's remote migration is `npm run db:cloudflare:remote`; use it only for an intended production migration.

Cloudflare Git build configuration: main branch, build command `npm run build:online`, deploy command `npx wrangler deploy`. New deployments use the existing D1 binding in wrangler.jsonc. Do not publish non-production branches against production D1. The original Express edition stays local.


## Creative redesign — 13 September 2026

The local “Break the assumption” design replaces the rejected homepage with ink-black / acid-lime styling, a request graphic, direct start CTA, mission rows and a real community leaderboard. Shared navigation and styling cover existing pages without changing lab routes or backend rules. 24 tests and the online build pass; Chrome checked five routes at five widths (320–1440px), start navigation and leaderboard empty/error/retry states. Populated board rendering used a browser-only fixture. Screenshots were visually reviewed. Tests used isolated temporary storage; no production deployment or records were changed. Full completion, accessibility and production checks were not repeated.
