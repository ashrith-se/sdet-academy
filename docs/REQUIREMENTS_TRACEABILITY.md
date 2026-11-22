# Requirements Traceability

Status values: **Implemented and verified** · Implemented but not verified · Content only · Placeholder · Deferred (reason) · Not implemented.
Update after each phase. "Implemented" means real functionality, not a nav link. Source documents: MB = Master Brief, EX = Expansion, EP = Execution Prompt.

## Core platform (MB 0.3 Definition of Done)
| # | Requirement | Status | Notes / phase |
|---|---|---|---|
| 1 | Open the local app | Not implemented | UI agent building (Phase 1) |
| 2 | Choose JS or TS path | Not implemented | UI agent (Phase 1) |
| 3-4 | Open a lesson, read explanation | Content only | 1 lesson written (`locators-login`); not served/verified |
| 5 | Edit starter code in an editor | Not implemented | UI agent (Phase 1) |
| 6-7 | Run real Playwright vs local app, see real result | Implemented but not verified | Spike verified; runner by Runtime agent, unverified |
| 8-9 | Guided exercise and independent challenge | Content only | 3 exercises written, not yet run through the runner |
| 10-11 | Progress saved and survives refresh | Not implemented | Persistence agent (Phase 1) |
| 12 | End-to-end mini-project | Not implemented | Phase 6 |

## Safety / quality (MB 7.2, 11; EP 9)
| Requirement | Status |
|---|---|
| Loopback-only binding | Practice app: verified by test; API server and runner: not yet verified |
| shell:false, argument arrays, sanitised env, timeout, output cap, cleanup | Implemented but not verified (Runtime agent) |
| No fake results; unavailable execution disables Run | Implemented but not verified |
| No telemetry / cloud / AI dependency | Implemented (none added); re-verify in Phase 8 |
| docs/SECURITY.md, KNOWN_LIMITATIONS.md, NEXT_PHASES.md, README.md | Not implemented (Phase 8) |

## Curriculum (EX 4-27, MB 4)
| Area | Status |
|---|---|
| Stage 0 Computer/terminal, Stage 1 Node/npm | Not implemented (Phase 2) |
| Stage 2 JavaScript, Stage 3 TypeScript (separate tracks) | Not implemented (Phase 2) |
| Stage 4 HTML/CSS/DOM/browser, Stage 5 Testing/SDET fundamentals, Git | Not implemented (Phase 2) |
| Stage 6-7 Playwright setup, locators, actions, assertions | Partial: one locators lesson (content only, unverified) |
| Stage 9-15 contexts/auth, runner, fixtures, POM, test data, debugging, reporting | Not implemented (Phase 3) |
| Stage 8 Interactive Elements Lab (all categories) | Not implemented (Phase 4) |
| Stage 18 API Testing Academy | Not implemented (Phase 4) |
| Stage 19 Network Mocking Lab | Not implemented (Phase 4) |
| Stage 16-17, 20-23 CI/CD, Library, SDET strategy, a11y/security/perf, communication | Not implemented (Phase 6) |
| Original Levels 1-24 preserved via `legacyLevel` mapping | Not implemented; only Level 6 mapped so far |
| Projects (10) | Not implemented (Phase 6) |
| Interview Centre | Not implemented (Phase 7) |

## Skill Mastery (EX 30)
| Requirement | Status |
|---|---|
| Six states, evidence model, separate JS/TS | Implemented but not verified (Persistence agent) |
| 37 skills + per-UI-category skills | Partial: 11 skills in `content/skills.json` (Phase 5) |
| Tracker views, revision flags, export/import, migrations | Implemented but not verified (basic); full views Phase 5 |

## Explicitly excluded
AI Tutor / Code Mentor / Test Healer / generators (EX 35: excluded from this MVP). Only a future provider interface may exist.
