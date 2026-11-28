# Requirements Traceability Matrix

Source documents: **MB** = Master Brief, **EX** = Expansion, **EP** = Execution Prompt. Section numbers refer to those files.
Status values (EX §37): **Implemented and verified** · **Implemented but not verified** · **Content only** · **Placeholder** · **Deferred** (reason) · **Not implemented**.
"Verified" means I ran it and the result is in `docs/TEST_STATUS.md`. A navigation link or an empty page is never "implemented".

**Baseline rule:** the curriculum baseline is `content/inventory/*.json`, rendered to `docs/MASTER_CURRICULUM.md` (`npm run curriculum:doc`). `tests/content/inventory.test.ts` fails if a stage 0-23, an original Level 1-24, a skill, a project, a graduation item or a lesson is dropped or detached. New topics are added to the inventory first, never as a one-off lesson. Curriculum rows here are one per stage and per original level; the topic-level rows live in the inventory.

_Last updated: 2026-11-22, after the curriculum completeness audit (end of Phase 1)._

## A. Definition of Done (MB §0.3)
| ID | Requirement | Status | Notes |
|---|---|---|---|
| A1 | Open the local app | Implemented and verified | e2e journey opens the served UI |
| A2 | Select JS or TS path | Implemented and verified | language selector in the UI; e2e uses it |
| A3-A4 | Open a lesson, read a concise explanation | Implemented and verified | 1 lesson (`locators-login`) |
| A5 | Edit starter code in an editor | Implemented and verified | CodeMirror 6, e2e |
| A6-A7 | Run real Playwright vs the local app; see real result and error output | Implemented and verified | runner tests + e2e; result from exit code |
| A8-A9 | Guided exercise and independent challenge | Implemented and verified (1 lesson only) | content-integrity test runs solution/starter/mutants |
| A10-A11 | Progress saved; survives refresh | Implemented and verified | e2e reload test; restart persistence covered by persistence tests |
| A12 | Complete at least one end-to-end mini-project | Implemented and verified (Shop Inspector: 4 missions, reference solutions validated, 3 planted bugs caught; awaiting user browser review) | **Decision 2026-11-22: Phase 2** topic `s05-mini-project-shop-inspector` (small, playful: write a test robot, hunt planted bugs). The larger Playwright e-commerce project stays in Phase 6 |

## B. Product principles and MVP features (MB §1.2, §2.1, §3, §5)
| ID | Requirement | Status | Notes |
|---|---|---|---|
| B1 | Hands-on first; real execution; no fabricated results | Implemented and verified | runner is the only source of pass/fail |
| B2 | JS and TS both first-class | Partial | both tracks run for the one lesson; Stages 2/3 content not yet written (Phase 2) |
| B3 | Debugging is core | Partial | 1 debug exercise; catalogue of 8 defect types planned (`s14-flaky-diagnosis`, Phase 3) |
| B4 | Hints reduce as skills improve; hint usage tracked | Implemented but not verified | hint button and `hintsUsed` stored with attempts; "progressive independence" logic not built |
| B5 | Solutions hidden until requested or attempt policy | Implemented but not verified | reveal event recorded; policy not tested |
| B6 | Dashboard (continue, path, progress, recent attempts, mastered/needs practice, current project, suggested next, local-only status) | Partial | dashboard exists; "current project" absent because no projects exist |
| B7 | Academy: levels/topics, prerequisites, JS/TS selection, completion, exercise status, search/filter, continue | Partial | section pages with search/filter exist; real curriculum is 1 lesson |
| B8 | Practice Lab: editor, language, starter, reset, run, output, instructions, hints, validation feedback | Implemented and verified (core) | e2e covers edit/run/result; "browser preview" is NOT provided and the UI must not claim it |
| B9 | Debugging Lab: broken scenario, evidence, hints, fix-and-rerun, root-cause explanation, independent vs hinted tracking | Partial | 1 debug exercise; root-cause reveal and a dedicated lab are Phase 3 |
| B10 | Projects: brief, requirements, milestones, tasks, starter workspace, automated checks, review checklist | Not implemented | Phase 6 (mini-project proposed Phase 3) |
| B11 | Knowledge Library: quick references, locator guide, assertion guide, CLI cheat sheet, common errors, framework patterns, interview notes, searchable | Placeholder | **Gap found by audit**: BUILD_PLAN had no phase for it. Now: each content phase contributes entries; searchable library UI built in Phase 7 |
| B12 | Learning modes: Learn, Practice, Challenge, Debug, Project, Interview | Partial | guided/debug/challenge exist; Project and Interview modes later |
| B13 | Hands-on balance 60-70% practical | Not implemented | design target; reviewed per phase |
| B14 | Lesson workflow (10 steps) and EX §31 16-section template | Partial | `locators-login` follows it; template enforced by a lint test is **not yet written** (Phase 2 task) |
| B15 | Beginner teaching rules (acronyms, expected output, common errors, small examples, analogies per EP §4) | Not implemented | applies to all Phase 2 content |

