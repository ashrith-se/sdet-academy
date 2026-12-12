# Interview Centre and Knowledge Library: content format (Phase 7)

Authors write under `content/_wip/<author>/` and install with `npx tsx scripts/content-tool.ts sandbox|install <author>`. Check files with `npx tsx scripts/interview-check.ts content/_wip/<author>` before installing. The schemas are in `src/shared/schemas.ts` (`InterviewQuestion`, `MockDef`, `LibraryMeta`). All learner-facing words follow the plain-language rules in `CONTENT_GUIDE.md` (short sentences, no idioms, terms defined, no promise of a job).

## Question bank: `interview/<area>.json`
One file per area. File name = area id. The 15 area ids: computer-terminal, node-npm, js-async, typescript, web-browser, http-testing, git, playwright-ui, api-auth, network-mocking, framework-design, debugging-flaky, cicd-yaml, sdet-scenarios, architecture-communication.
```json
{ "area": "js-async", "questions": [ { "id": "iq-js-async-001", "area": "js-async", "band": "junior",
  "kind": "choice", "competency": "Predict the order of output with await",
  "prompt": "What does this print? ...", "options": ["..."], "answer": [1], "multi": false,
  "explanation": "Why the right answer is right.", "optionNotes": { "0": "Why this tempting option fails." },
  "skills": ["async-await"] } ] }
```
- `band`: junior, intermediate, senior, lead. Give every area questions for at least three bands (junior and intermediate always).
- `kind: "choice"`: auto-marked. Needs `options`, `answer` (indexes), `explanation`. Vary where the right answer sits. Use `multi: true` for select-all.
- `kind: "open"`: the learner writes an answer first, then reveals the model answer and rates themselves against `keyPoints` (2-8 short points). Needs `keyPoints`, `modelAnswer`; add `commonMistakes` (why common wrong approaches fail) and `followUps`.
- `competency`: one plain line naming what the question assesses. Shown to the learner.
- `skills`: ids from `content/inventory/skills.json`.
- Question ids: `iq-<area>-NNN`, unique. Test understanding and reasoning, not memorised facts. Code in prompts must really run as written; verify against Node 24, TypeScript 5.9.3 and Playwright 1.63.0.

## Mock interviews: `interview/mocks.json`
`{ "mocks": [ MockDef ] }`. A mock has N questions (chosen from the bank by band), one coding or debug round (a lesson whose id starts with `iv-`, run by the normal runner) and one verbal explanation prompt with 3+ key points the learner ticks. Timed in the UI. The academy cannot judge spoken answers: the learner self-checks.

## Knowledge Library: `library/<collection>/<entry-id>.md`
Collections: quick-references, locator-guide, assertion-guide, cli-cheat-sheet, common-errors, framework-patterns, interview-notes. Entry file:
```
---
title: Locator order of preference
tags: locators, getByRole, getByTestId
---
Markdown body (80+ characters). Short sections, small tables, tiny code blocks, "In plain English:" lines.
```
Facts must be true for the installed versions. Common-errors entries quote real error text. Entries may use the same `diagram` fences as lessons.
