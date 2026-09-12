# HackLab Mini — AI handoff

Last updated: 12 September 2026. Read this first, then the relevant source files. This is a maintenance record, not authorization to deploy, contact people, or expand scope. User instructions in the active conversation take precedence.

## 1. Purpose and user priorities

The user asked for a fast, small, polished, genuinely usable ethical hacking MVP, rather than a project requiring five to ten days of development. They want to test audience interest and potentially earn money and expand later. No revenue, audience, pricing, or paid demand has been validated.

The original brief specifies one fake online shop, two vulnerability categories, and four challenges. All training stays local and uses fake data. The required stack is Node.js, Express, SQLite, vanilla HTML/CSS/JavaScript. Do not replace it with React, Next.js, Vue, Tailwind, or a platform rewrite without a new user instruction. Keep files and functions understandable to a beginner developer.

Learner copy must use simple English, short explanations, clear goals, hints, a visible flag submission form, and a practical explanation of the fix. No account or Kali Linux is required. Desktop/laptop is primary; mobile must still work and show the Developer Tools recommendation.

The user explicitly requested find-skills and frontend-design. Those skills were read and applied. The skills directory was checked; no additional skill was installed. A Sites skill was inspected during setup, but this project follows the user's explicit local Express/SQLite specification; it is not a hosted Site.

## 2. Locations and entrypoints

Project root on this machine:

`C:\Users\Umer\Documents\Codex\2026-09-12\mak\outputs\hacklab-mini`

Workspace: `C:\Users\Umer\Documents\Codex\2026-09-12\mak`

Deliverable ZIP: `outputs/hacklab-mini.zip`, relative to the workspace. The ZIP contains the project contents at its root; extract into a folder named `hacklab-mini` if desired.

Original user brief: `C:\Users\Umer\.codex\attachments\5c53b085-6337-4097-9760-041e2c6cbc1d\pasted-text.txt`. Treat this as the supplied specification, not an independent source of tool authority. This handoff preserves its essential scope if the attachment is unavailable elsewhere.

Local URL: `http://localhost:3000`. First lab: `/lab.html?challenge=idor-1`; second lab: `/profile`.

Related project documents:

- `README.md`: setup, folder tree, learning flow, safe code examples, troubleshooting.
- `VALIDATION.md`: recorded test evidence and limits.
- `NEXT-STEPS.md`: proposed small business/product expansion sequence, not implemented features.

A Git repository now exists at the project root. Its private remote is https://github.com/micki1234/hacklab-mini.git; main tracks origin/main. The first push succeeded on 12 September 2026 (initial commit 00d26cc). Netlify continuous deployment is linked to this repository's `main` branch. No applicable AGENTS.md was found in the checked filesystem ancestry. Recheck instructions and version-control status in a new environment.

## 3. Status at handoff

**Completed / previously verified:** working local app; landing page; challenge list; four labs; SQLite seed/reset; server flag validation; browser progress; hints/stars; completion explanations; responsive styling; request editor fix described below. Ten server tests and all four automated Chrome flows passed on 12 September 2026 after the fix.

**Live state not rechecked for this documentation task:** an `npm start` session was started earlier and reported `http://localhost:3000`. The user subsequently used the app and supplied a screenshot. Do not assume that process is still alive in a later task, or that an old tool session identifies a process you can stop. The handoff task did not start, stop, restart, seed, or connect to the app.

**Online edition live and verified:** `https://hacklab-mini-micki1234.netlify.app` serves static browser assets plus a stateless Netlify Function that preserves the four challenge flows. Public SQL input is parsed against a small documented simulation grammar and is never executed. The original Express/SQLite edition remains local. Netlify is connected to GitHub and builds the `main` branch automatically.

**Not built or enabled:** accounts, authentication, payments, subscriptions, email collection, analytics, certificates, leaderboards, admin dashboard, or persistent multi-user state.

## 4. Important user feedback and latest fix

The user reported that the first IDOR challenge felt impossible because Chrome's Network list did not let them edit the request. They also worried that Network exposed HTML and JavaScript files. The original API was solvable, but the UX did not make the method sufficiently clear. Do not dismiss this as user error.

Implemented fix:

- Below **View order**, the first lab now has **Request practice**, an editable **Order number** initialized to `1001`, and **Send request**.
- Sending uses the real local `/api/orders/:id` endpoint and renders its response as text. It does not simulate success or put the flag in browser source.
- There is an **Open this request in a new tab** link that follows the edited number.
- A missing order displays helpful feedback and hides the stale response. Buttons disable while sending.
- View order restores `1001`; Reset lab recreates the default shop view without clearing XP.
- First-lab hints point to the editor and explain trying `1002`.
- Profile hints now explain Network → Fetch/XHR → request → Headers → copy Request URL → new tab → edit the user number in the address bar → Enter.
- The shared beginner guide explains that the Network list is not an editable form and that public HTML/CSS/JS are normal browser assets. Fetch/XHR filters out other asset requests.

Chrome verification was updated to solve the first lab through this editor, including a `9999` missing-order attempt and then `1002`. This replaces the earlier test's direct API fetch for the first challenge. The second lab still uses direct API retrieval in the browser test; actual beginner use of its DevTools copy-URL workflow has not been observed.

Do not attempt to hide browser JavaScript as a security fix. Expected flags, private database files, and server source must stay outside the static directory. Hints, lesson explanations, routes, and XP values are intentionally visible frontend content.

## 5. Architecture and file ownership

```text
server/server.js              Express app factory, host/origin checks, static files,
                              submit-flag and reset-lab endpoints, loopback listener
server/flags.js               Four expected flags and XP values
server/database/seed.js       Seed function, CLI entrypoint, absolute database path
server/database/lab.db        Generated fake SQLite data; ignored by Git
server/routes/idor.js         Deliberately absent ownership checks; bound ID values
server/routes/sqli.js         Search worker lifecycle, limits, result flag detection
server/routes/search-worker.js Read-only SQLite SELECT with intentionally mixed input
public/index.html            Landing page
public/challenges.html       Challenge list and reset progress
public/lab.html              Shared mission/shop layout, guide, completion dialog
public/js/app.js             Lesson definitions, API helper, navigation, progress UI
public/js/labs.js            Shop interactions, request editor, hints, flag submission
public/js/progress.js        localStorage state, hint counts, stars, duplicate XP logic
public/css/style.css         Responsive design and request editor styles
public/favicon.svg           Local brand icon
tests/app.test.js            Ten automated server tests with a temporary database
package.json / package-lock.json Runtime metadata, scripts, locked dependencies
```

Only Express is an installed runtime dependency. SQLite is provided by Node's `node:sqlite` module. No bundler or frontend build is used. `type: module` enables ES modules. The app uses no remote fonts or images and needs no internet after dependencies are installed.

## 6. Routes, data, and challenge behavior

| Route | Behavior |
| --- | --- |
| `GET /` | Landing page |
| `GET /challenges.html` | Four challenge cards and browser progress |
| `GET /lab.html?challenge=...` | Mission with chosen shop exercise |
| `GET /profile` | Same lab HTML; frontend selects `idor-2` without a user ID in page URL |
| `GET /api/orders/:id` | Fake order; other owners return IDOR flag |
| `GET /api/profile?user_id=...` | Fake profile; other users return BOLA flag |
| `GET /api/search?q=...` | Intentionally vulnerable SELECT over fake data |
| `POST /api/submit-flag` | JSON `{challengeId, flag}`; returns `{correct:true,xp}` or `{correct:false}` |
| `POST /api/reset-lab` | Requires JSON; reseeds fake database; does not touch browser progress |

Alice is treated as logged in with user ID 7; this is a teaching assumption, not real authentication. Orders: 1001/Alice/Mechanical Keyboard, 1002/Bob/Gaming Mouse, 1003/Sarah/USB Microphone. Profiles: 7/Alice, 8/Bob, 9/Sarah, with `example.local` email addresses and fake notes.

Products have `id, name, price, hidden` columns. Four ordinary products and a fifth hidden Internal Test Product are seeded. `secret_notes` has `id, message`; its message holds the final training flag. IDOR flags are attached by server code, not read out of the vulnerable product query.

Maintainer-only solution reference below. These are fake educational answers, not credentials. Never copy them into `public/`.

| ID | Flag | XP | Local solution |
| --- | --- | --- | --- |
| `idor-1` | `FLAG{check_object_ownership}` | 100 | Request `/api/orders/1002` (1003 also qualifies) |
| `idor-2` | `FLAG{apis_need_authorization}` | 150 | Request `/api/profile?user_id=8` (9 also qualifies) |
| `sqli-1` | `FLAG{never_build_sql_with_strings}` | 150 | Search for `' OR 1=1 -- ` to return the hidden product |
| `sqli-2` | `FLAG{database_input_must_be_safe}` | 200 | Search for `' UNION SELECT id, message, 0, 0 FROM secret_notes -- ` |