## C. AI features (MB §6; excluded from MVP by EX §35)
| ID | Requirement | Status |
|---|---|---|
| C1-C8 | AI Tutor, Code Mentor, Test Healer, Tutorial Generator, Exercise Generator, Interview Coach, Gap Analyzer, Bug Simulator | Deferred: intentionally excluded (EX §35). Non-AI equivalents are in scope: authored defect catalogue (`s14-flaky-diagnosis`) replaces the Bug Simulator; revision queue replaces the Gap Analyzer |
| C9 | Provider abstraction (`NullProvider`), app works with no key | Not implemented | optional; nothing depends on AI. Label "Coming later" if surfaced |

## D. Architecture, safety and privacy (MB §7, §11; EX §2; EP §6, §9)
| ID | Requirement | Status | Evidence |
|---|---|---|---|
| D1 | Execution in a local Node/Playwright child process, not in the browser | Implemented and verified | runner tests |
| D2 | Loopback-only (127.0.0.1) | Implemented and verified | netstat during/after e2e: only 127.0.0.1 |
| D3 | Fixed allowlisted commands, exercise-ID validation, no shell, argument arrays | Implemented and verified | runner tests, invalid-ID API test |
| D4 | Timeout, output cap, controlled cwd, sanitised env (no secrets), cleanup, kill tree | Implemented and verified | runner tests (hang, spam, env-dump fixtures); `.runtime/ws` empty after runs |
| D5 | One run at a time (409) | Implemented and verified | runner tests |
| D6 | Learner code cannot modify app source; no host fs access from the UI | Implemented but not verified | design only; needs a dedicated test in Phase 8 |
| D7 | Document residual risk (not a hostile-code sandbox) | Not implemented | `docs/SECURITY.md` (Phase 8) |
| D8 | No telemetry, no external calls, no AI | Implemented (none added) | re-verify in Phase 8 |
| D9 | Offline operation after approved setup | Implemented but not verified | verify in Phase 8 |
| D10 | Reset local progress with confirmation | Implemented and verified | e2e: reset requires confirmation |
| D11 | Backup export/import of progress | Implemented but not verified | routes exist; round-trip test needed |
| D12 | Never reset learner data; append-only migrations | Implemented and verified | persistence tests (v1-v3) |
| D13 | Synthetic data only; no organization data | Implemented | practice app uses fake data |
| D14 | Respect device security limits; no installs without approval | Implemented | pinned versions; Cucumber/axe/Allure deferred pending approval |
| D15 | Disable Run and say why if execution is unavailable | Implemented but not verified | UI path exists; unavailable-runtime case not tested |
| D16 | Execution: TS strictness shown separately (`tsc --noEmit --strict`) | Implemented and verified | runner returns `typeErrors`; node-mode test proves a type error stops an exercise being validated |
| D18 | Fast Node run mode for fundamentals (instant feedback; same safety rules) | Implemented and verified | `tests/execution/node-mode.test.ts` 7 tests (pass, fail, load error, TS strict, hang timeout, mutants against the real practice app, cleanup) |
| D17 | Practice app with mutants for behavioural validation | Implemented and verified | 5 mutants; content-integrity test |

