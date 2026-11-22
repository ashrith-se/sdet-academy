# SDET Learning Academy — instructions for Claude Code sessions

**Read first, in order:** `docs/PROJECT_STATE.md` (where we are), `docs/CONTRACTS.md` (interfaces and file ownership), `docs/ARCHITECTURE_DECISIONS.md`, `docs/TEST_STATUS.md`. The original specs are the three `*.md` files in the repo root; the approved plan is `docs/BUILD_PLAN.md`.

## What this is
A local-first, single-user learning app that takes a beginner to an interview-ready SDET/Playwright engineer, in JavaScript and TypeScript. Learners write code, and it runs as a real Playwright test against a local practice app. No cloud, no AI dependency, no telemetry.

## Stack and commands
Node 24, npm, TypeScript 5.9.3 (pinned: typescript-eslint does not support TS 7), Express 5, React 19 + Vite + Tailwind v4, CodeMirror 6, `node:sqlite`, Vitest, **`@playwright/test` pinned to 1.63.0** (it matches the browsers already cached in `%LOCALAPPDATA%\ms-playwright`; never download browsers or bump the version without checking `node_modules/playwright-core/browsers.json` against the cache).
- `npm run dev` (api 4310 + practice app 4320 + web 5173), `npm run typecheck`, `npm test`, `npm run lint`, `npm run build`, `npm start`.
- All servers bind `127.0.0.1` only.

## Rules that must not be broken
1. **Never fake a result.** Pass/fail comes from the real process exit code. If execution is unavailable, disable Run and say why.
2. **Validation is behavioural.** A learner test must pass against the app AND fail against each listed "mutant" (defect) before it counts as validated. Keyword checks only coach.
3. **Safety:** runner uses `shell:false` and argument arrays, sanitised env, timeouts, output caps, temp workspaces under `.runtime/`, cleanup in `finally`. No arbitrary shell or host filesystem access from the UI.
4. **Mastery is evidence-based and JS/TS are tracked separately.** Opening a lesson or passing a quiz alone never gives mastery.
5. **Never reset or overwrite learner data** (`.data/academy.db`); migrations are append-only.
6. **Do not claim a feature works because a page exists.** Label unfinished sections "Coming later"; every lesson has an honest `depth` (hands-on / content / outline).
7. Synthetic data only. Respect device security limits: no admin, no bypassing controls, no installs without approval (project-local npm from the public npm registry IS approved; nothing else).
8. Keep file ownership from `docs/CONTRACTS.md` when parallel agents are used. `src/shared/schemas.ts` changes go through the lead.
9. Do not rewrite the architecture; continue from the actual codebase.

## Session protocol
- Start: read `docs/PROJECT_STATE.md`, run `git log --oneline -10` and `git status`.
- At every milestone: update `PROJECT_STATE.md`, `TEST_STATUS.md` (real results only), and `REQUIREMENTS_TRACEABILITY.md`; add to `ARCHITECTURE_DECISIONS.md` when a decision is made. Commit locally per validated phase (no remote).
- Before ending a session: `PROJECT_STATE.md` must say exactly what is done, in progress, and next.
- Report test results exactly as run. Never write "passed" for something not executed.
- Shell note: Git Bash on Windows. Very large heredocs can fail to parse; use the Write tool for big files. A failing command in an `&&` chain silently skips the rest.

## Curriculum governance (do not skip)
- The curriculum baseline is `content/inventory/*.json` (rendered to `docs/MASTER_CURRICULUM.md` with `npm run curriculum:doc`). Add or change a topic THERE first, regenerate, then write the lesson and attach it via `lessonIds`. Never add one-off lessons.
- Nothing from the three spec files may be dropped silently. Descoping needs a `deferredReason` and the user's approval, and must appear in `docs/REQUIREMENTS_TRACEABILITY.md`.
- Terminology: "Phase 0-8" = build phases; "Stage 0-23" = curriculum units; "Level 1-24" = original Master Brief levels. After each phase, report and wait for the user's go-ahead.

## Plain wording is a hard rule (user requirement, all topics and phases)
Everything a learner reads (lessons, missions, exercise instructions, hints, assertion messages, quiz questions and explanations, UI copy) must be easy to follow and beginner friendly: short sentences (about 20 words), one idea per sentence, plain verbs, terms defined on first use, concrete example before the definition, expected output shown. No idioms or shortcuts ("tell X from Y", "spot", "rule of thumb", "under the hood", "gotcha"). Write for a 12-year-old whose second language is English. See docs/CONTENT_GUIDE.md sections 9 and 10; `tests/content/readability.test.ts` enforces it and its baseline may only go down. Brief every content author with these rules.
