# HackLab Mini — AI handoff

Last updated: 13 September 2026. Read this file and the active user request before editing. This is a maintenance record, not permission to deploy, contact people, or expand scope. Active user instructions take precedence.

## Current state and next action

**Implemented and verified locally (13 September):** the four original exercises, a persistent community leaderboard, first-solvers view, first-100 founding badges with PNG download, credited referrals, a three-invite Trail Guide badge, and Mission #03 early-access reservation through two credited invites OR explicit launch-list consent. The current local visual layer is the ink-black / acid-lime redesign described below.

**Cloudflare migration (13 September):** the user explicitly requested Cloudflare hosting and disabling Netlify. Cloudflare OAuth login succeeded. The controlled online edition is live at https://hacklab-mini.hacklab-mini.workers.dev, Worker version a93e32bc-5d9c-472f-a1bd-d4dc558346f6. Home, community, profile, edition API, referral redirect and the production community read endpoint returned HTTP 200. Netlify's build_settings.stop_builds=true was independently read back from the API. The old Netlify site was not deleted. Cloudflare migration commit 914bd2d is pushed to origin/main. The user approved installing Cloudflare Workers and Pages for ONLY micki1234/hacklab-mini. GitHub installation is waiting at Confirm access / Verify via email; the user must finish identity verification in the browser. Automatic Cloudflare builds are NOT yet connected. After verification, complete the connection with main, build npm run build:online and deploy npx wrangler deploy; keep non-production branch builds disabled. Do not claim automatic deployment until the connection and first Git build are verified. No paid plan, purchase, launch email or other outreach occurred.

**Latest request / scope:** the user rejected the saved design and authorized an original redesign with creative-web-director, then said “Go Creative.” The homepage and shared stylesheet were replaced locally. No push, deployment, cloud connection, or outreach occurred. Cloud status below remains historical.

**Frontend redesign — implemented locally, 13 September:** “Break the assumption” replaces the shop hero and prior fieldbook design with ink-black / acid-lime styling, an intercepted-request graphic, direct start CTA, two mission rows, and a real-data leaderboard rail. Shared styling extends to labs and community. public/css/direction.css is the design layer; public/js/home.js retains community loading, empty/error/retry handling and safe text rendering. /profile remains the BOLA route; Profile navigation opens /community.html#hacker-profile. The rejected screenshot is not the target design.

**Outstanding work:** GitHub's Confirm access / email verification was the last observed installation gate. Approval already covers the Cloudflare app for ONLY `micki1234/hacklab-mini`; do not ask for that same repository permission again or broaden installation access. Automatic deployment remains unverified and unconnected in the recorded state. The redesign is locally implemented and remains unpublished. Resume the cloud connection when requested. Use isolated local D1 storage for full completion tests. Review abuse controls and retention before broad launch. Sending launch emails requires explicit authorization and a separately implemented sending/unsubscribe workflow.

Project: `D:\projects\hacklab-mini`. Entry points: `/`, `/challenges.html`, `/community.html`, `/lab.html?challenge=idor-1`, and `/profile` (the original BOLA exercise, NOT the hacker profile). Hacker profiles are on `/community.html`. `/r/:handle` opens that page and captures referral attribution.

## Product and stack constraints

Keep Node.js 24.14+, Express, built-in SQLite, vanilla HTML/CSS/JavaScript, and the controlled online simulation. Cloudflare Workers + D1 is now the production target; Netlify is a disabled legacy adapter. Do not replace the stack with a framework without user instruction. Beginners need simple goals, visible flag forms, hints and fix explanations. Keep all four exercises: two IDOR/BOLA and two SQLi challenges. The user's “both labs” is implemented as both complete tracks (all four exercises); Mission #03 is the future third track, not a replacement for existing challenge 03.

No Kali Linux or account signup is required. Desktop is primary; preserve mobile access and Developer Tools guidance. Do not claim validated revenue, demand, pricing, novice usability, or secure certification.

## Cloudflare deployment and storage

