# SDET Learning Academy — Implementation Plan

## Context
`C:\project` is greenfield: it holds only the three spec files (Master Brief, Expansion, Execution Prompt), with no code and no git. I read them as one specification:
- **Master Brief**: product vision, a 24-level Playwright curriculum, a local-first architecture, execution safety, the Definition of Done (a learner learns → writes → runs real Playwright → debugs → completes a challenge → progress persists), and the docs set.
- **Expansion** (additive): beginner Stages 0–23 (terminal, Node/npm, JS, TS, web, testing/SDET), three dedicated labs (Interactive Elements, API Testing, Network Mocking), an evidence-based Skill Mastery Tracker with 37 skills and separate JS/TS evidence, 10 projects, the Interview Centre, and a traceability matrix.
- **Execution Prompt**: priorities (my learning first, practical work, the full journey), an 8-phase sequence, quality gates and the final report.

**Environment found:** Node 24.22.1, npm 11.19.1, Git 2.55. npm uses the public npm registry, which is approved for project-local installs. Playwright browsers are already cached in `%LOCALAPPDATA%\ms-playwright` (chromium-1243, firefox-1543, webkit-2359), so no browser download is needed. `@playwright/test` latest is 1.65.1. There is no pnpm, no Docker and no admin access.

**User decisions:** project-local npm installs from the public npm registry are approved. Build the full curriculum map plus deep hands-on vertical slices, with an honest depth status per topic. Run a local `git init` and commit at each phase checkpoint.

**Agent capability:** Agent-tool subagents are available (Explore/Plan/general-purpose), including `isolation: "worktree"`. A named "agent team" feature is not exposed, so the lead (me) fans out parallel subagents with bounded ownership, then reviews, integrates and tests their work myself.

---

## Architecture (single npm package, no Docker, no cloud)

```
C:\project
├─ package.json            scripts: dev, start, build, typecheck, lint, test, test:content, test:e2e
├─ content/                curriculum data (separate from UI)
│  ├─ curriculum.json      tracks → stages → lessons (with legacyLevel mapping 1–24)
│  ├─ lessons/<id>.md      lesson body (frontmatter + sections per the lesson template)
│  ├─ exercises/<id>/      exercise.json, starter.{js,ts}, solution.{js,ts}, broken.{js,ts},
│  │                       validate.spec.ts (hidden), hints.json
│  ├─ skills.json          37 skills (+ one per UI-element category), language: shared|js|ts
│  ├─ quizzes/, interview/, knowledge/, projects/
├─ src/shared/             zod schemas + TS types (Lesson, Exercise, Skill, Attempt, RunResult, API DTOs)
├─ src/server/             Express 5 API on 127.0.0.1:4310
│  ├─ execution/           runner, workspace mgr, process-tree kill, output cap, JSON-report parser
│  ├─ persistence/         node:sqlite repository + migrations (JSON-file fallback, same interface)
│  ├─ mastery/             pure evidence → mastery-state engine (configurable thresholds)
│  └─ routes/              /api/curriculum, /api/run, /api/progress, /api/mastery, /api/backup
├─ src/practice-app/       synthetic target app + REST API on 127.0.0.1:4320 (vanilla HTML/JS)
│  ├─ pages/               login, shop, interactive-elements/*, network-lab/*, bank, crm, insurance
│  ├─ api/                 users/auth(token), products, cart, orders, accounts, crm, policies; /__reset
│  └─ variants/            "mutant" defects toggled by cookie for behavioural validation
├─ src/web/                React 19 + Vite + TS + Tailwind v4 + React Router + CodeMirror 6
├─ tests/unit, tests/integration, tests/e2e (Playwright tests of the academy itself)
├─ .runtime/ (gitignored)  temp exercise workspaces    .data/ (gitignored) academy.db
└─ docs/                   BUILD_PLAN, ARCHITECTURE, CURRICULUM, SECURITY, KNOWN_LIMITATIONS,
                           NEXT_PHASES, TRACEABILITY, TEST_REPORT; README.md, CLAUDE.md
```

