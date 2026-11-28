# Test Status

Rule: only record results that were actually executed. Update after every run that matters.

## Verified so far (executed)
| Date | What | Result |
|---|---|---|
| 2026-11-22 | `node:sqlite` in-memory create/insert/select | OK |
| 2026-11-22 | Phase 0 spike: real Playwright 1.63.0 test run through its CLI (1 passing test, 1 deliberately failing test) | 1 passed, 1 failed, exit code 1, JSON report parsed; about 20 s cold |
| 2026-11-22 | `npx tsc --noEmit` on commit `3003520` (only `src/shared/schemas.ts`) | exit 0 |

| 2026-11-22 | `npx vitest run tests/practice-app` (run by lead) | 1 file, 10 tests passed |
| 2026-11-22 | `npx playwright test -c tests/practice-app/playwright.config.ts` (run by lead) | 5 passed (chromium), 20.5 s |
| 2026-11-22 | `npx vitest run tests/persistence tests/mastery` (run by lead) | 3 files, 39 tests passed |
| 2026-11-22 | `npx vitest run tests/web` + `npx vite build` (run by lead) | 3 files, 30 tests passed; build OK (815 kB bundle, chunk-size warning, not code-split) |
| 2026-11-22 | `npx tsc --noEmit` whole tree (run by lead, agents still writing) | no errors |

| 2026-11-22 | Recovery session: `npx tsc --noEmit` | exit 0, no errors |
| 2026-11-22 | `npm run lint` | no errors |
| 2026-11-22 | `npx vitest run` (whole suite, includes runner and content-integrity through real Playwright) | 9 files, 105 tests passed, 215.8 s |
| 2026-11-22 | `npx playwright test -c tests/e2e/playwright.config.ts` | 3 passed, 2.1 min (learner journey, invalid id rejected, reset needs confirmation) |
| 2026-11-22 | netstat after runs: no LISTEN sockets, only 127.0.0.1 TIME_WAIT; `.runtime/ws` empty; no leftover node processes | OK |

| 2026-11-22 | After baseline: `npx tsc --noEmit`, `npx eslint src tests scripts` | no errors |
| 2026-11-22 | `npx vitest run tests/content/inventory.test.ts` | 5 passed (consistency, UI section ids, JS/TS tracks, governance terms, generated doc up to date) |
| 2026-11-22 | Negative check: removed `s13-database-sql` and all Stage 19 topics in memory | `checkInventory` reported 8 problems (guard works) |
| 2026-11-22 | Full `npx vitest run` and e2e were NOT re-run after the baseline commit (only added files; no runtime code changed) | not run |

| 2026-11-22 | Phase 2: `npx vitest run tests/content/exercises.test.ts` (every exercise: reference solution validated, starter NOT validated, all planted bugs caught; real runner, node and Playwright modes) | **649 passed / 649**, 1470 s (317 exercises) |
| 2026-11-22 | Phase 2: `npx vitest run --exclude tests/content/exercises.test.ts` (inventory, structure of 80 lessons, quizzes, prerequisite graph, engagement engine, persistence, mastery, web, runner incl. node mode) | 19 files, **661 passed** |
| 2026-11-22 | Phase 2: `npx playwright test -c tests/e2e/playwright.config.ts` (3 Phase 1 tests + checkpoint, node-mode run to validated, quiz flow with achievement toast, on real lessons) | **6 passed**, 2.3 min |
| 2026-11-22 | Phase 2: `npx tsc --noEmit`, `npx eslint src tests scripts` | no errors |
| 2026-11-22 | App started with `npm start`: /api/health ok, 81 lessons served, web page HTTP 200, both servers LISTENING on 127.0.0.1 only (4310, 4320) | OK |

Defects found and fixed during Phase 2 integration (found by these checks): mastery rows labelled "(TypeScript)" on JavaScript evidence and doubled milestone labels (caused by a skill-name suffix), `npm start` did not serve the web app, one assessment lesson had no debug mission (the rule now exempts assessments and projects).

| 2026-11-22 | After user feedback (chapter-wise courses): `npx vitest run --exclude tests/content/exercises.test.ts` | 20 files, **665 passed** (adds outline tests) |
| 2026-11-22 | After user feedback: e2e subset (checkpoint, Try-it run, quiz, JS/TS separate chaptered courses, shared lessons on the TS path, planned chapters) | **5 passed**; tsc and eslint clean; screenshot of the TS course checked by eye |

Defect found by this change and fixed: on the TypeScript path, all language-neutral lessons (Getting Started, Web, Testing, Git, about 56 lessons) were hidden or showed "not available". They are now offered on both paths (run their JavaScript exercises; completion counts for both).