- Account ID: `dd435177caa14bc531a389314525c013`; free Worker `hacklab-mini`; workers.dev subdomain `hacklab-mini.workers.dev`.
- D1 database `hacklab-community`, ID `cc369508-4f68-4955-a060-8f2a17b6fcf7`, binding `DB`. Migration `cloudflare/migrations/0001_community.sql` was applied remotely to the new database. No old Netlify data was migrated; the blocked feature deployment had no verified production community records.
- `wrangler.jsonc` defines Worker entrypoint `cloudflare/worker.js`, local-only public asset directory `dist`, nodejs_compat and tested compatibility date 2026-09-11. The 2026-09-13 date was rejected by the installed runtime, so do not advance it without testing.
- `server/online-lab.mts` is the shared controlled training handler. Both Netlify and Cloudflare call it. Real vulnerable Express/SQLite code is not bundled or exposed.
- `cloudflare/community.js` adapts the existing community service to bound, parameterized D1 queries. The singleton JSON record retains the MVP's 5,000-profile cap, adds a 1.5 MB serialized-state ceiling and uses revision-conditional updates with at most eight retries. This is small-MVP storage, not a normalized, high-throughput database design. D1 row revisions protect badge assignment from racing writes.
- `cloudflare/worker.js` maps `/` to index.html and `/profile` to lab.html, redirects `/r/:handle`, forwards `/api/*` to the simulation/community handler and preserves security headers. Its asset binding serves only the generated public files. SQL challenge input is never sent to D1.
- Commands: `npm run dev:cloudflare`, `npm run deploy:cloudflare`, `npm run db:cloudflare:local`, and `npm run db:cloudflare:remote`. Remote migration/deployment commands mutate production and require task authorization. Never apply local test cleanup remotely.
- Wrangler OAuth credentials are maintained by the official CLI outside the project; never print or commit them. `.wrangler/`, `.dev.vars*`, databases and dated handoff backups are ignored.
- Verification: 24 Node tests passed, adding Worker routing/security tests and D1 conditional-write concurrency tests. Wrangler local migration and deployment packaging passed. Local Cloudflare browser flow reached all four captures, founding badge download and launch reservation; it then caught a root-page 404, which was corrected and checked with HTTP and a routing regression test. Live production read checks passed without adding test captures, founding numbers or emails.
- Netlify site ID `0ada5f3b-f59e-4333-a73e-5444ccc453da` is retained with automatic builds stopped. Prior commit 5b96a19 reached GitHub; its Netlify deployment 6aa5b09b8d4064000807b7b1 was skipped for account credit usage exceeded. Do not re-enable Netlify or change billing as a workaround without a new request.

## How names and progress are saved

The site does have a backend: the Cloudflare Worker handles community API requests and Cloudflare D1 persists public names, validated captures, ranks, founding numbers, referrals and private launch-list consent. Hosting static frontend files does not make the whole application backend-free. The browser's HttpOnly cookie identifies its saved community record; the cookie stores the random identity token, not all progress. Local XP, hints and stars are separately saved in localStorage. Refreshing in the same browser preserves these records when storage is available. Clearing cookies loses access to the anonymous community identity; clearing localStorage loses the local learning record. A different browser/device does not automatically recover either. Moving from the Netlify origin to Cloudflare does not transfer browser cookies/localStorage, and no old Netlify community data was migrated. There is no account login or recovery system.

## Community architecture and rules

- `server/community.js`: shared server-side flag checks, first-capture timestamps, personal elapsed time, rankings, referrals, badge assignment, private launch-list consent and response projection.
- `server/community-local.js`: transactional SQLite adapter. Its database is `<lab database path>.community.db`; it is separate from fake-shop resets and outside public/. Never expose this database or include it in a distributable archive.
- `netlify/functions/_shared/community.mjs`: site-scoped Netlify Blobs store `hacklab-community-v1`, key `state`, strong reads, conditional writes, bounded retries and a nonempty ETag save confirmation. The function imports this through `lab.mts`; the intentionally vulnerable SQL is never used for community records.
- `public/community.html`, `public/js/community.js`: public board, browser profile, invite link/copy, credential PNG export, and consent form. `public/js/labs.js` starts a session and submits community captures; if community session startup is unavailable it preserves the original practice-only submission and clearly states that rank was not recorded.
- `tests/community.test.js`: validation, replay, referral credit, privacy, consent/eligibility, 100-place cutoff, persistence, and concurrent conditional-save coverage.

