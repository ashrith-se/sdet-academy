# Project State

_Last updated: 2026-11-22, during Phase 1 (parallel agents running)._

## Current phase
**Phase 1 — core vertical slice.** Four background agents were launched at the same time in the same working tree, each with its own directories (see `docs/CONTRACTS.md`). Their reports had not arrived when this file was written, so **their work is unverified**.

## Done and committed (2 commits: `5a538ce`, `3003520`)
- Local git repo; `.gitignore` (node_modules, dist, .runtime, .data, test-results).
- Dependencies installed (project-local, from the public npm registry). `@playwright/test` pinned 1.63.0 (matches cached chromium 1243 / firefox 1543 / webkit 2359). TypeScript pinned 5.9.3.
- **Phase 0 spike (verified):** a real Playwright run via `node node_modules/@playwright/test/cli.js test` gave 1 passed / 1 failed, exit code 1, JSON report parsed; cold start about 20 s. `node:sqlite` works.
- `src/shared/schemas.ts`: zod contracts and the API route table. `docs/CONTRACTS.md`: ownership and module interfaces. `tsconfig.json`; npm scripts (`dev`, `build`, `typecheck`, `lint`, `test`, ...).
- Docs: `BUILD_PLAN.md` (approved plan), `PHASE0_FINDINGS.md`, `CONTRACTS.md`.

## Written by lead but NOT yet committed or typechecked
- `content/`: `skills.json` (11 skills), `curriculum.json` (1 lesson), `lessons/locators-login.md`, 3 exercises (`locators-login-guided|debug|challenge`) with JS and TS starter/solution files.
- `src/server/content/loader.ts`: loads and cross-validates content.
- `src/server/index.ts`: Express API wiring runner, store, progress router, practice app. The `store.recordEvent` call it makes now exists (added by the persistence agent).
- These five continuity files.

## In progress (background agents, unverified)
| Agent | Owns | Deliverable |
|---|---|---|
| Runtime | `src/server/execution/**`, `tests/execution/**` | `createRunner` (real Playwright runs, mutants, timeouts, cleanup) |
| Practice app | `src/practice-app/**`, `tests/practice-app/**` | **DONE and verified by lead** (10 vitest + 5 Playwright pass): login + shop pages, API, 5 mutants (`login-no-success-message`, `login-accepts-any-password`, `login-wrong-error-text`, `shop-search-ignored`, `cart-count-wrong`), `startPracticeApp`, `/api/flags`, `/api/mutants` |
| Persistence | `src/server/persistence/**`, `mastery/**`, `routes/progress.ts` | **DONE and verified by lead** (39 tests pass): sqlite store (v1-v3 migrations, JSON fallback), mastery engine, progress/backup routes, `store.recordEvent` for solution reveals |
| UI | `src/web/**`, `index.html`, `vite.config.ts` | **DONE; build/typecheck/30 unit tests verified by lead; NOT yet exercised in a browser against the live API**: shell + 17-section nav, dashboard, lesson player, CodeMirror practice panel, results panel, mastery, settings |

Added `vitest.config.ts` (excludes `**/e2e/**` Playwright specs; practice-app agent request).

## Next steps (in order)
1. Collect the four agent reports. **Inspect the code, do not trust the reports.** Run `npx tsc --noEmit` and `npx vitest run`.
2. Fix integration: `src/server/index.ts` against the real module exports; confirm `vite.config.ts` proxy, the practice-app login contract, and the exercise `learnerFile` handling.
3. Add a content-integrity test: for every exercise, solution passes + validates, starter/broken version does not validate (through the real runner).
4. Run the first lesson end to end (UI -> /api/run -> real Playwright -> result -> progress saved -> refresh keeps it). Gate: Master Brief Definition of Done items 1-11.
5. Verify loopback binding, no orphan processes, workspace cleanup. Commit "Phase 1".
6. Update these docs. Then Phase 2 (foundations content: Stages 0-5, 3 content agents), per `docs/BUILD_PLAN.md`.

## Open risks and decisions
- Cold Playwright start about 20 s: the run timeout plus mutant re-runs may exceed the UI's patience. Consider running mutants in one process or in parallel, and showing progress.
- Terminal/npm/Git lessons cannot run a shell safely; planned as scenario and output-interpretation exercises (documented limitation).
- Agents share one working tree, so a failing agent can leave partial files. Check `git status` before committing and commit only validated work.

## How to resume
`git log --oneline`, `git status`, read this file, then continue from "Next steps". Start the stack with `npm run dev` once step 2 is done.
