# SDET Learning Academy: final report (Phase 8, 2026-11-28)

A local-first, single-user learning app that takes a beginner to an interview-ready SDET / Playwright engineer, in JavaScript and TypeScript. Learners write code and it runs as a real Playwright test (or a real Node test) against a local practice app. No cloud, no AI dependency, no telemetry. This report states only what was run.

## What is built
| Area | Amount |
|---|---|
| Lessons | 238 (all topics of the 123-topic inventory have at least one; none below their depth target) |
| Exercises | 767 (562 node mode, 205 Playwright mode; JS and TS variants where the topic needs both) |
| Quizzes | 237 |
| Practice app planted defects ("mutants") | 104, plus labs: elements A/B, API v1, network, quality, bank, insurance, CRM, shop extensions |
| Interview Centre | 192 questions, 15 areas, 4 bands; 4 timed mock interviews; 5 coding/debug round lessons; readiness gates r01-r13 and graduation items g01-g12 |
| Knowledge Library | 66 entries in 7 collections, searchable |
| Skill Mastery Tracker | 50 skills with separate JS and TS evidence; 7 views; "Why this state?" explanation; revision queue |
| Projects | 10 (p01-p10); the Shop Inspector first project plus p03, p06, p07, p08, p09, p10 as milestone lessons |

## What was run in Phase 8 (real results)
- **Exercises through the real runner:** all 562 node-mode exercises, 1,485 checks, 0 failures (solution validated, starter NOT validated, every listed mutant caught). All 205 Playwright-mode exercises, 798 checks, 0 failures after one fix (see below). One Playwright-mode debug starter was flaky (a timing race) and was made deterministic.
- **Unit, content-guard, web, practice-app, security, interview, persistence, mastery, engagement tests:** 1,933 of 1,933 passed.
- **End-to-end (real UI, real API, real Playwright run, throwaway database):** 13 of 13 existing tests plus 6 new tests for the tracker, projects, library, Interview Centre, attempt-before-reveal and the security refusals: 19 of 19.
- **Readability (plain-wording rule):** 0 files with debt across 1,339 files; the scan now also covers the interview bank and the library.
- **Typecheck, lint, build:** clean.
- **Independent subtopic audit (5 read-only reviewers):** about 700 sub-items checked; about 50 were thin or missing; all were closed with new lessons, new concepts or honest labels. The reviewers found no wrong commands or flags and no depth dishonesty.
- **Fact check (about 140 claims run against the installed Playwright 1.63.0, Node 24, TypeScript 5.9.3, Git 2.55):** 4 wrong and 3 imprecise claims found; all corrected.
- **Security review (independent, with live probes):** one real issue, DNS rebinding on the loopback API (a hostile web page could have reached `POST /api/run`). Fixed with a Host and Origin guard and tested. Also fixed: stack traces on bad JSON, an accidental 200 KB backup cap, a protocol-relative link check.

## Honest limits (nothing here is hidden)
- **Learner code runs with the full rights of the user's OS account.** Running real code is the feature. There is no OS sandbox. The runner uses `shell:false`, argument arrays, an allow-listed environment, throwaway workspaces, timeouts, output caps and cleanup. The DNS-rebinding fix stops a web page from triggering a run.
- **One learner file per exercise** (runner limit). Projects and the framework are built milestone by milestone, one file at a time, and the lessons say so. No multi-file repo is built or run.
- **Chromium only.** Firefox, WebKit, real cross-browser runs, real `toHaveScreenshot` baselines, axe, k6, Docker, a real CI pipeline and VS Code are taught and quizzed, not executed. Lessons say so where it applies.
- **Written and spoken answers cannot be judged.** Strategy, defect-report, framework-review and verbal tasks are checked for structure and facts (planted problem ids, numbers, ordering); the lessons say the academy cannot judge writing quality. Open interview questions are self-rated after an attempt and labelled that way. There is no AI.
- **Interview and readiness results are evidence of practice, not a guarantee** of interview success or a job; the pages say so. Interview results never raise mastery or give XP.
- **Text-and-quiz-only sub-items** are listed in REQUIREMENTS_TRACEABILITY.md (sections P and Q).
- **A timing-sensitive debug mission can still flake** on a very loaded machine; one was found in about 400 Playwright-mode checks and fixed. Real runs take 12-60 seconds each, longer under load.
- **Excluded by decision:** BDD/Cucumber (user decision), the AI Interview Coach and other AI features (spec section 35).
- **Not done by a human yet:** a hands-on review of the finished app in a browser by the user.

## How to run it
`npm start` builds the web app and serves it at http://127.0.0.1:4310 (practice app http://127.0.0.1:4320). Loopback only. It uses the learner database `.data/academy.db`, which is never reset. `npm run dev` gives hot reload (UI on http://127.0.0.1:5173). Checks: `npm run typecheck`, `npm run lint`, `npm test` (the full exercise test is slow; use `ACADEMY_EXERCISE_MODE=node|playwright` and `ACADEMY_EXERCISE_SHARD=<i>/<n>` to split it), end-to-end `npx playwright test -c tests/e2e/playwright.config.ts`.