Identity uses a random 24-byte HttpOnly SameSite=Lax cookie, Secure on HTTPS, with one-year expiry. Only its SHA-256 hash is stored. Random public handles can be changed once to a unique 3–24-character lowercase handle. Existing referral relationships are updated on that rename. Links using the former generated handle are not aliases: choose a handle before sharing. A custom handle is permanent.

Rank by unique server-validated completed challenges descending, then the time the player reached that total ascending; handle is a deterministic final tie-breaker. Personal elapsed time starts at the first server-recorded opening and includes time away. Repeat solves retain the first time and do not award extra XP, referral credit or badges. First-solvers shows one earliest recorded solver per exercise. The board displays up to 100 rows; personal rank uses all ranked players.

Founding Hacker #001–#100 is assigned atomically when all four challenges are recorded. Replay never renumbers it. The 101st finisher can still rank but gets no founding number. Export is a locally generated 1200×800 PNG, with no external image service or automatic social posting.

A referral is captured only when a new browser profile is first created via a valid existing handle. It counts after that profile's first valid flag. Repeated visits and repeated completions add no credit. Two credited invites plus all four challenges reserve Mission #03 early access; three credited invites earn Trail Guide. Launch-list signup is the alternative after completing all four challenges, requiring an email and affirmative checkbox consent. Email and consent timestamp are stored privately, never returned by public/profile APIs. No launch messages are sent and Mission #03 is not playable.

### Current limitations

- Browser identity is not verified personhood: clearing cookies or using another browser creates another identity; no login, recovery or cross-device syncing exists. Do not claim prevention of self-referrals across browsers, bots, Sybil attacks or fixed-flag sharing.
- Fixed teaching flags validate an answer, not proof that the exploit was performed. This is a casual community board, not a secure examination or paid entitlement system.
- Original localStorage XP/hints/stars remain separate from shared community records. Old completions are not imported as trusted captures; replay to record them. Reset progress clears local learning progress only, and Reset lab only restores fake shop data. Neither erases community progress, launch consent, or founding number.
- Storage is a bounded MVP: at most 5,000 registered profiles in one state object. It has no per-IP rate limit, moderation, email verification, retention/deletion UI, or production-scale load test. Online transactions have bounded contention retries; do not claim database-scale throughput. Review site-scoped storage separation before using deploy previews with real production data.
- Storage-disabled/cookie-disabled browsers have limited practice behavior. Email delivery, unsubscribe processing, authentication, payments and Mission #03 content are not implemented.

## Safety boundaries (preserved)


This application intentionally contains security vulnerabilities for local ethical hacking education. Do not expose the vulnerable lab server directly to the public Internet without proper isolation.

- Bind to `127.0.0.1`, never silently change to `0.0.0.0` for convenience.
- Allowed Host headers are localhost/127.0.0.1 with optional port. Reject unexpected origins and `Sec-Fetch-Site: cross-site`. No permissive CORS.
- Serve only `public/`. Never serve the project root, database, tests, this handoff, environment files, or server source.
- Keep CSP restricted to local resources; use textContent for returned data to avoid introducing an unrelated HTML injection flaw.
- No real user/customer data, credentials, secrets, uploads, command execution from input, command injection, external-target tools, or admin functionality in the vulnerable training shop. The active request authorizes separate private launch-list email collection with consent; never make that data available to lab queries.
- SQL workers open only the fake SQLite database read-only, with extensions disabled. Authorizer allows SELECT, reads of products/secret_notes/schema, and a small safe function list. Other tables, attachment, writes, PRAGMAs, and recursive queries are denied.
- Search limits: 300 input characters, 30 returned rows, four concurrent workers, 1.5-second timeout, 32 MB V8 old-generation limit. This memory setting is not a whole-process native SQLite memory cap. Workers share the server's OS process and do not constitute an OS/container sandbox.
- Flag validation uses server-held expected strings, length checks, and timing-safe comparison. No intentionally unsafe SQL in flag validation or reset configuration.
- Unsafe teaching code must retain its warning comments. Secure illustrative examples should remain clearly labeled.