**Key decisions (all low-risk and reversible):**
- **Editor: CodeMirror 6.** It bundles locally, has no CDN or worker setup and is light. Monaco's default React loader pulls from a CDN, which is a risk on a restricted network. I can swap to Monaco later behind the `editor` module.
- **Persistence: built-in `node:sqlite`.** It has no native compile step (better-sqlite3 needs one, which is risky on a managed laptop). I'll verify it in Phase 0 and fall back to an atomic JSON-file store if needed. Versioned migrations mean progress is never reset.
- **Playwright pinned to the version whose `browsers.json` matches the cached chromium-1243.** I'll verify this after install so nothing downloads.
- **Ports:** web 5173, API 4310, practice app 4320. All bind to `127.0.0.1`, and Vite proxies `/api`. `npm start` builds the web app and serves it from the API process, plus the practice app.
- **AI:** only an `src/server/ai/` provider interface with a `NullProvider`. AI is not wired into the UI and the README marks it "Coming later".

### Execution model (the core: no fake results)
1. The UI posts `{exerciseId, language, code, mode}`. The server validates the request with zod against known exercise IDs.
2. The server creates `.runtime/ws/<uuid>/`, copies only the exercise's permitted files, writes the learner file under a fixed filename, and generates a fixed `playwright.config` (baseURL = practice app, single worker, trace/screenshot on failure, JSON reporter).
3. It spawns `process.execPath node_modules/@playwright/test/cli.js test …` with an **argument array and `shell:false`**. The env is sanitised (PATH, SystemRoot, TEMP→workspace, browser path only, no secrets). There is a 60 s timeout, a 256 KB output cap, Windows process-tree kill (`taskkill /T /F` with array args), and one run at a time (a second request gets HTTP 409).
4. It parses the JSON report into `RunResult` (per-test status, duration, error message and stack, stdout/stderr, screenshot). The overall status comes from the exit code.
5. TS track: it also runs `tsc --noEmit --strict` and shows compiler errors separately.
6. It cleans the workspace in `finally`, and sweeps stale workspaces on startup.

**Behavioural validation (not keyword matching):**
- (a) The learner's test must pass against the real practice app.
- (b) **Mutation check:** the same test is re-run with a practice-app defect enabled by cookie (for example, the success message is missing or the wrong row is deleted), and it must fail. This proves the assertions mean something.
- (c) Hidden `validate.spec.ts` checks outcomes, for example that API state changed or the right file was downloaded.
- (d) JS/TS fundamentals exercises: the hidden spec imports the learner's module and asserts behaviour.
- Static checks such as `waitForTimeout` or a missing `await` only produce coaching hints. They never decide a pass.

Terminal, npm and Git lessons cannot safely get a browser shell. The learner practises in their own terminal with expected output shown, and the evidence is scenario and output-interpretation assessments, plus a package.json exercise validated structurally and through `node`-run module tests. This limitation will be documented.

### Mastery
Evidence per skill is keyed by `(skillId, language: shared|js|ts)`. The states are Not started → Learning (lesson reviewed) → Practising (guided attempt) → Practically competent (independent challenge passed) → Advanced (debug challenge plus project evidence) → Mastered (assessment ≥ threshold plus an explain-your-approach response). It is a pure function with unit tests and its thresholds are shown in the UI. Revision flags and stale detection are included. Mastery is never erased by time, and there is JSON export/import backup.

### Navigation (merged from both briefs, no duplicates)
Dashboard · Getting Started · Programming Foundations (JS | TS tracks) · Web Foundations · Testing & SDET Foundations · Playwright Academy (= the original "Academy") · Interactive Elements Lab · API Testing Academy · Network Mocking Lab · Framework Engineering · Debugging & Reliability Lab · CI/CD & Reporting · Projects & Capstone · Interview Centre · Skill Mastery (= the original "Skill Analytics") · Knowledge Library · Settings. The Practice Lab editor is reused inside every lab. A section that is not built yet shows "Coming later" with its planned scope. No section looks finished when it isn't.

**Curriculum:** Expansion Stages 0–23 form the spine. Each of the original Levels 1–24 is mapped to a stage via `legacyLevel`, and none is dropped (the mapping table goes in `docs/CURRICULUM.md`). Every lesson carries `depth: hands-on | content | outline`, which the UI and the traceability matrix show honestly.

---

## Phases (each ends with validation + checkpoint commit)