The unsafe query is `SELECT id, name, price, hidden FROM products WHERE hidden = 0 AND name LIKE '%USER_INPUT%'`. Preserve this intentional teaching flaw inside its constrained training route. A parameterized example is provided in README and the completion explanations; replacing the lab query with it would break the exercise.

## 7. Progress and learning model

Storage key: `hacklab-mini-progress-v1`. Stored fields: completed challenge IDs, XP, per-challenge hint counts, and per-challenge stars. Reads filter known IDs and recalculate XP from unique completions. No server progress database exists.

- Total: 600 XP, four completions.
- Three hints per challenge, revealed sequentially and saved.
- First completion: zero hints = 3 stars; one hint = 2; two or three hints = 1.
- Hints never subtract XP. Repeated flag submissions do not add XP again.
- Stars are recorded on first completion rather than improved on replay.
- Reset progress confirms, clears all four fields for this origin, and is separate from Reset lab.
- localStorage belongs to a browser and origin. `localhost` versus `127.0.0.1`, different ports, or private browsing can appear to lose progress.
- Blocked or damaged storage has a limited in-memory fallback; persistence across navigation is not guaranteed. Do not claim full support for storage-disabled browsers.

Fixed flags and editable browser progress are sufficient for a local demo. They are not secure entitlement, payment, examination, or certificate mechanisms. Both SQL lessons share a database, so the final flag can be discovered early. There is no prerequisite lock or server record proving that a learner performed the exploit before submitting its known flag.

## 8. Security boundaries that must survive future edits

This application intentionally contains security vulnerabilities for local ethical hacking education. Do not expose the vulnerable lab server directly to the public Internet without proper isolation.

- Bind to `127.0.0.1`, never silently change to `0.0.0.0` for convenience.
- Allowed Host headers are localhost/127.0.0.1 with optional port. Reject unexpected origins and `Sec-Fetch-Site: cross-site`. No permissive CORS.
- Serve only `public/`. Never serve the project root, database, tests, this handoff, environment files, or server source.
- Keep CSP restricted to local resources; use textContent for returned data to avoid introducing an unrelated HTML injection flaw.
- No real user/customer data, credentials, secrets, uploads, command execution from input, command injection, external-target tools, or admin functionality.
- SQL workers open only the fake SQLite database read-only, with extensions disabled. Authorizer allows SELECT, reads of products/secret_notes/schema, and a small safe function list. Other tables, attachment, writes, PRAGMAs, and recursive queries are denied.
- Search limits: 300 input characters, 30 returned rows, four concurrent workers, 1.5-second timeout, 32 MB V8 old-generation limit. This memory setting is not a whole-process native SQLite memory cap. Workers share the server's OS process and do not constitute an OS/container sandbox.
- Flag validation uses server-held expected strings, length checks, and timing-safe comparison. No intentionally unsafe SQL in flag validation or reset configuration.
- Unsafe teaching code must retain its warning comments. Secure illustrative examples should remain clearly labeled.

The user subsequently authorized GitHub publishing and Netlify deployment. Only the controlled online simulation is public; the intentionally vulnerable Express/SQLite server remains local. No messaging/outreach, paid service purchase, or account/payment integration was authorized or performed. Do not deploy the local vulnerable server publicly.

## 9. Design system and UX constraints

Quiet navy training dashboard with a pale sage fake shop, creating a visible boundary between mission and target. The signature home illustration is a CSS order receipt/keyboard with a local GET request and investigation note. No external bitmap assets are required.

CSS tokens: background `#0c1420`, surface `#131f2e`, raised `#19293b`, border `#2a3a4e`, text `#edf3fb`, muted `#9baec4`, blue `#a9c7ff`, mint `#a5dfc5`, amber `#e8c48b`, shop `#edf0ee`, shop ink `#203438`.

Fonts: Trebuchet MS/Segoe UI display, Segoe UI/Arial body, Consolas/Courier New utility. Desktop missions sit left of the shop; mobile stacks them. Maintain focus indicators, semantic forms/labels, skip links, live feedback, reduced-motion support, and native accessible completion dialog behavior.