| 2026-11-22 | After sidebar change (separate JS and TS Programming Foundation entries): full e2e `npx playwright test -c tests/e2e/playwright.config.ts` | **10 passed**, 2.4 min |
| 2026-11-22 | After sidebar change: `npx vitest run --exclude tests/content/exercises.test.ts` | 664 passed, 1 flaky failure (persistence JSON store rename EPERM on Windows), fixed with a retry; `tests/persistence` then 5 of 5 runs green (15 tests each) |
| 2026-11-22 | After sidebar change: `npx tsc --noEmit`, `npx eslint src tests scripts` | no errors; screenshot of the new menu checked by eye |

| 2026-11-23 | After beginner-friendliness round (Getting Started rework + plain-wording passes): `npx vitest run tests/content/exercises.test.ts -t "s00-|s01-"` (all Getting Started exercises: reference solution validated, starter refused) | **200 passed** (100 exercises), 280 s |
| 2026-11-23 | Same round: `npx vitest run --exclude tests/content/exercises.test.ts` | 23 files, **729 passed** (before the final markdown/tab-label fix; `tests/web` re-run after it: 74 passed) |
| 2026-11-23 | Same round: `npx playwright test -c tests/e2e/playwright.config.ts` | **13 passed**, 2.8 min |
| 2026-11-23 | Same round: `npx tsc --noEmit`, `npx eslint src tests scripts` | no errors |
| 2026-11-23 | Plain-wording scan `npx tsx scripts/readability.ts` over all 529 learner texts; the same scorer on the original Phase 2 content (commit d0f5dab) found 147 files with problems, 33 banned phrases, 324 sentences over 30 words | now **0 files, 0 banned phrases, 0 long sentences**; baseline file is empty |
| 2026-11-23 | Wording passes verified against git HEAD (script `.runtime/verify-words.cjs`): only wording fields changed, code blocks/diagrams/markers identical, hint counts kept, quiz answers unchanged | Stages 2, 3, 4, 5 (incl. Git) and locators-login: 0 problems |

Not re-run after the wording passes: the full 649-test behavioural suite for Stages 2-5 (wording-only changes; no code, validate files or answers changed). The Getting Started exercises, which were rewritten, were re-run in full (200 passed).

## Not yet run (no result exists)
- A human walk-through of the UI in a browser (the user review). The quiz, inline-challenge, diagram, toast and achievements screens have automated checks only.
- Cross-browser (only Chromium), responsive/mobile layout, screen-reader pass.
- Phase 3+ content does not exist yet.

## Commands
`npm run typecheck` · `npm test` · `npm run lint` · `npm run build` · `npx playwright test -c tests/practice-app/playwright.config.ts` (practice app specs; created by the practice-app agent)

## Phase 3 (2026-11-23, executed by the lead unless noted)
| What | Result |
|---|---|
| `tests/practice-app/practice-app.test.ts` after the practice-app growth (cookie session, roles, admin, orders, signup, report, 6 new mutants) | 18 passed |
| pw-framework (Stages 12-13): `exercises.test.ts -t "(s12-\|s13-)"`, real runner, 30 exercises JS and TS | **120 passed / 120**, 716 s |
| pw-state (Stage 9): `-t "s09-"`, 21 exercises JS and TS | **84 passed / 84**, 777 s |
| pw-setup (Stage 6 and locator lessons): 30 exercises JS and TS | **120 passed / 120**, 1016 s |
| Regression: Phase 1-2 exercises that call the practice app (login, me, shop), run against the changed app | **74 passed / 74**, 413 s |
| Guards: lessons, quizzes, prerequisites, readability (empty baseline), inventory, outline | 6 files, **901 passed** (after regenerating `docs/MASTER_CURRICULUM.md`) |
| Rest of the unit suite excluding the exercise run and e2e | 23 files, **1087 passed** |
| `npm run typecheck`, `npm run lint` | no errors |
| pw-actions, pw-config, pw-debug re-run by the lead: `-t "(s07-actions|s07-assertions|s07-sync|s10-|s11-|s14-|s15-|s17-)"`, 88 exercises JS and TS | **351 passed / 352**, 3056 s. The one failure was a real defect: the starter of `s07-sync-explicit-waits-debug` [js] passed on a fast machine because the page moved before the test read the address. Fixed by slowing the logout request by 500 ms in starter and solution; the 4 tests of that exercise then passed (1 run) |

