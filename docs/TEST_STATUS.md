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

## Not yet run (no result exists)
(Earlier entries below this line are superseded by the Phase 1 results above, except: `npm start` production path and a manual browser smoke test have not been run.)
- Unit/integration tests of runtime; the UI has never been opened in a browser against the live API. These were written by background agents that had not reported.
- `npx tsc --noEmit` on the current tree (it includes `src/server/index.ts`, which depends on the agents' modules).
- Content-integrity test (solution passes, starter fails, mutants caught) — not written yet.
- Academy end-to-end test (UI to real run to saved progress) — not written yet.
- Lint, `vite build`, loopback-binding check, orphan-process check.

## Commands
`npm run typecheck` · `npm test` · `npm run lint` · `npm run build` · `npx playwright test -c tests/practice-app/playwright.config.ts` (practice app specs; created by the practice-app agent)