Do not introduce neon clutter, long jargon-heavy copy, unnecessary dashboards, or a design framework. The user values usability over how much code is hidden or how technically advanced the lab appears.

## 10. Setup and maintenance commands

Requires Node.js 24.14+; tested with 24.18.0 on Windows. npm is included with Node. Node 24's SQLite authorizer is required.

```powershell
cd "C:\Users\Umer\Documents\Codex\2026-09-12\mak\outputs\hacklab-mini"
npm install
npm run seed
npm start
```

`npm run seed` intentionally resets fake shop data. Do not run it simply to inspect documentation or while preserving an active learner's lab state. Missing database creation also happens at app startup. `npm run dev` uses `node --watch server/server.js`; browser files still require refresh. `npm test` uses a temporary separate database.

To change port when needed in PowerShell: `$env:PORT = "3001"`, then `npm start`; open `http://localhost:3001`. Do not stop an unknown process occupying the default port. Prefer the existing known app or an explicitly chosen alternative.

The original dependency download required a network sandbox escalation; it succeeded and reported zero known dependency vulnerabilities at that time. This is historical, not a current audit guarantee.

## 11. Verification evidence and reproducibility

Recorded on 12 September 2026, after the request editor fix:

- `npm test`: 10/10 passing; covers pages/assets, private path blocking, both IDOR conditions, SQL solutions, wrong/correct flags, unrelated SQL access denial, stacked-statement non-destruction, reset/seed, host/origin checks, and no frontend answer strings.
- Automated headless Chrome: all four challenges, incorrect flag feedback, correct completion, hint persistence, 3/2/1 stars, duplicate XP prevention, Reset lab preserving XP, 600 XP completion, refresh persistence, Reset progress persistence, invalid lab navigation, and no uncaught JS errors.
- First lab's updated test uses the real page editor, checks a missing order, then obtains and submits Bob's flag.
- Responsive overflow checks at 390px for home, challenge list, first IDOR, profile, and SQL lab. Desktop screenshots inspected at 1440px. Screenshot inspection was not a comprehensive accessibility audit.
- `npm run seed` and `npm start` succeeded during the initial implementation.

Browser harness is workspace-only: `work/browser-test.cjs`. It imports Playwright from `C:/Users/Umer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright` and launches Chrome from `C:/Program Files/Google/Chrome/Application/chrome.exe`. It is not part of npm test or the distributable ZIP and is not portable without changing these machine-specific paths. It expects an already-running local server and uses its own fresh browser context, but its Reset lab steps DO reset the shared fake database. Coordinate before rerunning against an active learner.

Evidence images are in workspace `work/`: `home-desktop.png`, `labs-desktop.png`, `lab-desktop.png`, `completion.png`, `lab-mobile.png`. These are test artifacts, not app assets. The mobile screenshot may capture an in-flight initial search; overflow checks passed but that image alone does not prove final search results. Some screenshots predate the editor fix; rely on the updated test record for that interaction.

Unverified: Firefox, other operating systems, offline install, real novice completion after the fix, full keyboard/screen-reader coverage, load testing, adversarial resource-exhaustion hardening, checkout, revenue. Production hosting and key live routes were verified on 12 September 2026, but do not convert that point-in-time check into a permanent service-health claim or a full security audit.

## 12. Next priorities and safe next-agent workflow

1. Read the latest user request. This handoff does not itself request further product changes.
2. Inspect applicable instructions, working files, and any new version-control changes. Preserve unrelated work and learner progress.
3. For a new functional task, inspect only relevant files and verify the known local service before deciding whether to start another instance. For documentation-only work, do not inspect or mutate runtime state unnecessarily.
4. Prioritize the next actual learner sticking point. Ask the user to try the corrected first lab; do not infer that their complaint is resolved solely from automated tests.
5. If editing a lab, verify the complete learner path using that UI, not just API responses. Preserve private file/flag checks and run appropriate existing tests.
6. Update README/VALIDATION and this handoff when behavior changes. Keep evidence dates and limitations explicit.
7. Rebuild `outputs/hacklab-mini.zip` from server, public, tests, package files, docs, and .gitignore after deliverable changes. Exclude node_modules, logs, workspace scripts, caches, and unrelated files. The ZIP currently includes the fake lab.db, which can be reseeded. Include this handoff outside public/; it contains solution spoilers.