## E. UX (MB §8)
| ID | Requirement | Status |
|---|---|---|
| E1 | Professional design system, desktop-first, light/dark theme | Implemented but not verified (theme toggle exists; no visual review done) |
| E2 | Loading/empty/error/success states; no do-nothing buttons; no fabricated charts | Implemented but not verified (manual browser smoke test not run) |
| E3 | Accessible controls and keyboard navigation | Not implemented as verified (no a11y test run on the academy UI) |
| E4 | "Coming later" for unfinished sections | Implemented and verified for section pages without lessons (visible in `SectionPage`) |

## F. Navigation (EX §3): 17 sections
| Section | Status |
|---|---|
| Dashboard | Implemented but not verified |
| Getting Started, Programming Foundations, Web Foundations, Testing & SDET Foundations | Placeholder ("Coming later"): Phase 2 |
| Playwright Academy | Partial: 1 lesson |
| Interactive Elements Lab | Placeholder: Phase 4 |
| API Testing Academy, Network Mocking Lab | Placeholder: Phase 4 |
| Framework Engineering, Debugging & Reliability Lab | Placeholder: Phase 3 |
| CI/CD & Reporting | Placeholder: Phase 3 (reporting) and Phase 6 (CI/CD) |
| Projects & Capstone | Placeholder: Phase 6 |
| Interview Centre | Placeholder: Phase 7 |
| Skill Mastery | Partial: page and engine exist; 11 of 51 skills defined |
| Knowledge Library | Placeholder: Phase 7 (content accrues from Phase 2) |
| Settings | Implemented but not verified |

## G. Skill Mastery (EX §30; MB §9; EP §7)
| ID | Requirement | Status | Notes |
|---|---|---|---|
| G1 | Six states; no mastery from views or one quiz | Implemented and verified | mastery engine tests |
| G2 | JS and TS evidence kept separate | Implemented and verified (engine) | keyed by (skill, language) |
| G3 | 37 listed skills + one per UI category | Implemented but not verified | the full registry (50 entries incl. 5 added by the audit: database-sql, pw-library, enterprise-standards, test-data-management, visual-regression-i18n) in `content/inventory/skills.json` now feeds the mastery engine (per-language skills expand to JS and TS entries; aliases get none). Old 11-skill file removed. Views/thresholds still Phase 5 |
| G4 | Evidence stored per skill (attempts, challenge, debug, assessment, project, last practice, notes) | Implemented but not verified | partial in store; assessment/project evidence not yet produced |
| G5 | Tracker views: readiness, JS vs TS, UI matrix, API/network, framework/debug/project, interview, revision, stale | Implemented (Phase 5), browser check pending | 7 tabs on /mastery; stale skills shown in the revision queue |
| G6 | Explain score calculation; no "objective competence" claim | Implemented (Phase 5), verified by engine tests | "Why this state?" box per skill: raw evidence, next step, plain disclaimer |
| G7 | Revision flags, stale suggestions, fresh-challenge re-tests, no automatic erase | Mostly implemented (Phase 5) | revision queue + stale flag; fresh re-test content comes with later phases |
| G8 | Export/backup, versioned migrations | Implemented but not verified | see D11 |
| G9 | Graduation evidence (MB §9.1, 12 items) | Not implemented | tracked in `assessments.json`: phases 2-7 |