The user subsequently authorized GitHub publishing and Netlify deployment. Only the controlled online simulation is public; the intentionally vulnerable Express/SQLite server remains local. No messaging/outreach, paid service purchase, or account/payment integration was authorized or performed. Do not deploy the local vulnerable server publicly.


## Learner feedback that must survive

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


## Lab routes, fake data and maintainer-only solutions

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


## Local learning progress

Storage key: `hacklab-mini-progress-v1`. Stored fields: completed challenge IDs, XP, per-challenge hint counts, and per-challenge stars. Reads filter known IDs and recalculate XP from unique completions. This remains the learning-only record; community captures use a separate server record described above.

- Total: 600 XP, four completions.
- Three hints per challenge, revealed sequentially and saved.
- First completion: zero hints = 3 stars; one hint = 2; two or three hints = 1.
- Hints never subtract XP. Repeated flag submissions do not add XP again.
- Stars are recorded on first completion rather than improved on replay.
- Reset progress confirms, clears all four fields for this origin, and is separate from Reset lab.
- localStorage belongs to a browser and origin. `localhost` versus `127.0.0.1`, different ports, or private browsing can appear to lose progress.
- Blocked or damaged storage has a limited in-memory fallback; persistence across navigation is not guaranteed. Do not claim full support for storage-disabled browsers.

Fixed flags and editable browser progress are sufficient for a local demo. They are not secure entitlement, payment, examination, or certificate mechanisms. Both SQL lessons share a database, so the final flag can be discovered early. There is no prerequisite lock or server record proving that a learner performed the exploit before submitting its known flag.


## Design system

Local design: ink-black #101311, surface #191e1a, warm white #f1f3e9, muted #adb5ab and acid lime #c5f36b. Lime identifies primary actions and the intercepted-request graphic. Open mission rows and a ranking rail replace the shop hero and paper pass. The working fake shop stays light. Display: Bahnschrift/Arial Narrow/Segoe UI; body: Segoe UI/Arial; utility: Consolas/Courier New. No external fonts or added dependencies. Preserve focus, labels, live feedback, textContent, native dialog, mobile layout and reduced motion. Downloaded badge artwork retains its existing export palette.

## Setup and maintenance

Requires Node.js 24.14+; tested with 24.18.0 on Windows. npm is included with Node. Node 24's SQLite authorizer is required.

```powershell
cd "D:\projects\hacklab-mini"
npm install
npm run seed
npm start
```

`npm run seed` intentionally resets fake shop data. Do not run it simply to inspect documentation or while preserving an active learner's lab state. Missing database creation also happens at app startup. `npm run dev` uses `node --watch server/server.js`; browser files still require refresh. `npm test` uses a temporary separate database.

To change port when needed in PowerShell: `$env:PORT = "3001"`, then `npm start`; open `http://localhost:3001`. Do not stop an unknown process occupying the default port. Prefer the existing known app or an explicitly chosen alternative.

The original dependency download required a network sandbox escalation; it succeeded and reported zero known dependency vulnerabilities at that time. This is historical, not a current audit guarantee.


## Verification and reproducibility

Latest recorded run, 13 September 2026: 24 Node tests passed (10 local server, seven online simulation, five community and two Cloudflare tests). The earlier pre-migration run passed 22 tests; the two added tests cover Worker routing/security and D1 conditional-write concurrency. The 24 tests and online asset build were rerun successfully for the redesign. Chrome checked five routes at 320, 390, 768, 1024 and 1440px with no horizontal overflow or page errors, plus start navigation and leaderboard empty/error/retry states. Populated rendering used a browser-only fixture. Desktop/mobile home screenshots were inspected. All redesign browser records used an isolated temporary SQLite database. The following full completion evidence is from the earlier feature verification, not a new full completion run. The conditional-write test uses a racing fake store; it verifies retry logic, not live Netlify storage. Online asset build passed with no expected flags in dist/. The Netlify function also bundled successfully with esbuild; a sandbox directory-read restriction required an approved local packaging check. Headless Chrome used a separate temporary database and fresh browser context: four correct captures (first IDOR through the request editor; profile through API retrieval; both SQL challenges through search UI), personal rank in the completion dialog, handle save, founding #001, PNG download, launch consent and reservation, reload persistence, and zero uncaught page errors. Home/labs/community/first lab had no horizontal overflow at 390px. Desktop and mobile community screenshots were inspected. This is not a complete accessibility audit.