Parallel subagents use `isolation: "worktree"`. Each gets a brief with its objective, owned directories, files it must not touch, the contracts in `src/shared`, acceptance criteria, required tests, and a report format. I review the diff, run the tests and merge.

**Phase 0 — Recon, contracts, spike (lead only)**
- `git init`, `.gitignore`, `package.json`, TS/ESLint/Prettier/Vitest config, and the dependency install with the Playwright version pin verified.
- Check that `node:sqlite` works.
- `src/shared` schemas and API contracts.
- **Spike:** spawn one real JS test and one real TS Playwright test against a minimal practice page through the runner, and confirm pass/fail matches the exit code.
- Write `docs/BUILD_PLAN.md`, `docs/ARCHITECTURE.md`, and a skeleton `docs/TRACEABILITY.md` (one row per requirement from both briefs).

**Phase 1 — Core vertical slice (4 parallel agents)**
- *Runtime agent:* `src/server/execution` plus unit/integration tests (timeout, output cap, cleanup, kill, 409, invalid ID).
- *Practice-app agent:* `src/practice-app` with login, shop skeleton, auth/products API, variant/mutant mechanism and `/__reset`.
- *Persistence agent:* `src/server/persistence`, `mastery`, the progress/backup routes, and migration tests.
- *UI agent:* `src/web` with the design system, shell/nav, dashboard, curriculum browser with search/filter, lesson player, and editor + results panel (reset/run/hints/validation feedback) against the real API.
- *Lead:* integrates and authors the first full lesson, **Locators: login with getByLabel/getByRole**, in JS and TS. It has guided, debug (fragile CSS selector), challenge and quiz parts.
- **Gate:** academy E2E covers Master Brief DoD items 1–11 and persistence survives a restart.

**Phase 2 — Learning foundations, Stages 0–5 (3 parallel content agents)**
- Computer/OS/terminal, Node.js, npm, Git, JS (async emphasis), TS (an independent track with its own exercises), HTML/CSS/DOM/browser/HTTP, and testing/SDET fundamentals with test-design exercises.
- The original Levels 1–4 are mapped here.
- Content-integrity tests: schema, prerequisites resolve, every reference solution passes and every starter/broken variant fails.

**Phase 3 — Playwright Academy (2–3 agents)**
- Stages 6–7 and 9–14 (original L5–L16, L23): setup, locators, actions/assertions/sync, contexts/auth/storage state, runner/config/projects, fixtures, POM/framework, test data/env, debugging (failure screenshots, downloadable traces with the `show-trace` command), reporting, and Playwright Library.

**Phase 4 — Specialised labs (3 parallel agents)**
- *Interactive Elements:* every category in Expansion §12 as live local pages, using the 13-step lesson format with JS/TS exercises and validators. Canvas limits are stated honestly.
- *API Testing Academy:* local synthetic REST endpoints with token auth, 401/403, CRUD, pagination, cleanup, and APIRequestContext exercises including API+UI.
- *Network Mocking Lab:* scenario pages (empty, delay/spinner, 4xx/5xx/429, retry, malformed, offline, suggestions, pagination) with `page.route`/`context.route`/fulfill/continue/abort/fetch/unroute exercises and local HAR record/replay. API usage is verified against the installed Playwright version.

**Phase 5 — Skill Mastery Tracker complete**
- All 37 skills plus one per UI category, with separate JS/TS evidence.
- Views: readiness, JS vs TS, UI matrix, API/network, needs revision, stale. The score explanation, revision queue, export/import and migration tests are included.

**Phase 6 — Enterprise SDET + projects (2–3 agents)**
- CI/CD and YAML (a sample GitHub Actions workflow with a YAML-validating exercise; no real pipeline), reporting (JUnit/HTML reporters), accessibility (axe only if approved; otherwise semantic/keyboard tests), enterprise standards, BDD (content depth; a playwright-bdd dependency is deferred pending approval), and performance/security awareness.
- Projects: **e-commerce mini-project and API project built deep**. Banking, CRM and insurance get local apps with brief, milestones and starter tests where time allows. The rest are marked by depth.

**Phase 7 — Interview Centre & assessments**
- Question bank by band (Junior → Lead) and by competency, with attempt-before-reveal, coding/debug rounds that reuse the runner, performance tracking feeding the revision queue, and readiness gates showing gaps honestly.