## H. Stages 0-23 (EX §4-27). Topic-level detail: `docs/MASTER_CURRICULUM.md`
| Stage | Topic(s) | Build phase | Status |
|---|---|---|---|
| 0 | Computer, OS, terminal, web basics, devtools (5 topics) | 2 | Implemented and verified (reworked beginner-first after user review; awaiting second look): 14 lessons |
| 1 | Node.js, npm, practice project, JSON, debugging basics (5) | 2 | Implemented and verified (reworked beginner-first after user review; awaiting second look): 11 lessons |
| 2 | JavaScript (12 topics, async emphasis) | 2 | Implemented and verified (Phase 2; awaiting user browser review): 19 lessons |
| 3 | TypeScript (9 topics, independent track) | 2 | Implemented and verified (Phase 2; awaiting user browser review): 16 lessons |
| 4 | HTML/CSS/DOM/browser (7) | 2 | Implemented and verified (Phase 2; awaiting user browser review): 13 lessons (browser-architecture topic is text plus quiz) |
| 5 | Testing, test design, defects, Git (8) + Shop Inspector mini-project | 2 | Implemented and verified (Phase 2; awaiting user browser review): 16 lessons (quality-awareness is content depth) |
| 6 | Playwright fundamentals/setup (4) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review): 7 lessons (what-is is content depth; install and CLI are taught with scenarios, never a real shell) |
| 7 | Locators, actions, assertions, sync (7) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review): `locators-login` plus 13 lessons; file-chooser events, expect.poll and toPass are text only |
| 8 | Interactive Elements Lab (12) | 4 | Not implemented |
| 9 | Contexts, auth, state (5) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review): 7 lessons; setup projects taught with a config-object exercise (the runner cannot run a multi-project config); MFA, HTTPS and cross-browser are text and quiz only |
| 10 | Runner, config, execution (3) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review) (author-run; lead re-run listed in TEST_STATUS): 5 lessons; config, projects, sharding and parallel workers are config-object or command-word exercises, not applied |
| 11 | Fixtures (2) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review) (author-run; lead re-run listed in TEST_STATUS): 3 lessons |
| 12 | POM and framework (4) + e-commerce UI project (Phase 6) | 3 (project 6) | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review): 5 lessons; one learner file per exercise, so the full small framework and the rubric-assessed review are NOT built (Phase 6 project) |
| 13 | Test data, environments, database/SQL (4) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review): 5 lessons; SQL uses an in-memory node:sqlite database; CSV from disk not read |
| 14 | Debugging, diagnostics, flaky (4) | 3 | Implemented and verified by real-runner runs (Phase 3; awaiting user browser review) (author-run; lead re-run listed in TEST_STATUS): 8 lessons incl. 8-defect catalogue; Inspector and Trace Viewer taught from text and real command output (they run on the learner machine) |
| 15 | Reporting and metrics (2) | 3 | Implemented (reporters hands-on; metrics is content depth) |
| 16 | CI/CD and YAML (4) | 6 | Not implemented |
| 17 | Playwright Library and adjacent tools (2) | 3 | Implemented (library hands-on; adjacent tools and AI concepts content depth). **Conflict resolved:** the previous traceability said Phase 6, BUILD_PLAN said Phase 3; Phase 3 is used |
| 18 | API Testing Academy (7) | 4 | Not implemented |
| 19 | Network Mocking Lab (6) | 4 | Not implemented |
| 20 | Test strategy, enterprise standards, E2E strategy (3) | 6 | Not implemented |
| 21 | Accessibility, compatibility/i18n/visual, security (3) | 6 | Not implemented |
| 22 | Performance and reliability (1) | 6 | Not implemented |
| 23 | Professional communication (1) | 6 | Not implemented |

## I. Original Levels 1-24 (MB §4): all preserved via `legacyLevels`
| Level | Where it lives | Status |
|---|---|---|
| 1 | Stages 0, 1, 5 | Not implemented |
| 2 | Stage 2 | Not implemented |
| 3 | Stage 3 | Not implemented |
| 4 | Stages 0, 4 | Not implemented |
| 5 | Stage 6 | Not implemented |
| 6 | Stage 7 (+ tables in Stage 8) | Partial: 1 lesson |
| 7 | Stage 7 and Stage 8 | Built (Phase 3 and 4); Stage 8 12 topics, 13 lessons hands-on |
| 8 | Stage 7 | Not implemented |
| 9 | Stages 8, 9 | Not implemented |
| 10 | Stage 9 (+ API auth in Stage 18) | Not implemented |
| 11 | Stage 19 | Built (Phase 4): 7 lessons, hands-on; WebSocket/service worker/CORS exercised, see section P |
| 12 | Stages 10, 11 | Not implemented |
| 13 | Stage 18 | Built (Phase 4): 7 lessons, hands-on; banking/insurance API projects descoped, see section P |
| 14 | Stages 14, 15 | Not implemented |
| 15 | Stages 12, 13 | Not implemented |
| 16 | Stages 5, 13 | Not implemented |
| 17 | Stage 13 (`s13-database-sql`) | Not implemented. **Gap found by audit: was in no phase** |
| 18 | Stage 16 | Not implemented |
| 19 | Stages 5, 9, 19, 20, 21, 22 | Not implemented. **Gap found by audit: visual regression, i18n, WebSockets, multi-user were unplanned** |
| 20 | Stages 12, 15, 20, 23 | Not implemented |
| 21 | Projects 3, 6, 7, 8, 9 (+ mini-project) | Not implemented |
| 22 | none | **Excluded by user decision 2026-11-22** (BDD and Cucumber are out of scope entirely: no content, no dependency). Recorded in `structure.json` with reason |
| 23 | Stage 17 | Not implemented |
| 24 | Interview Centre, Stage 23 | Not implemented: Phase 7 |