Browser harness and screenshots are in the active workspace `work/`; no test profiles or emails were written to the project database or production. Original 12 September evidence: 17 tests; all four Chrome flows, hints/stars/XP/reset behavior, private asset checks, missing-order UX, host/origin checks, and controlled online simulation. Firefox, other OSes, actual beginner DevTools usability, full keyboard/screen-reader coverage, load testing, resource-exhaustion hardening, checkout and revenue remain unverified. Historical dependency audit findings were zero production and five high development-only Netlify image-tooling findings; do not treat those as a current security audit.

## GitHub and online deployment history

Private repository: https://github.com/micki1234/hacklab-mini.git. Local main tracks origin/main. Earlier baseline: eec45e8 (Update local project path). The redesign began with uncommitted handoff, four HTML pages, direction.css and home.js changes; existing functionality and unrelated edits were preserved. Initial commit 00d26cc was pushed 12 September. The repository uses micki1234's noreply identity; no token is embedded in the remote or files.

Netlify project `hacklab-mini-micki1234`, team `micky4you2`, site ID `0ada5f3b-f59e-4333-a73e-5444ccc453da`. Historical primary URL: https://hacklab-mini-micki1234.netlify.app. Manual deployment 6aa56858983dd2e5361fe952 and Git-triggered deployment 6aa5691f8dda57b0ae139cd8 (143499f) succeeded on 12 September 2026. Home, labs, profile, edition API, IDOR/BOLA and both simulated SQL paths were checked then. Those observations are not present service-health claims.

The disabled legacy Netlify configuration builds main with `npm run build:online`, publishes dist and deploys netlify/functions. Only public/ is copied by scripts/build-online.js; flag scanning must remain. Local .netlify/state.json is ignored. Public SQL is parsed against a limited grammar, never executed. Original online reset remains stateless for the fake shop; community persistence is separate.

Prior user authorization covered GitHub publishing and Netlify deployment of the controlled simulation only. It did not authorize publishing the vulnerable Express server, outreach, paid purchases, accounts or payments. The initial implementation phase did not push or deploy; subsequent authorized work pushed the features, then migrated the online simulation to Cloudflare and stopped Netlify builds. Automatic Cloudflare Git builds remain pending as recorded above. Review changes before future publishing. Never force-push or overwrite unrelated work. If Git reports dubious ownership, the verified narrow workaround is `git -c safe.directory=D:/projects/hacklab-mini ...`; never add a global wildcard. Prior network pushes used credential.interactive=never and a sandbox escalation.

## Safe next-agent workflow

1. Read the active user request, this handoff and applicable AGENTS.md; inspect version-control status and preserve unrelated edits. No applicable AGENTS.md was found in this task's checked ancestry/project.
2. Keep implementation, enabled configuration, local verification and production verification distinct. Do not assume an old local process is still running; inspect a known service before starting one. Never stop an unknown process. Documentation-only work must not seed, connect, start, stop, deploy or mutate runtime state.
3. Test edited learner paths through the UI and preserve server/private-file checks. Use separate temporary databases; never reset an active learner's shop to run a test. Do not print private community data or secrets.
4. For online changes, validate function packaging, referral routing, cookies and real storage in an isolated environment. Do not send launch emails without explicit authorization; building collection does not authorize outreach.
5. Update README, VALIDATION and this record with dates and concrete limits. Before replacing this handoff, preserve a unique adjacent backup or a clearly recoverable version-control copy under project instructions.
6. Rebuild the source ZIP excluding node_modules, .git, .netlify, dist, logs, generated databases, private community data and backups. Do not use an obsolete ZIP as the current source.

## Handoff maintenance record

The operational-handoff-maintainer skill was applied. The full handoff was reread and a unique adjacent backup was created before this update. The latest pass records the authorized redesign and fresh local verification; safety, consent, outreach restrictions and historical deployment evidence remain. README and VALIDATION received dated redesign notes. Updated screenshots and a source ZIP are in the current Codex outputs directory. No production state was rechecked.
