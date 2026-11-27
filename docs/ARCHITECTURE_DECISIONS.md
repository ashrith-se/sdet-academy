# Architecture Decisions

Format: decision, why, consequence. Newest last. Add an entry whenever a decision is made.

| # | Decision | Why | Consequence |
|---|---|---|---|
| 1 | Single npm package, no Docker/cloud/Redis | Master Brief: local-first, small MVP, managed computer | Everything runs with `npm run dev` |
| 2 | Playwright pinned **1.63.0** | Its browsers.json matches the browsers already cached; 1.65.1 needs chromium 1255 (not cached, downloads may be blocked) | Bump only after checking the cache |
| 3 | TypeScript pinned **5.9.3** | `npm install` pulled TS 7.0.2, which `typescript-eslint` rejects (peer range < 6.1) | Revisit when typescript-eslint supports TS 7 |
| 4 | Persistence: built-in `node:sqlite` with append-only migrations; JSON-file fallback | No native compile step on a managed laptop; verified working on Node 24 | `.data/academy.db` is never reset by upgrades |
| 5 | Editor: CodeMirror 6 (`@uiw/react-codemirror`) | Bundles locally, no CDN or worker config; Monaco's default loader fetches from a CDN | Can swap to Monaco later behind the editor component |
| 6 | Express 5 API on 127.0.0.1:4310; practice app 127.0.0.1:4320; Vite 5173 proxies `/api` | Loopback only; simple | Never bind 0.0.0.0 |
| 7 | Execution: child process, `shell:false`, argument array, sanitised env, per-run temp workspace, timeout, output cap, Windows process-tree kill, one run at a time | Brief section 7.2 safety requirements | Not a hardened sandbox; documented in SECURITY.md (to write) |
| 8 | **Behavioural validation with mutants**: a learner test must pass on the real app and fail on each defect variant (cookie/header `mutant=<id>`) | Prevents "passes because it asserts nothing"; Brief requires validating behaviour not keywords | Runs per exercise are multiples of one run; watch latency |
| 9 | Mastery: pure function over stored evidence, keyed by (skillId, language shared/js/ts) | Expansion 30.3: JS and TS never merged; no mastery from views or a quiz alone | Thresholds in `MASTERY_CONFIG` |
| 10 | Parallel work via Agent-tool subagents in the SAME tree with disjoint directories (no worktrees) | Worktrees would lack `node_modules`; ownership table prevents overlap | Lead installs all deps up front; agents may not run `npm install` |
| 11 | Content separated from UI: `content/curriculum.json`, `lessons/*.md`, `exercises/<id>/` | Brief 4: do not hard-code lessons into components | Loader validates references at startup |
| 12 | AI: none in the MVP; only a future provider interface | Both specs: no AI dependency | Placeholders labelled "Coming later" |
| 13 | Curriculum spine = Expansion Stages 0-23; each original Level 1-24 mapped via `legacyLevel`; every lesson has `depth` | Expansion 32/35: preserve all levels, be honest about depth | Mapping table goes in `docs/CURRICULUM.md` |
| 14 | **Curriculum baseline is data, guarded by a test** (`content/inventory/*.json`, generated `docs/MASTER_CURRICULUM.md`) | The user requires one complete baseline up front with nothing silently dropped; ad-hoc lessons caused gaps (MB Level 17 had no phase) | Add topics to the inventory first; `npm run curriculum:doc` regenerates the doc; the test fails on drift, dropped stages/levels/skills, or unattached lessons |
| 15 | Phase 3 content is validated serially, one author group at a time, with a raised vitest timeout (`--testTimeout=400000`) | Six authors running real Playwright in parallel saturated the machine (100% CPU, 40+ node processes) and caused false timeouts at the runner 45 s tsc limit and the 120 s test limit | Run `exercises.test.ts` on a quiet machine; never validate while authors run. The runner allows one learner file per exercise, so multi-file frameworks, real multi-project configs and parallel workers are taught with config-object and command-word exercises and labelled honestly. One hidden spec (s09 http-auth) starts a loopback-only http server on port 0 and closes it afterwards |

## 2026-11-27 Phase 4: lab modules in the practice app
Decision: the practice app grows through `src/practice-app/labs/*` modules (`LabModule { mutants, register(app, ctx) }`). `ctx` gives mutants(req), identify(req) (existing login tokens) and onReset(fn). Mutant ids are merged into the core registry; lab prefixes are `lab-`, `api-`, `net-`. Pages read active mutants from `/api/flags` (the runner sends the `x-mutant` header) and set a ready flag on `<body>`. Reason: four agents could build in parallel without touching shared files. The WebSocket server attaches to the http server found on the first request (`req.socket.server`), so `index.ts` needed no change. No new dependency.