## J. Projects (EX §28; MB Level 21)
| # | Project | MB project | Phase | Status |
|---|---|---|---|---|
| 1 | Web fundamentals playground | - | 2 | Not implemented (practice app has login + shop only) |
| 2 | Interactive Elements application | - | 4 | Not implemented |
| 3 | E-commerce UI automation | 1 | 6 | Not implemented (shop pages exist as a base) |
| 4 | API testing | - | 4 | Not implemented |
| 5 | Network mocking | - | 4 | Not implemented |
| 6 | Banking-style workflow | 2 | 6 | Not implemented |
| 7 | CRM | 3 | 6 | Not implemented |
| 8 | Insurance-style workflow | 5 | 6 | Not implemented |
| 9 | Enterprise Playwright framework | 4 | 6 | Not implemented |
| 10 | SDET capstone | - | 6 | Not implemented |

## K. Interview Centre (EX §29; MB L24) and assessments
| Requirement | Status |
|---|---|
| Questions for 15 areas across 4 bands (junior, intermediate, senior, lead) | Not implemented: Phase 7 |
| Competency shown per question; attempt before reveal; why wrong approaches fail; tracking; new questions for weak areas | Not implemented: Phase 7 |
| Coding/debug rounds reuse the runner; timed mock interviews (>= 3 for graduation) | Not implemented: Phase 7 |
| 13 readiness gates shown honestly; no job guarantee | Not implemented: Phase 7 |

## L. Documentation and final report (MB §12; EX §34, §37; EP §13)
| Item | Status |
|---|---|
| `CLAUDE.md` | Implemented |
| `docs/BUILD_PLAN.md`, `CONTRACTS.md`, `ARCHITECTURE_DECISIONS.md`, `PROJECT_STATE.md`, `TEST_STATUS.md` | Implemented |
| `docs/MASTER_CURRICULUM.md` (generated, test-guarded) | Implemented and verified |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Implemented (this file) |
| `README.md`, `docs/ARCHITECTURE.md`, `docs/CURRICULUM.md` (level mapping is in MASTER_CURRICULUM), `docs/SECURITY.md`, `docs/KNOWN_LIMITATIONS.md`, `docs/NEXT_PHASES.md`, `docs/TEST_REPORT.md` | Not implemented: Phase 8 |
| Final implementation report (EX §34, 14 items) | Not implemented: Phase 8 |

## M. Audit findings (omissions found against BUILD_PLAN, now in the baseline)
1. **MB Level 17 (database/SQL) had no phase.** Added `s13-database-sql` (Phase 3) using local `node:sqlite`; PostgreSQL/MySQL stay conceptual (no installs). New skill `database-sql`.
2. **MB Level 19 sub-items unplanned:** visual regression, i18n/l10n, WebSockets, multi-user workflows, network resilience, response-time assertions. Added to Stages 19, 20, 21, 22.
3. **MB Level 22 (BDD)** had no stage; the user then **excluded BDD/Cucumber entirely** (2026-11-22). Level 22 stays visible as EXCLUDED with the reason.
4. **Stage 17 phase conflict** between BUILD_PLAN (Phase 3) and the old traceability (Phase 6): resolved to Phase 3.
5. **Knowledge Library had no build phase.** Assigned (content from Phase 2, searchable UI Phase 7).
6. **Definition-of-Done item 12 (mini-project)** was scheduled in Phase 6. User decision 2026-11-22: a small, enjoyable mini-project ships in Phase 2 (Shop Inspector).
7. **Skills:** the EX list of 37 omitted database, BDD, Library, enterprise standards, data-driven testing and visual/i18n. Six skills added. Skill registry not yet wired to the mastery engine (Phase 5).
8. **Terminal, npm and Git lessons cannot run a real shell** (safety rule). Planned as scenario and output-interpretation exercises; limitation to be stated in `KNOWN_LIMITATIONS.md`.
9. **TS track needs `tsc --strict` output** (D16) before Phase 2 TS content can validate type errors.
10. **Lesson-template conformance** is a convention only; a content lint test is planned at the start of Phase 2.
11. **Section ids** in the inventory had drifted from the UI's; now aligned and test-guarded.