**Phase 8 — Hardening & handover**
- Full lint, typecheck, unit, integration, content and E2E runs; `/security-review`; verify loopback binding, no leftover processes, temp cleanup, offline operation, and no external calls.
- Complete the docs, `TRACEABILITY.md` (statuses per Expansion §37), `TEST_REPORT.md` (real results only), and the final report per Expansion §34 and Execution Prompt §13.

Priority if time is tight follows Master Brief §10: execution and the learning loop come before breadth and polish.

---

## Verification (every phase)
- `npm run typecheck && npm run lint && npm test` (Vitest: schemas, mastery engine, persistence/migrations, runner safety).
- `npm run test:content`: every exercise's solution passes, starter and broken versions fail, and mutants are caught. This runs through the real runner, which proves validators are behavioural.
- `npm run test:e2e`: Playwright drives the academy UI through the learner journey (open lesson → edit → run → real result → fix broken test → challenge → refresh/restart → progress retained).
- Manual smoke via the `run` skill, a `netstat` check that only 127.0.0.1 is bound, and a check for no orphan `node`/browser processes after timeouts.
- Results are reported exactly as executed. Failures are listed, never hidden. Checkpoint commit after the phase passes.

---

## Amendment 2026-11-22: curriculum baseline (supersedes phase assignments above where they differ)
After a completeness audit against all three specs, the full curriculum is now defined as data in `content/inventory/*.json` and rendered to `docs/MASTER_CURRICULUM.md` (122 topics, 51 skills, 10 projects). Changes to the phase plan:
- **Phase 3** also covers: Stage 13 database/SQL (MB Level 17), Stage 15 reporting, Stage 17 Playwright Library (resolves the Phase 3 vs 6 conflict), Stage 14 authored defect catalogue (8 defects), and the **proposed** login/e-commerce mini-project (needs user approval; was Phase 6).
- **Phase 4** also covers WebSockets/service worker/CORS (MB Level 19 parts) in the Network lab.
- **Phase 6** also covers visual regression, i18n, multi-user E2E strategy, and BDD (content depth; Cucumber dependency deferred pending approval).
- **Phase 7** also owns the searchable Knowledge Library UI; content for it accrues from Phase 2.
- **Phase 2 start tasks:** add `tsc --strict` output to the runner for the TS track; add a lesson-template conformance test.
Rule: add a topic to the inventory before writing any lesson for it. A lesson must attach to exactly one inventory topic (enforced by `tests/content/inventory.test.ts`).

## Amendment 2 (2026-11-22): user decisions, learning experience, Phase 2 start
- **BDD and Cucumber are excluded entirely** (MB Level 22): no content, no dependency. Recorded as an excluded level, not silently dropped.
- **Mini-project moved to Phase 2** as "Shop Inspector": a small, playful end-to-end project using only Stage 0-5 skills (plain JS/TS test robot against the practice-shop API, two planted bugs to catch). The Playwright e-commerce project stays in Phase 6.
- **Level 13 (API testing, Stage 18) and Level 17 (databases/SQL, Stage 13), plus Level 23 (Playwright Library, Stage 17), are all in the baseline** (Phases 4, 3 and 3).
- **Learning experience is the top product requirement**: interactive, playful, visual, instant feedback, achievements/streaks/milestones from real evidence, debug missions, no loss of technical depth. See `docs/CONTENT_GUIDE.md` and `docs/REQUIREMENTS_TRACEABILITY.md` section N.
- **Platform work done at Phase 2 start (lead):** fast Node run mode (about 1 s feedback; 7 real-run tests), quiz engine and API, skill registry reconciled with mastery (50 skills, JS/TS expanded), lessons declare their inventory `topic`, curriculum fragments (`content/curriculum.d/`), per-author work areas and `scripts/content-tool.ts`.
- **Phase 2 fan-out:** 1 engagement/UI agent (quiz UI, inline markers, feedback layer, achievements, streaks, milestones) and 4 content authors (Stages 0+1, Stage 2, Stage 3, Stage 4+5 incl. mini-project). The lead reviews and verifies all of it; reports are not trusted.