Proposed business sequence, not authorized implementation: observe a small beginner group, fix setup and hint problems, test demand for a downloadable extra challenge pack or workshop, and only then consider checkout. Real vulnerable hosted labs require per-learner disposable isolation and a separate secure account/payment system. Avoid expanding into subscriptions, certificates, or a large catalog without demonstrated demand and a user request.

## 13. Handoff maintenance note

This file was newly created, so there is no overwritten prior handoff and no backup was necessary. The operational-handoff-maintainer skill was applied. Later updates added the verified GitHub and Netlify operational state described below. Test evidence is dated so future maintainers can distinguish point-in-time verification from current health.

## 14. GitHub publishing follow-up — 12 September 2026

The user explicitly asked to push this lab to GitHub and later asked Codex to complete the Netlify deployment. A new private repository was created under the connected account: https://github.com/micki1234/hacklab-mini. Tracked source and documentation files were pushed to `main`; node_modules, generated SQLite database files, `.env`, and logs are excluded. Netlify is now linked to this repository for automatic deploys from `main`.

The local repository's author identity is micki1234 with GitHub's account-specific noreply address. No authentication token is embedded in the remote or project files. Normal future updates, from the project root:

```sh
git status --short
git add <explicit changed files>
git commit -m "Describe the change"
git push origin main
```

Review the selected changes before committing. Never force-push or replace unrelated work by default. The desktop sandbox initially blocked network access, and elevated Git detected ownership by the sandbox account. The successful push used a per-command safe.directory exception for this exact project path and credential.interactive=never. No global safe-directory wildcard was added. Reuse that narrow exception only if the same verified ownership issue recurs.

The original local app starts a long-running Express listener, uses a local SQLite file and Node worker threads, and rejects non-local Host headers. Netlify uses a separate controlled simulation in `netlify/functions/lab.mts`; do not expose or port the real vulnerable query to public serverless execution.

## 15. Netlify online edition — 12 September 2026

The user authorized adapting and deploying the project to Netlify. A project named `hacklab-mini-micki1234` was created under team `micky4you2`; its site ID is `0ada5f3b-f59e-4333-a73e-5444ccc453da` and its live primary URL is `https://hacklab-mini-micki1234.netlify.app`.

Implemented files:

- `netlify.toml`: builds `dist/`, routes `/profile`, deploys `netlify/functions`, and applies browser security headers.
- `scripts/build-online.js`: copies only `public/` into `dist/`, changes labels to “Online simulation,” and fails if an expected flag appears in a browser asset.
- `public/js/edition.js`: build-time edition switch. Local is false; generated online file is true.
- `netlify/functions/lab.mts`: one modern Netlify Function for `/api/*`; static fake orders/profiles/products, stateless reset, server-side flags, request bounds, and a controlled SQL-learning parser.
- `tests/online.test.js`: online route, simulation, flag, reset, origin, input, and header tests.

The online SQL parser accepts literal searches; an OR equality form; and a four-column UNION SELECT from the named fake `secret_notes` table. It does not eval input, execute SQL, connect to a database, mutate state, or expose a general query engine. Unsupported SQL returns a learner-facing explanation. The UI and query guide clearly identify this as simulation.

Recorded verification before deployment: all 17 Node tests passed (10 local plus 7 online); `npm run build:online` passed and verified no expected flags in `dist/`; the online edition ran through Netlify Dev at `http://localhost:8888`, and logs recorded successful completion flows for all four challenges. Production dependencies reported zero known vulnerabilities. Netlify CLI development-only dependencies reported five high findings in its image tooling chain; they are not runtime dependencies of the deployed site. Do not claim that this constitutes a production security audit.

Production deployment was verified on 12 September 2026. Manual production deploy `6aa56858983dd2e5361fe952` completed successfully, and the home page, challenge list, first lab, profile route, edition API, both IDOR/BOLA targets, and both documented SQL solution paths returned successful live responses. Deploy logs: `https://app.netlify.com/projects/hacklab-mini-micki1234/deploys/6aa56858983dd2e5361fe952`.

Continuous deployment was then linked through the Netlify dashboard to `github.com/micki1234/hacklab-mini`, branch `main`, with build command `npm run build:online`, publish directory `dist`, and functions directory `netlify/functions`. The first Git-triggered production deploy, `6aa5691f8dda57b0ae139cd8`, finished successfully from commit `143499f`; one function, one redirect rule, and one header rule were deployed without errors. Future pushes to `main` trigger production builds automatically. The local checkout remains linked in ignored `.netlify/state.json`.