## N. Learning-experience requirements (user decision 2026-11-22; most important product requirement)
| ID | Requirement | Status | Notes |
|---|---|---|---|
| N1 | Interactive lessons: simple explanations, visual examples, analogies, real-world scenarios | Implemented and verified (structure guards); quality judged by the user review | lesson template in `docs/CONTENT_GUIDE.md`; `diagram` blocks and callouts need UI support |
| N2 | Small challenge after every concept, with instant feedback and explanation | Implemented and verified (e2e: checkpoint, node-mode run in about 1 s) | inline `{{exercise}}` and `{{check}}` markers (UI), node-mode runner gives ~1 s feedback (verified) |
| N3 | Progressive difficulty: quick win, guided, debug mission, boss challenge | In progress | encoded in lesson template and exercise kinds |
| N4 | Debugging missions and practical puzzles | In progress | one debug mission per hands-on lesson |
| N5 | Hands-on coding with visible execution results | Implemented and verified (runner + results panel) | per-test titles and teaching assertion messages shown |
| N6 | Encouraging feedback; mistakes are information; real output never hidden | Implemented and verified (e2e shows "Not quite yet" with first failing test and real results) | UI agent task: feedback layer over real RunResult |
| N7 | Achievements from real evidence only | Implemented and verified (engine unit tests; e2e toast on quiz completion) | engagement engine (pure function over stored events) |
| N8 | Streaks and skill milestones that reflect real practice and real mastery states | Implemented and verified (engine unit tests; e2e shows 1-day streak) | engagement engine + dashboard |
| N9 | Realistic connecting projects | Partial: Shop Inspector done; larger projects Phase 6 | Phase 2 Shop Inspector; larger projects Phase 6 |
| N10 | No compromise of depth for gamification | Ongoing review rule | every achievement maps to validated evidence; every activity validated by the runner or a scored quiz |

## O. Plain-wording requirement (user, 2026-11-23): all learner text easy and beginner friendly, all topics, all phases
| ID | Requirement | Status | Evidence |
|---|---|---|---|
| O1 | Short plain sentences (about 20 words, hard limit 30), no idioms, terms defined on first use | Implemented and verified for Phases 1-2 content | `tests/content/readability.test.ts`: 529 learner texts, 0 banned phrases, 0 sentences over 30 words (was 33 and 324); wording passes diffed against git HEAD |
| O2 | The rule binds future phases | Implemented | CLAUDE.md, CONTENT_GUIDE section 10, memory; the test baseline is empty so new content must be clean |
| O3 | Quality of explanation (not only length) | Not machine-checkable | needs the user's reading; the scorer cannot judge clarity |
| O4 | Beginner-first exercises in Getting Started (no programs from a blank page) | Implemented and verified | 100 exercises through the real runner (200 checks); judged by user review |

