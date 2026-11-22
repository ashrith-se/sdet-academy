# Project State

_Last updated: 2026-11-22, end of Phase 2 (review milestone)._

## Current phase
**Phase 2 (Learning foundations, Stages 0-5 + Shop Inspector mini-project): COMPLETE and verified. FORMAL REVIEW MILESTONE: waiting for the user to approve before Phase 3.** Do NOT start Phase 3 or add features; only fix bugs the user reports.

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
