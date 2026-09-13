# Validation — 12 September 2026

Tested on Windows with Node.js 24.18.0 and headless Google Chrome. Desktop screenshots were inspected at 1440px wide; mobile layout checks used 390px. Firefox has not been tested.

## Automated server tests

`npm test`: **10 passed, 0 failed**.

- Landing, challenge, lab, profile, CSS, JS, and icon routes load.
- Server source, database, package file, and environment file are not publicly served.
- Alice's own order/profile does not return a flag; other fake owners do.
- Ordinary product search hides the internal row; a changed SQL condition reveals it.
- A UNION query returns the flag from the fake notes table.
- Wrong flags fail; all four correct flags return their assigned XP.
- Invalid challenge IDs and malformed ID inputs are handled.
- Extension loading and access to unrelated tables are denied; a stacked destructive statement does not remove products.
- Reset and reseeding restore fake data.
- Unexpected Host headers, external origins, and cross-site requests are rejected.
- None of the valid flag answers appears in the public frontend files.

## Browser checks performed

An automated Chrome session completed all four labs through their real UI and local API responses:

- Home → challenge list → lab navigation.
- Order view and automatic profile request.
- Both SQL solutions entered through the search form.
- Wrong flag feedback followed by correct flag completion for every lab.
- Three-, two-, and one-star results based on hint usage.
- Hints remain revealed after refresh.
- Repeated submission does not award XP again.
- Reset lab preserves earned XP for all four labs.
- 600 XP and 4/4 completion remain after refresh.
- Reset progress returns to zero and stays reset after refresh.
- No horizontal overflow on home, challenge list, order, profile, or SQL lab at 390px.
- Invalid lab links offer a working return route.
- No uncaught browser JavaScript errors during these flows.

`npm run seed` and `npm start` were also run successfully. Dependency installation reported zero known vulnerabilities at install time. This is functional MVP validation, not a production security certification or a beginner user study.

## Request editor follow-up
The first IDOR lab now has an editable order number and Send request button. Chrome testing completed this lab entirely through the page: missing order feedback, changing 1001 to 1002, reading the returned flag, and submitting it. All ten server tests and all four browser flows passed again. The profile hints now explain copying the Request URL into a new tab.


## 13 September 2026 — community update

22 tests pass: 17 existing plus 5 community tests covering valid/invalid captures, prerequisites, replay idempotency, referrals, unique handles, private email projection, consent, early access, first-100 cutoff, local persistence, and racing conditional writes. The online race test uses a fake store, not production Netlify Blobs.

Online assets build successfully and retain the expected-flag leak check. Headless Chrome verified all four captures, rank display, handle save, founding badge PNG download, launch consent/reservation and refresh persistence with an isolated temporary database. No page errors; no horizontal overflow at 390px across home, labs, community and first challenge. Desktop/mobile community screenshots inspected. Actual online storage, production deployment, full accessibility and anti-abuse/load testing remain unverified. No production records, outreach or deployment were performed.


## Cloudflare migration — 13 September 2026

24 Node tests pass, including Worker root/profile/referral routing, security headers, simulation, D1 compare-and-swap concurrency, founding uniqueness and private consent projection. Wrangler dry-run and local/remote schema initialization passed. The local Cloudflare browser flow passed all captures and badge/launch behavior before detecting a root-page 404; that routing issue was fixed and covered by a regression test and HTTP checks. Production Worker version a93e32bc-5d9c-472f-a1bd-d4dc558346f6 is live at https://hacklab-mini.hacklab-mini.workers.dev. Read-only production route and community endpoint checks pass. No production completion test profiles or launch emails were added. Netlify automatic builds are verified stopped; Cloudflare Git integration status is tracked in the handoff.


## Creative redesign — 13 September 2026

The local “Break the assumption” design replaces the rejected homepage with ink-black / acid-lime styling, a request graphic, direct start CTA, mission rows and a real community leaderboard. Shared navigation and styling cover existing pages without changing lab routes or backend rules. 24 tests and the online build pass; Chrome checked five routes at five widths (320–1440px), start navigation and leaderboard empty/error/retry states. Populated board rendering used a browser-only fixture. Screenshots were visually reviewed. Tests used isolated temporary storage; no production deployment or records were changed. Full completion, accessibility and production checks were not repeated.