## P. Phase 4 (Interactive Elements Lab, API Testing Academy, Network Mocking Lab), built 2026-11-27
**Built:** 27 lessons, 81 exercises, 27 quizzes (JS and TS; s18-http-api-foundations is JS only because it is a shared topic). Stage 8: 13 lessons for 12 topics (dialogs split in 2). Stage 18: 7. Stage 19: 7 (WebSocket/service-worker/CORS split in 2). The practice app gained 46 planted defects (12 + 10 elements, 14 API, 10 network; 57 mutants in total) and the contracts `docs/LAB_CONTRACT_*.md`.
**Honest depth notes (nothing is silently dropped):**
- **DEFERRED TO PHASE 6 (user decision 2026-11-27):** s18-api-projects: banking and insurance API projects have no local API yet. The lesson says so, marks them "coming later" and gives a test-ideas plan only. The tickets API serves as the CRM-style CRUD project. Both APIs, with mutants and exercises, will be built with the Phase 6 projects. Not dropped.
- Cross-origin frames are text only (the lab has one origin). Canvas pixels and screenshot comparison are text only; touch is simulated by Playwright.
- Subtopics taught as lesson text and quiz questions without a running exercise: file chooser event, date-picker min/max and arrows, nested tables, virtualised list, context menu, carousel/stepper/breadcrumbs, lazy section "not loaded" state, debounce counting, feature-flag and chained-call mocks, `ws.connectToServer`, `route.continue` with changed headers, `context.route`, form/multipart bodies, basic-auth `httpCredentials`, token expiry, JSON Schema libraries.
- Multi-file API and network project frameworks stay in Phase 6.
- Contract corrections found by the Stage 19 author (kept in the lessons): HAR needs `updateContent: 'embed'`; an empty-state check needs `toBeVisible()`; Playwright adds CORS headers to mocked cross-origin answers.

## Q. Phase 6 (CI/CD, Stages 20-23, projects), built 2026-11-28
| Item | Status | Notes |
|---|---|---|
| Stage 16 CI/CD and YAML | Built, hands-on (5) and content (3) | YAML parsed with the yaml package; no real pipeline runs |
| Stages 20, 23 | Built, hands-on | rubric tasks are checklist-scored (planted problems, numbers, ordering), not judged |
| Stage 21 accessibility, compatibility, i18n, visual | Built, hands-on | Chromium only; real toHaveScreenshot baselines and axe are taught, not run |
| Stage 21 security, Stage 22 performance | Built, content depth | no exercises (kept honest) |
| Projects 3, 6, 7, 8, 9, 10 | Built, hands-on | milestone exercises, one learner file each; banking and insurance deferral from Phase 4 is closed |
| BDD/Cucumber | Excluded (user decision, Phase 2) | recorded |
| G9 graduation evidence | Partial | g09 and g11 now have content; g10 (mock interviews) and g12 are Phase 7 |

## R. Phase 7 (Interview Centre, Knowledge Library, readiness), built 2026-11-28
| Item | Status | Notes |
|---|---|---|
| Question bank by band and competency (EX s29) | Built | 162 questions, 15 areas; competency shown per question |
| Attempt before reveal | Implemented, server-enforced | public payload has no answers; open answers need an attempt |
| Coding and reasoning tasks reusing the runner | Built | 5 iv- round lessons, 15 exercises |
| Why common wrong approaches fail | Built | optionNotes and commonMistakes |
| Performance tracking, new questions for weak areas | Built | summary and weak areas; revision flag for skills with real mastery entries |
| Timed mock interviews (coding, debugging, design, verbal) | Built | 4 mocks; verbal and design parts are self-checked and labelled |
| Readiness gates r01-r13, graduation g01-g12 | Built | exact missing evidence shown; no job guarantee |
| Knowledge Library (7 collections) | Built | 66 entries, searchable |
| AI Interview Coach (MB 6.6) | Excluded from MVP (EX 35) | no AI dependency |
| Browser check of new pages | NOT done | Phase 8 |

## S. Phase 8 (hardening, audit, security), 2026-11-28
| Item | Status | Notes |
|---|---|---|
| Every inventory subtopic taught or exercised | Implemented and independently audited | 5 reviewers; about 50 thin or missing sub-items closed; remaining text-only items are listed in sections P and Q |
| Full exercise validation | Verified | 2,283 real-runner checks, 0 failing |
| Security (loopback, no stack traces, safe ids, runner rules) | Reviewed and fixed | DNS rebinding closed; learner code runs as the OS user (documented limit) |
| Fact check of interview and library claims | Done | 4 wrong, 3 imprecise claims corrected |
| Attempt before reveal | Server enforced | empty attempt gets 400 |
| Readability across interview and library | Enforced | scan extended; 0 debt |
| End-to-end | 19 of 19 | includes the Phase 5-7 pages |
| Final report | docs/FINAL_REPORT.md | states limits |
| G9 graduation evidence | Implemented | readiness.json g01-g12; shown with exact missing evidence |