## Phase 4 (2026-11-27, executed by the lead unless noted)
| What | Result |
|---|---|
| Lab builders' own tests (each agent ran its own file): lab-api 27, lab-elements-a 25, lab-elements-b 40, lab-network 40 | all passed as reported by the agents; re-run inside the full unit suite below |
| New exercises, real runner, quiet machine, nothing else running: `exercises.test.ts -t "(s08-|s18-|s19-)" --testTimeout=400000`, 81 exercises (78 in JS and TS, 3 JS only) | **318 passed / 318**, 3115 s. Each: reference solution validated, starter NOT validated, listed mutants caught |
| Rest of unit suite, excluding the exercise run and e2e (`--exclude tests/content/exercises.test.ts`) | 27 files, 1380 passed, **1 failed**: `practice-app.test.ts` hard-coded the old mutant count of 11. Test updated to 11 + 46; file re-run: 18 passed |
| Regression of earlier exercises that use the practice app: `-t "(locators-login|s04-|s05-|s06-)"` | 287 passed, **1 failed**: `s04-cookies-storage-inspect [js]`. Cause: since Phase 3 the login sets an HttpOnly session cookie, so the exercise answer `cookiesSet: 0` was wrong (a Phase 3 regression the Phase 3 run missed). Fixed the exercise (answer 1, hints, message); re-run 2 passed / 2 |
| e2e `npx playwright test -c tests/e2e/playwright.config.ts` | 12 passed, **1 failed**: the test expected API Testing Academy to be "Coming later", but it is built now. Test changed to use Projects & Capstone (empty) and CI/CD & Reporting (partly built, planned chapters); re-run of that test: passed |
| Guards: inventory, lessons, quizzes, prerequisites, outline, solutions-api, readability (empty baseline) | 1059 passed (one cross-stage prerequisite found and fixed first: a Stage 8 lesson listed a Stage 9 lesson) |
| `npx tsc --noEmit`, `npx eslint .` | no errors |

Not re-run in Phase 4: exercises of Stages 7 and 9-17 (Phase 4 only added routes and files to the practice app; the Phase 3 run was against the same existing routes), and a full e2e re-run after the two test edits (only the edited e2e test and the edited s04 exercise were re-run). A human browser walk-through is the review milestone.

## Stage 16 CI/CD and YAML (Phase 6, first part), built 2026-11-28
Real runs: 52/52 Stage 16 exercise checks through the real runner (`-t "s16-"`, 11 exercises; JS and TS); tests/content guards 1112/1112; readability 0 debt; typecheck and lint clean. Not run: full unit suite, e2e (user asked for testing after the full build). Playwright is not used by these exercises: the YAML is parsed with the `yaml` package (new devDependency, v2.9.1).

## Stages 20-23 (Phase 6 part 2), built 2026-11-28
Real runs by authors through the real runner: s20/s23 36/36, a11y 24/24, compat 36/36. Lead runs: tests/content guards 1208/1208, practice-app 169/169, web+engagement+mastery+persistence 150/150, readability 0 debt, typecheck and lint clean. Not run: full unit suite, e2e, lead re-run of the Playwright-mode exercises.

## Phase 6 projects and apps, 2026-11-28
Authors ran all new exercises through the real runner (pr-api 84/84, pr-ecom 23 exercises JS+TS, pr-cap 11 exercises). Lead: tests/content guards 1303/1304 (outline.test.ts fails: it expects a planned chapter and none remain; fix awaits the user), practice-app 247/247, web 74/74, readability 0 debt, typecheck and lint clean. Not run: full unit suite, e2e, lead re-run of Playwright exercises.

## Phase 7 (Interview Centre, Library, rounds), 2026-11-28
Authors: all 15 round exercises through the real runner. Lead: tests/content (excluding exercises) 1339/1340 (outline.test.ts, known), web+mastery+persistence+engagement+interview+practice-app 456/456, readability 0 debt (1239 files), typecheck, lint, build clean. Real-content loader smoke: 162 questions, 4 mocks, 13 gates, 12 graduation items, 66 library entries. Not run: full unit suite, e2e, browser check of the new pages, fact-check of unrun Playwright/Git claims in question and library text.

## Phase 8 (hardening), 2026-11-28 (all numbers are real runs)
- Exercises through the real runner: node mode 1,485 of 1,485 (3 shards); Playwright mode 798 of 798 after one fix (shard 4 first run had 1 failure: p03-ecommerce-cart-checkout-debug-confirmation [ts] starter was validated by a timing race; made deterministic with a 400 ms route delay; 3 repeat runs 4/4).
- Unit, content-guard, web, practice-app, security, interview, persistence, mastery, engagement (everything except the exercise test): 1,933 of 1,933.
- End-to-end: 13 of 13 existing plus 6 new (tracker, projects, library, Interview Centre, attempt-before-reveal, security) = 19 of 19. Earlier in the phase 2 e2e tests failed: one hit the 240 s limit while the machine was loaded by parallel agents and passed on a quiet machine (2.4 min); one was a stale expectation of "Coming later". Both were handled (second by updating the test to the finished app).
- Readability 0 debt over 1,339 files; typecheck, lint, build clean.
- Audit and review: 5 independent subtopic reviewers (about 700 sub-items), 1 fact-checker (about 140 claims), 1 security reviewer with live probes. Findings and fixes are in docs/FINAL_REPORT.md.
- Not run: nothing known skipped. A human browser review by the user is still open.
