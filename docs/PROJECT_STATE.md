# Project State

_Last updated: 2026-11-28. ALL BUILD PHASES (0-8) ARE DONE. The sections below the line "History" are older phase notes and may contain statements that were true then; this section is the current truth._

## CURRENT STATE (Phase 8 done, awaiting the user review)
- **Built:** 238 lessons, 767 exercises, 237 quizzes, 104 planted defects in the practice app, Interview Centre (192 questions, 4 mocks, 5 round lessons, readiness gates), Knowledge Library (66 entries), Skill Mastery Tracker (7 views), 10 projects. See docs/FINAL_REPORT.md for the full list, the real test results and the honest limits.
- **Verified in Phase 8 (real runs):** all 562 node-mode exercises (1,485 checks) and all 205 Playwright-mode exercises (798 checks) through the real runner; 1,933 unit/content/web/practice-app/security/interview tests; 19 end-to-end tests; readability 0 debt (1,339 files); typecheck, lint, build clean. An independent subtopic audit, a fact check and a security review were done and their findings fixed.
- **Fixed in Phase 8:** about 50 thin or missing sub-items (16 new lessons, new concepts in existing lessons, 30 lead-level interview questions); 4 wrong and 3 imprecise factual claims; DNS-rebinding exposure of the loopback API (Host/Origin guard); stack-trace leaks; backup size cap; attempt-before-reveal now enforced on the server; one flaky debug starter; stale tests updated to the finished app (outline test is now stricter: no chapter may be left unbuilt).
- **Open items for the user:** (1) a hands-on review of the finished app in a browser (npm start, http://127.0.0.1:4310); (2) optional later extensions that the plan excludes or defers: axe, BDD/Cucumber, a multi-file framework runner, real cross-browser runs; (3) some interview questions use umbrella skill ids with no mastery entry, so their revision flag never fires (low impact).
- **Running app:** see the end of docs/FINAL_REPORT.md. Stop processes by exact PID only.
- **How to resume:** git log --oneline; read this section; run npm start.

## History (older notes)

## PHASE 7 BUILT (2026-11-28) - awaiting user review; Phase 8 (hardening and the full test run) not started
- **Delivered:** Interview Centre (162 questions over 15 areas and 4 bands, 107 choice and open; attempt-before-reveal enforced by the server; open answers are self-rated and labelled so), 4 timed mock interviews (junior to lead; questions + a coding/debug round + a verbal explanation), 5 `iv-` round lessons (15 exercises), weak-area tracking with new questions, readiness gates r01-r13 and graduation evidence g01-g12 with exact missing evidence and a no-job-guarantee disclaimer; Knowledge Library (66 entries in 7 collections, searchable). Interview results never raise mastery or give XP; weak areas can flag a skill for revision. Totals now **220 lessons, 718 exercises, 219 quizzes**.
- **Verified:** authors ran all 15 round exercises through the real runner; lead: content guards 1339/1340 (only the known outline test), web+mastery+persistence+engagement+interview+practice-app 456/456, readability 0 debt over 1239 files (scan now also covers interview/ and library/), typecheck, lint, build clean, real-content loaders accept 162 questions, 4 mocks, 66 library entries. NOT done: browser check of the new pages, e2e, full unit suite, fact-check pass on Playwright/Git claims in questions and library entries that authors checked from memory.
- **Known open items:** (1) outline.test.ts still red, waiting for the user to approve removing its toBeGreaterThan(0) line; (2) open questions from iq-c and iq-d share one generic explanation line; (3) some questions use umbrella skill ids with no mastery entry, so their revision flag never fires; (4) section id interview-centre is not in structure.json (works through the id prefix iv-).
- **Next:** Phase 8: full lint, typecheck, unit, content, e2e runs; /security-review; loopback and cleanup checks; final docs and report.

## PHASE 6 BUILT (2026-11-28) - awaiting user review; Phase 7 not started
- **Delivered in Phase 6:** Stage 16 CI/CD (8 lessons), Stages 20-23 (16 lessons), Projects: p03 e-commerce (3), p06 bank (2), p07 CRM (2), p08 insurance (2), p09 framework (3), p10 capstone (4) = 16 project lessons, 67 exercises. Totals now **215 lessons, 703 exercises, 214 quizzes**. The banking and insurance APIs deferred from Phase 4 are built; `s18-api-projects` text and quiz q4 rewritten.
- **Practice app:** now 104 planted defects. New apps: Quality lab, bank, insurance, CRM, shop extensions (contracts in docs/LAB_CONTRACT_{QUALITY,BANK,INSURANCE,CRM,SHOP_EXT}.md).
- **UI:** Projects & Capstone menu entry now lists the projects (SectionPage ProjectsSection). Project lessons have ids p03-..p10- (guard exempts them from the separate debug-mission rule).
- **KNOWN RED TEST (waiting on the user):** tests/content/outline.test.ts "unbuilt chapters are explicit (planned)" asserts at least one planned chapter; there are now none. Proposed fix: remove only that `toBeGreaterThan(0)` line. The assistant was blocked from editing it and did not work around the block.
- **Verified:** authors ran every new exercise through the real runner (all passed); lead: content guards 1303/1304 (the outline test above), practice-app 247/247, web 74/74, readability 0 debt, typecheck and lint clean. NOT run: full unit suite, e2e, lead re-run of the new Playwright exercises (user: test after the full build).
- **Honest limits:** one learner file per exercise, so projects are built milestone by milestone, not as a multi-file repo; Chromium only; no real CI; rubric-style tasks are checklist-scored (structure and facts), they cannot judge writing.
- **Next:** Phase 7 (Interview Centre: question bank, mock interviews, readiness gates, Knowledge Library, final assessments), then Phase 8 hardening and the full test run.

## STAGES 20-23 BUILT (2026-11-28, Phase 6 part 2)
- **Delivered:** 16 lessons, 39 exercises, 16 quizzes. Totals now **199 lessons, 648 exercises, 198 quizzes**. Stage 20: 5 lessons (4 hands-on, 1 content). Stage 21: accessibility 2, compatibility/i18n/visual 3 (all hands-on, JS+TS), security 2 (content). Stage 22: 2 (content). Stage 23: 2 hands-on.
- **Practice app grew first:** Quality lab (`src/practice-app/labs/quality-lab.ts`, contract `docs/LAB_CONTRACT_QUALITY.md`): a11y-form, i18n, responsive, visual pages with 12 new mutants (69 in total).
- **Rubric-style tasks are checklist-scored, not judged:** planted problem ids, numbers, ordering and evidence in structured objects. The lessons say the academy cannot judge writing quality.
- **Verified:** exercises by their authors through the real runner (Stage 20/23 36/36; a11y 24/24; compat 36/36); content guards 1208/1208; practice-app 169/169; web, engagement, mastery, persistence 150/150; readability 0 debt; typecheck, lint clean. Full unit, e2e and a lead re-run of the new Playwright exercises NOT done (testing comes after the build).
- **Honest limits:** only Chromium runs; real toHaveScreenshot baselines, axe, k6 and Docker are taught, not run. s22 and security lessons have no exercises (content depth).
- **Still to build:** banking and insurance API projects, e-commerce framework project and capstone (rest of Phase 6), then Phase 7 (Interview Centre, Knowledge Library, final assessments).

## STAGE 16 CI/CD AND YAML BUILT (2026-11-28, Phase 6 part 1)
- **Delivered:** 8 lessons, 11 exercises (JS and TS), 8 quizzes. 5 hands-on (yaml-basics, gha-workflow-basics, gha-practical-outcome, gha-scale-matrix-shard, gha-flaky-secrets), 3 content (ci-concepts, other-ci-docker-linux, docker-linux-essentials). YAML is checked by parsing with the `yaml` package (new devDependency). No real pipeline runs; lessons say so.
- **Verified:** 52/52 Stage 16 exercise checks via the real runner; content guards 1112/1112; readability 0 debt; typecheck, lint clean. Full unit and e2e suites NOT re-run (user: test after the whole build).
- **Fixed on integration:** a backtick glitch in 8 exercise texts; added a debug mission to gha-practical-outcome (guard needs one).
- **Next (rest of Phase 6):** Stages 20-23 (strategy, accessibility/compat/i18n/security, performance, communication), banking and insurance API projects, e-commerce framework project; then Phase 7.

## PHASE 5 BUILT (2026-11-27), awaiting the user review
**User decision (2026-11-27): finish the whole BUILD first (Phase 5, then rest of Phase 6 incl. Stage 16 CI/CD, then Phase 7); heavy testing after. Phase 4 text-only subtopics stay as documented (no extra work).**
- **Delivered:** Skill Mastery Tracker: 7 views (Readiness, JS vs TS, UI matrix, API and network, Framework/debug/projects, Interview, Revision queue), per-skill "Why this state?" box (evidence, next step, disclaimer), stale flag, "no lesson yet" labels, link to export/import in Settings. Engine adds evidence, next, stale fields (schemas.ts SkillStatus, all optional).
- **Verified:** mastery engine tests (3 new), tests/mastery+persistence 42/42, web+engagement 108/108, typecheck, lint, build clean. No browser check done yet.
- **Next:** Phase 6 remainder starting with Stage 16 CI/CD (4 topics, no lessons yet), then Stages 20-23, projects, banking/insurance APIs; then Phase 7.

_Last updated: 2026-11-27, Phase 4 built and TENTATIVELY APPROVED by the user; Phase 5 not started (user: later)._

## PHASE 4 BUILT (2026-11-27), TENTATIVELY APPROVED BY THE USER
**User decision (2026-11-27): Phase 4 tentatively approved; Phase 5 (Skill Mastery Tracker) will be done later. Do NOT start Phase 5 until the user says so. Fix any Phase 4 review feedback first (open items below).**
- **Delivered:** 27 lessons, 81 exercises, 27 quizzes (JS and TS). Totals now **175 lessons, 600 exercises, 174 quizzes**. Stage 8 Interactive Elements Lab: 13 lessons (12 topics; dialogs split in 2). Stage 18 API Testing Academy: 7. Stage 19 Network Mocking Lab: 7 (WebSocket/service worker/CORS split in 2). All hands-on.
- **Practice app grew first:** `src/practice-app/labs/{elements-a,elements-b,api-lab,network-lab}.ts` (LabModule interface), 22 lab pages, REST API under /api/v1 (tickets), network scenario pages, WebSocket and SSE, 46 new mutants (57 in total). Contracts: `docs/LAB_CONTRACT_{ELEMENTS_A,ELEMENTS_B,API,NETWORK}.md`. Lab index: /lab.html.
- **Verified:** see TEST_STATUS (Phase 4): 318/318 new exercise checks on a quiet machine, guards 1059, unit suite green after fixing one stale count, e2e green after fixing one test that expected an unbuilt section. Also fixed a Phase 3 regression found by the re-run: `s04-cookies-storage-inspect` (login now sets a cookie).
- **User decision (2026-11-27):** banking and insurance API projects are deferred to Phase 6 (lesson keeps its "coming later" label; see traceability section P). The user chose to KEEP all ASCII diagrams unchanged. Both Phase 4 open items are closed. The user's order: Phase 5 now, then continue in sequence (rest of Phase 6 incl. Stage 16 CI/CD, then Phase 7).
- **Honest limits:** see REQUIREMENTS_TRACEABILITY section P (cross-origin frames, canvas pixels, several widget and mocking sub-ideas are text and quiz only). Playwright runs take 20-60 s; the runner's 45 s tsc limit can give false "tsc timed out" results when the machine is loaded (validate on a quiet machine).
- **Open user feedback (2026-11-27):** the user said there are "a lot of mermaid diagrams". No Mermaid is used: lessons use plain ASCII `diagram` fences (33 in Phase 4, 22 in Stage 7). Offered to reduce them to flows only; waiting for the user's answer before changing anything.
- **Running app:** `npm start` was started for the review (PID 32208 at the time; stop by exact PID only; check `netstat -ano | grep 4310`).
- **Next:** the user reviews in the browser (`npm start`, http://127.0.0.1:4310). Phase 5 (Skill Mastery Tracker) starts only on explicit approval. No new features before then.

## Previous phase status

**Phase 3 is COMPLETE and APPROVED by the user (2026-11-23, after a high-level browser check). Phase 4 (Interactive Elements Lab, API Testing Academy, Network Mocking Lab) has NOT been started; the user said it will not start today. Start it only when the user says to continue.**

## PHASE 4 KICKOFF (when the user says "start phase 4")
**Scope (25 topics):** Stage 8 Interactive Elements Lab (12): dropdowns/autocomplete, calendars/date pickers, frames/iframes, dialogs/modals/tabs, forms/inputs, file operations, tables/grids, menus/widgets, shadow DOM/SVG/canvas, rich text/drag, dynamic content, popup+iframe workflow. Stage 18 API Testing Academy (7): HTTP/API foundations, APIRequestContext, assertions/validation, auth/authz, data workflows, API+UI integration, API projects. Stage 19 Network Mocking Lab (6): network foundations, routing, mock scenarios, HAR, WebSocket/service worker/CORS, lab apps. Read the exact subtopics in content/inventory/topics-labs.json and docs/MASTER_CURRICULUM.md.
**Same rules as Phase 3 (all still hard):** plain beginner wording (readability baseline is EMPTY), beginner-first exercises (one marked YOUR TURN), JS and TS variants, honest depth, content-tool authoring in content/_wip/<author>/, never touch .data/academy.db, kill processes by exact PID only, loopback only.
**Lessons learned in Phase 3:** (1) the practice app must grow first (interactive widgets, iframes, shadow DOM, tables, a richer API, and pages for network mocking), with mutants and tests, BEFORE authors start; (2) run at most 2-3 authors in parallel and validate each group serially, because six parallel authors saturated the machine and caused false timeouts; (3) validate with --testTimeout=400000 on a quiet machine; (4) the runner allows one learner file per exercise and its own config; (5) add cross-group prerequisites and regenerate docs/MASTER_CURRICULUM.md at the end; (6) end with the review milestone: restart npm start, give the URL, wait for explicit approval.

## PHASE 3 BUILT AND APPROVED (2026-11-23)
- **Delivered:** 58 new lessons, 169 exercises, 58 quizzes (JS and TS variants). Totals now **148 lessons, 519 exercises, 147 quizzes**. Stage 6 (7 lessons), Stage 7 (14 incl. locators-login), Stage 9 (7), Stage 10 (5), Stage 11 (3), Stage 12 (5), Stage 13 (5), Stage 14 (8), Stage 15 (2), Stage 17 (3). Fragments in content/curriculum.d (pw-*.json). Cross-group prerequisites added.
- **Practice app grew:** cookie session login, roles (admin@example.test / Admin123!), /account /admin /orders /signup /actions /report, API logout, admin/users, signup, orders list, report; 6 new mutants (logout-keeps-session, admin-open-to-all, signup-no-validation, orders-wrong-total, report-slow, report-api-500). 11 mutants in total.
- **Verified (real runs, see TEST_STATUS):** all 169 new exercises through the real runner (solution validated, starter not validated, mutants caught): 351/352 first pass, the one failing starter (s07-sync-explicit-waits-debug) fixed and re-run twice (4/4); guards 901/901; rest of unit suite 1087/1087; Phase 1-2 regression 74/74; e2e 13/13; typecheck and lint clean; readability baseline still empty.
- **Honest limits:** Inspector, Trace Viewer, codegen, VS Code are taught with text and real command output (they run on the learner machine). The runner allows ONE learner file per exercise and its own config, so multi-file frameworks, multi-project configs, parallel workers, serial mode, sharding are taught with config-object / command-word exercises and quizzes and labelled so. MFA, HTTPS, cross-browser, Allure, AI/MCP are text and quiz only. Rubric-assessed framework review and CSV-from-disk are NOT built (Phase 6 project). pageerror is text only. s09 http-auth uses a loopback-only http server (port 0) inside the hidden spec. Playwright-mode exercises take 20-60 s per run; on a loaded machine the 45 s tsc limit and 120 s default test limit can give false timeouts (validate with --testTimeout=400000 and nothing else running).
- **Review:** the user did a high-level browser check, was happy, and approved Phase 3. A deeper hands-on pass may still produce feedback; fix that before new work. Phase 4 starts only on the user's go-ahead (not today).

## PHASE 3 KICKOFF (read this first in a new session)
**Scope** (from docs/MASTER_CURRICULUM.md; all Phase 3 topics, about 37): Stage 6 Playwright setup and first test (4 topics); Stage 7 locators, actions, assertions, auto-waiting (7; `locators-login` is already built and attached to `s07-locators-user-facing`); Stage 9 contexts, cookies/storage, UI and API login, storage state, roles, emulation (5); Stage 10 hooks, tags, config, projects, parallel/retries/timeouts (3); Stage 11 fixtures (2); Stage 12 Page Objects and framework structure, components, review (4; the e-commerce project stays Phase 6); Stage 13 test data, data-driven, environments and secrets, databases/SQL with local node:sqlite (4); Stage 14 debugging: failure reading, Inspector/Trace Viewer, console/network diagnostics, flaky diagnosis and the 8-defect catalogue (4); Stage 15 reporters and honest metrics (2); Stage 17 Playwright Library and adjacent tools (2). BDD/Cucumber is EXCLUDED. Interactive Elements, API Testing and Network Mocking are Phase 4, CI/CD/accessibility/projects Phase 6.
**Rules that apply to ALL new content (user requirements, hard):**
1. Plain, beginner-friendly wording in every topic (CLAUDE.md section "Plain wording", docs/CONTENT_GUIDE.md sections 9 and 10). `tests/content/readability.test.ts` has an EMPTY baseline: any banned idiom or sentence over 30 words fails. Check with `npx tsx scripts/readability.ts --show <prefix>`.
2. Beginner-first exercises: nobody writes a program from a blank page; starters 80-95% complete with one marked `// 👉 YOUR TURN`; 10-20 minute lessons; a check question or Quick win after every concept; Quick win, Debug mission, Mini boss, quiz; "In plain English:" lines; show expected output.
3. Learning must be fun and honest: friendly exercise names, quests, XP only from validated evidence; never fake results.
4. Lessons attach to an inventory topic (`topic` field); add topics to content/inventory first. JS and TS are separate tracks for Playwright topics (`tracks: both` = separate JS and TS exercises).
5. Author workflow: `content/_wip/<author>/` + `npx tsx scripts/content-tool.ts sandbox|install <author>` (remove.json supported); never edit shared files in parallel.
6. Review milestone at the END of Phase 3: integrate, run all checks, restart the app (`npm start`, http://127.0.0.1:4310), report URL and limitations, then WAIT for explicit approval. No Phase 4 without it.
7. Safety: stop processes by exact PID only (never `taskkill /IM`); do not touch the user's other processes (e.g. the mcp-atlassian node process); no admin, no installs without approval; loopback only; `.data/academy.db` is the user's real data, never reset.
**Practical notes for Phase 3:** Playwright-mode exercises take about 20 s per run (cold start); keep them few per lesson and use node-mode where behaviour can be checked without a browser. The practice app (src/practice-app, port 4320) must grow with pages and planted bugs for each lesson (forms, tables, order history, roles, auth, slow/flaky behaviour); keep its existing 5 mutants working because Phase 2 lessons depend on them. Learner exercises for Playwright topics need JS and TS variants; the TS runner already compiles with `tsc --strict` and rejects type errors. Playwright is pinned to 1.63.0; verify every API against the installed version. Suggested order: (a) lead adds Phase 3 inventory refinements and practice-app pages + tests; (b) fan out 4-5 authors by stage group (6+7, 9, 10+11, 12+13, 14+15+17), each with the plain-wording and beginner-first rules in the brief; (c) lead verifies with the real runner (`ACADEMY_CONTENT_DIR=<sandbox> npx vitest run tests/content/exercises.test.ts -t "<prefix>"`), guards, e2e; (d) update docs (TEST_STATUS, traceability, MASTER_CURRICULUM via `npm run curriculum:doc`), commit, restart app, report.

### First user review round (2026-11-23): DONE, awaiting the user's second look
User feedback and what was done (all verified, see TEST_STATUS):
- **Left menu:** separate "JS Programming Foundation" and "TS Programming Foundation" entries; no language switch in the header; two-language lessons have tabs inside the lesson; single-language lessons open in their language by themselves.
- **Chapters:** every section is numbered courses > chapters > lessons with progress; planned chapters shown as "Planned: Phase N".
- **Bugs fixed:** "Reveal solution" never worked from the UI (language not sent); quiz review now shows your answer, the correct answer and the explanation; mastery row names; `npm start` did not serve the web app; JSON store rename retry on Windows.
- **Getting Started rework (beginner-first):** 14 Stage 0 + 11 Stage 1 lessons (was 16), about 15 minutes each (was 36), 100 exercises (was 67), new first lesson "Welcome! How to play and learn here". Exercises are "change one marked spot" tasks on nearly finished code; the old algorithm puzzles were replaced; a "Code you will see" table, "In plain English" lines and a check question after every concept.
- **Plain wording everywhere:** hard rule in CLAUDE.md and CONTENT_GUIDE section 10; four wording editors rewrote Stages 2-5; `tests/content/readability.test.ts` plus `scripts/readability.ts` enforce it (baseline now empty, so every file must stay clean).
- **Fun layer:** friendly exercise names (Quick win, Debug mission, Boss challenge), quest trail with XP on offer, +XP celebration, callout icons, chapter badges, next-mission card.
- **Totals now:** 90 lessons, 350 exercises, 89 quizzes.

### What Phase 2 delivered (verified results in docs/TEST_STATUS.md)
- 89 new lessons (plus the Phase 1 locators lesson = 90), 350 exercises, 89 quizzes: Stages 0-1 Getting Started (25 lessons), Stage 2 JavaScript (19), Stage 3 TypeScript (16), Stage 4 web basics (13) and Git (4), Stage 5 testing (11) and the Shop Inspector mini-project (1).
- Platform: fast node run mode (about 1 s feedback), quiz engine and API, inline Try-it and checkpoint markers, diagram cards, callouts, encouraging feedback layer, engagement engine (XP, levels, streak, 39 evidence-based achievements incl. 3 hidden, milestones), achievements page, header chip, toasts.
- Governance: inventory baseline (122 topics), generated MASTER_CURRICULUM.md, traceability matrix, CONTENT_GUIDE, content-tool, lesson/quiz/prerequisite/inventory guards.
- Decisions applied: BDD/Cucumber excluded (Level 22 recorded as excluded); mini-project moved into Phase 2.

### Course layout (changed after user feedback, 2026-11-22)
The left menu is: Dashboard, Getting Started, **JS Programming Foundation**, **TS Programming Foundation**, Web Foundations, Testing & SDET Foundations, Playwright Academy, Interactive Elements Lab, API Testing Academy, Network Mocking Lab, Framework Engineering, Debugging & Reliability Lab, CI/CD & Reporting, Projects & Capstone, Interview Centre, Skill Mastery, Knowledge Library, Achievements, Settings. There is no language switch in the header any more: opening the JS or TS entry selects that language path (and editor language). Each entry is a separate chaptered course (numbered chapters and lessons, per-chapter progress). Language-neutral courses (Getting Started, Web, Testing, Git) work on both paths. A lesson written for one language opens in that language by itself; a lesson with both languages (mini-project, locators) has JavaScript / TypeScript tabs inside it. Chapters not built yet are listed as "Planned: Phase N, not built yet". Served by `GET /api/outline`. The old `/section/programming-foundations` URL redirects.

### How to run the app for review
`npm start` (builds the web app and serves everything). URL: **http://127.0.0.1:4310** (practice app http://127.0.0.1:4320). Loopback only. Uses the real learner database `.data/academy.db` (never reset). Dev mode with hot reload: `npm run dev` (UI on http://127.0.0.1:5173).

### Known limitations (honest)
- Not yet reviewed by a human in a browser; UI polish unverified (spacing, copy, theme).
- Terminal, OS, npm and Git are taught with scenarios and code puzzles, never a real shell (safety rule); the lessons say so.
- Browser-based exercises (Stage 4 DOM, Phase 1 locators) take about 20 s per run; everything else gives feedback in about 1 s.
- Some async exercises use short real timers and could wobble on a very loaded machine.
- Stage 0-1 web lessons assert the practice app current HTML and product names; changing the practice app can break them.
- Achievements: 39 is more than planned (trim if noisy); skill-state achievements use the current mastery snapshot so their earned time is approximate; a Test Robot badge for the mini-project is not wired.
- Only Chromium is exercised; no cross-browser, mobile or screen-reader testing yet.
- Stage 4 browser-architecture topic is concept text plus quiz (no exercise); namespaces and declaration merging are text only; no real tsconfig.json is executed (the runner uses fixed strict flags).
- Sections for Phases 3-7 show "Coming later".

## Next (only after the user approves)
Phase 3 (Playwright Academy: Stages 6, 7, 9-15, 17; about 37 topics) per docs/BUILD_PLAN.md and docs/MASTER_CURRICULUM.md.

## Done
- Phase 0: scaffold, pinned Playwright 1.63.0 / TypeScript 5.9.3, shared zod contracts, docs.
- Practice app (login + shop, 5 mutants), persistence (sqlite, migrations v1-v3) + mastery engine, progress/backup routes.
- Runner `src/server/execution/index.ts` (real Playwright runs, mutants, timeouts, cleanup) with tests in `tests/execution/`.
- Express API `src/server/index.ts` (`--serve-web` serves the built UI).
- UI shell, 17-section nav, dashboard, lesson player, CodeMirror practice panel, results, mastery, settings.
- First lesson `locators-login` (JS and TS, guided/debug/challenge), content-integrity test `tests/content/exercises.test.ts` (solution passes, starter fails, mutants caught, through the real runner).
- Academy e2e `tests/e2e/` (UI -> API -> real Playwright run -> SQLite -> reload keeps progress), on its own ports and throwaway DB.

## Curriculum baseline (added after Phase 1, before Phase 2)
A completeness audit of all three specs produced `content/inventory/*.json` (122 topics, 51 skills, 10 projects, assessments), the generated `docs/MASTER_CURRICULUM.md`, a rewritten `docs/REQUIREMENTS_TRACEABILITY.md` (audit findings in its section M) and a BUILD_PLAN amendment. `tests/content/inventory.test.ts` guards it (5 tests pass). Omissions found and closed: database/SQL (MB L17), parts of L19 (visual, i18n, WebSockets, multi-user), BDD placement, Stage 17 phase conflict, Knowledge Library phase, six missing skills.

**Waiting on the user:** (1) approve or reject pulling the login/e-commerce mini-project (MB Definition of Done item 12) forward from Phase 6 to Phase 3; (2) approve Phase 2 start.

## In progress
Nothing. Baseline work is complete and committed once the user reviews it.

## Next steps
0. User review of the baseline (`docs/MASTER_CURRICULUM.md`, `docs/REQUIREMENTS_TRACEABILITY.md` section M).
1. Phase 2 — foundations content, Stages 0-5 (terminal/OS, Node, npm, Git, JS, TS, web basics, testing/SDET fundamentals), per `docs/BUILD_PLAN.md`. Each exercise must pass the content-integrity test.
2. Consider before Phase 2: bundle is one 815 kB chunk (code-split later); a full e2e run takes about 2 min and the unit suite about 3.5 min because of real Playwright cold starts.

## Open risks
- Cold Playwright start of about 20 s makes each run slow; mutant re-runs add to it.
- Terminal/npm/Git lessons cannot run a shell safely; planned as scenario and output-interpretation exercises.
- Agents share one working tree: check `git status` before committing.

## How to resume
`git log --oneline`, `git status`, read this file, continue from "Next steps". `npm run dev` starts the stack.
