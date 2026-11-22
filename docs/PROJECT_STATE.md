# Project State

_Last updated: 2026-11-22, end of Phase 1 (recovered and verified)._

## Current phase
**Phase 1 — core vertical slice: COMPLETE and verified** (results in `docs/TEST_STATUS.md`). Waiting for go-ahead to start **Phase 2**.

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
