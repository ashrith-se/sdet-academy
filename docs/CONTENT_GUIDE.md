# Content Guide (read before authoring any lesson)

The goal is an academy that is **fun to use and technically deep**. The learner should feel they are playing, exploring and building while becoming a skilled SDET. Gamification never replaces depth: every activity teaches and validates a real skill. Real execution, real pass/fail, no fake results.

Terminology: **Phase 0-8** = build phases. **Stage 0-23** = curriculum units. **Level 1-24** = original Master Brief levels. The curriculum baseline is `content/inventory/*.json` (read your topics there: id, subtopics, practice, skills). You may not drop a subtopic: every subtopic of your topic must be taught somewhere in your lesson(s) (you may split a topic into 2-3 lessons if needed; then each lesson carries the same `topic`).

## 1. The learning loop of every lesson (the "mission")
Each lesson is a short mission, 15-40 minutes, with this shape:

1. `**Mission:**` one sentence saying what the learner will be able to DO ("By the end you can read any package.json and predict what `npm run` will do").
2. **Hook:** a 2-4 sentence real-world scenario (a flaky checkout, a teammate's broken script). Relatable, not businesslike.
3. **Concepts, 2-4 per lesson.** For each concept: plain-language explanation (define every acronym on first use), a relatable analogy (`> **Analogy:** ...`), a small visual (a ```` ```diagram ```` fence: boxes/arrows in ASCII, or a small table), a tiny worked example with expected output shown. Then immediately a **micro-challenge** (2-5 lines of learner code, or one question) placed with a marker (section 6). Instant feedback, then the next concept.
4. `> **Common mistake:** ...` callouts where learners really slip.
5. **Debug mission:** a realistic broken thing to diagnose and fix (exercise kind `debug`). Frame it as a mystery to solve.
6. **Boss challenge:** an independent task with no step-by-step help (kind `challenge`). Solution hidden until requested.
7. **Check yourself:** a quiz (4-6 questions) that tests understanding, not memorising, with explanations.
8. `> **Interview connection:** ...` one or two likely questions and what a good answer contains.
9. **What you just unlocked / next:** what skill this adds, what comes next.

Tone: friendly, direct, encouraging. Mistakes are information ("Nice, this error tells us exactly where to look"), never failure. No condescension, no filler, no walls of text, no unexplained code blocks. Short paragraphs. Never claim something works unless the exercise really runs it.

Beginner rules (EX §31): define acronyms on first use; explain a command before asking the learner to run it; show expected terminal output; explain common errors; small examples before abstractions; guided work first, independent work later; never assume basics are obvious.

**Honest depth:** each lesson has `depth`. `hands-on` = real exercise(s) executed and validated through the runner. `content` = explanation + quiz, no runnable exercise. Never label something `hands-on` unless an exercise really runs. Terminal/Git/OS lessons cannot give the learner a real shell (safety rule): teach with scenarios, output interpretation, predict-the-output and "build the command/answer in code" exercises, and say so plainly in the lesson ("this lesson is practised with scenarios because the academy never gives a browser page a shell").

## 2. Files and ownership
Work ONLY under `content/_wip/<author>/` using the same folders as `content/`:
```
content/_wip/<author>/lessons/<lessonId>.md
content/_wip/<author>/exercises/<exerciseId>/{exercise.json, starter.js|ts, solution.js|ts, validate.node.js|ts | validate.spec.js|ts, README optional}
content/_wip/<author>/quizzes/<quizId>.json
content/_wip/<author>/curriculum.d/<author>.json      { "lessons": [ ...LessonMeta ] }  (this one file is yours alone)
```
Do not edit anything else under `content/`, nor `src/**`, `docs/**`, `package.json`, or other authors' folders. Do not run `npm install`. If you need a new dependency, a schema change, or a UI feature, say so in your report.

Workflow:
1. `npx tsx scripts/content-tool.ts sandbox <author>` builds `.runtime/sandbox/<author>/content` (content + your overlay), validates it like the server does, and prints the path.
2. Test your exercises with the real runner: `ACADEMY_CONTENT_DIR=<sandbox path> npx vitest run tests/content/exercises.test.ts -t "<exerciseId>"`. Reference solution must pass and be `validated`; the starter must NOT be validated.
3. When a lesson (md + exercises + quiz + fragment entry) is complete and the sandbox is green: `npx tsx scripts/content-tool.ts install <author>`. This copies your overlay into `content/` so the shared tree never contains half-written lessons. Re-run sandbox + install whenever you add more.
4. Never run the whole test suite; only your exercises. The lead runs everything at the end and regenerates `docs/MASTER_CURRICULUM.md`.

IDs: lowercase `a-z0-9-`. Lesson id should start with the stage, e.g. `s02-closures`. Exercise ids start with the lesson id, e.g. `s02-closures-counter`. Quiz id = lesson id + `-quiz`.

## 3. Lesson metadata (`curriculum.d/<author>.json`)
```json
{ "lessons": [ {
  "id": "s02-closures", "title": "Closures: functions that remember", "topic": "s02-functions-scope-closures",
  "stage": 2, "legacyLevel": 2, "section": "programming-foundations",
  "languages": ["js"], "prerequisites": ["s02-functions"], "skills": ["javascript"],
  "minutes": 25, "depth": "hands-on",
  "exerciseIds": ["s02-closures-counter", "s02-closures-debug", "s02-closures-boss"], "quizId": "s02-closures-quiz"
} ] }
```
`topic` must be an inventory topic id; `section` must match the stage's section in `content/inventory/structure.json`; `skills` are ids from `content/inventory/skills.json` (per-language skills are matched to the learner's JS/TS evidence automatically). Prerequisites must be lessons that exist (installed or earlier in your fragment) and should form a sensible path (earlier lessons first). Stage 2 lessons are `languages: ["js"]`, Stage 3 `["ts"]`. Shared stages (0, 1, 4, 5) offer JS exercises (`["js"]`; add `ts` only when TypeScript genuinely changes the lesson).

## 4. Exercises
`exercise.json` (ExerciseDef): `id, title, kind (guided|debug|challenge), lessonId, languages, instructions (markdown), skills, hints (3-4 progressive, last nearly gives it away), learnerFile {js:"file.js", ts:"file.ts"}, mutants [], timeoutMs, mode`.

- `kind: guided` = micro-challenge or guided build; `debug` = broken starter to diagnose; `challenge` = independent task with minimal instructions. Every hands-on lesson has micro-challenges (guided), at least one debug mission and one boss challenge.
- **Title and instructions are playful but precise**: say exactly what "done" looks like.
- **`mode: "node"` (default for fundamentals)**: the learner file is a plain module; a hidden `validate.node.js|ts` (node:test) imports it and asserts behaviour. Runs in about a second. Example hidden file:
  ```js
  import { test } from 'node:test';
  import assert from 'node:assert/strict';
  import { makeCounter } from './counter.js';
  test('each counter starts at 0 and counts up by 1', () => {
    const c = makeCounter();
    assert.equal(c(), 1, 'First call should return 1. Did you start from 0 and add 1 before returning?');
    assert.equal(c(), 2, 'Second call should return 2: the counter must REMEMBER its value between calls (closure).');
  });
  test('two counters do not share state', () => { /* ... */ });
  ```
  **Every assertion needs a teaching message** (what was expected, the likely cause). The learner sees these. Test titles read like sentences. TypeScript: import with the `.ts` extension (`import { x } from './file.ts'`); Node strips types, so use erasable syntax only (no `enum`, `namespace`, constructor parameter properties; use string-literal unions and `as const` objects). TS exercises are also compiled with `tsc --strict`; type errors make the run not "validated".
  Node mode env: `process.env.PRACTICE_URL` = base URL of the practice app (real HTTP, synthetic data); `fetch` is available. Planted-bug "mutants" listed in `exercise.json` make the practice app misbehave (the fetch calls get the defect header automatically): a robot/test the learner writes must pass on the healthy app AND fail on every listed mutant. Practice app API: `POST /api/login {email,password}` -> `{token}` (valid `user@example.test` / `Password123!`; wrong creds -> 401 `{error}`), `GET /api/me` (Bearer), `GET /api/products?q=` , `GET /api/products/:id`, `GET/POST /api/cart` (Bearer; POST `{productId, qty}`), `DELETE /api/cart/:productId`, `POST /api/orders`, `GET /api/mutants`, `POST /__reset`. Mutant ids: `login-accepts-any-password`, `login-wrong-error-text`, `shop-search-ignored`, `cart-count-wrong`, `login-no-success-message`. Call `POST /__reset` first in hidden tests that need clean state.
- **`mode: "playwright"`** only when a real browser DOM is the point (Stage 4 selectors, Stage 6+). The learner file is a plain module (e.g. exports an object of selector strings); `validate.spec.js|ts` is a Playwright test that imports it and drives the page (`baseURL` is the practice app; `page.setContent` is fine for self-contained DOM). A cold start is about 20 s, so use sparingly (at most one or two per lesson).
- **Starter** = friendly scaffold with `TODO` markers and a comment explaining what to do; it must NOT pass validation. **Solution** = clean reference that passes and is validated (and catches every mutant).
- **Debug missions:** the starter is broken in a realistic way; instructions give the symptom, not the cause; the explanation of the root cause belongs in the lesson text after, or in a final hint.
- **Boss challenges:** minimal instructions, hidden tests cover edge cases (empty input, boundary, bad type) so a keyword-matching shortcut cannot pass.
- Validation must test behaviour, never search the source for keywords.
- Synthetic data only. No network except `PRACTICE_URL`. No file access outside the workspace. No `child_process`, no shell, in any exercise.

## 5. Quizzes (`quizzes/<quizId>.json`)
```json
{ "id": "s02-closures-quiz", "lessonId": "s02-closures", "title": "Check yourself: closures", "skills": ["javascript"],
  "questions": [ {
    "id": "q1", "type": "single",
    "prompt": "What does this print?\n\n```js\nconst f = makeCounter();\nf(); console.log(f());\n```",
    "options": ["1", "2", "undefined", "It throws"], "answer": [1],
    "explanation": "The counter keeps its own `count` between calls, so the second call returns 2.",
    "optionNotes": { "0": "Tempting if you think each call starts fresh. A closure remembers." }
  } ] }
```
`type`: `single` (exactly one answer) or `multi` (select all that apply). Questions test understanding: predict-the-output, spot-the-bug, choose-the-better-design, scenario decisions. Every question needs a teaching `explanation`; add `optionNotes` for tempting wrong options. Answers must be unambiguous. Vary the position of the correct answer. For terminal/Git/OS lessons the quiz is a main practice vehicle: use realistic transcripts and "what happened / what next" scenarios.

## 6. Lesson markers (rendered by the UI)
Put on their own line:
- `{{exercise:<exerciseId>}}`: an inline "Try it" card for that exercise right after the concept it practises. Every exerciseId of the lesson must appear exactly once, in teaching order.
- `{{check:<quizId>:<questionId>}}`: an inline one-question checkpoint (instant feedback and explanation) after a concept, for topics where a code exercise is not the natural check. Use the same questions as the end quiz or distinct ones; the end quiz still exists.
- ```` ```diagram ```` fenced block: shown as a monospace visual card. Keep to about 60 columns. ASCII only.
- `> **Mission:**`, `> **Analogy:**`, `> **Common mistake:**`, `> **Interview connection:**`, `> **Try this:**` blockquotes are styled as callouts (start the quote with the bold label).

## 7. Quality checklist before `install`
- Every subtopic of the inventory topic appears in the lesson text, with an analogy or visual where it helps.
- Every concept is followed by a micro-challenge; there is a debug mission and a boss challenge (hands-on topics) and a quiz.
- All exercise reference solutions are `validated`; starters are not; mutants (if any) are caught.
- Hints are progressive; assertion messages teach; instructions say what "done" looks like.
- No claims beyond what runs. `depth` is honest.
- Skills ids and topic id exist; section matches stage; prerequisites resolve.
- Facts verified: for Node/npm/Git/Playwright commands and APIs, check the installed version (`node --version` is 24; Playwright is 1.63.0; TypeScript 5.9.3). Do not invent flags or output.

## 8. Report format (final message of each author)
List: lessons/exercises/quizzes installed (ids, depth, language), commands you ran with REAL results (counts), subtopics you could not cover and why, anything the UI or runner needed that did not exist, known limitations. Never write "passed" for something you did not run.

## 9. Beginner-first rules (mandatory for Getting Started, Stages 0-1, and any course before JavaScript is taught)
Why this exists: the first Getting Started version asked absolute beginners to WRITE JavaScript algorithms (tokenizers, PATH search, version-range checkers) before JavaScript was taught, in 36-minute lessons with 4-5 exercises each. The user said it was too hard to follow and not beginner friendly. These rules fix that; all topics and subtopics must still be covered.

**Size and pacing**
- Lessons are 10-20 minutes. If a topic is bigger, split it into more lessons (keep every existing lesson id; add new ids).
- At most 3-4 exercises per lesson: one or two Quick wins, one Debug mission, one Mini boss. After EVERY concept put a `{{check:...}}` question (easiest, friendliest practice) or a Quick win.
- The very first exercises are trivial ("change one word, press Run").

**Plain language**
- Short sentences (about 20 words max), one idea per paragraph, concrete example BEFORE the definition, say "you". Define every term in plain words the first time it appears. No jargon without a one-line meaning. Each concept explanation under about 120 words. Add a one-line "In plain English:" summary at the end of each concept.
- Always show what the learner will SEE (expected terminal output, expected page, expected result) before and after they try.
- Warm, encouraging, never condescending. Mistakes are information.

**Exercises: nobody writes a program from a blank page**
- Starter code is 80-95% complete and runs. The learner changes ONE marked spot (`// 👉 YOUR TURN`): a value, a string, a number, one short expression, or fixes one obvious typo. At most about 5 changed lines for a Mini boss.
- No loops, parsing, regex, classes, recursion or async that the learner must invent. If such code is needed, it is already in the starter and the learner only edits a value.
- Put a tiny "Code you will see" cheat-sheet at the top of any lesson whose exercises use code syntax (quotes for text, `[ ]` lists, `{ }` objects, `return`, `===`), explaining only what that lesson needs.
- Instructions: Goal (one sentence), Steps (1, 2, 3), "When it works you will see: ...", and a friendly "Stuck? Hints are free" line.
- Hints: hint 1 names the exact line; hint 2 shows the shape; hint 3 almost gives it away.
- Hidden tests still check behaviour and every assertion message still teaches ("You wrote X; the question asked for Y; look at ...").
- Replace heavy algorithm exercises with approachable versions or with scenario quiz questions (predict the output, what-happens-next, pick the right command). The topic must still be taught and checked.

**Keep what is already depended on:** do not rename or delete existing lesson ids (other lessons list them as prerequisites). You may rewrite their content, replace their exercises (list removed exercise/quiz ids in `content/_wip/<author>/remove.json` as `{ "exercises": [...], "quizzes": [...] }`), and add new lessons.

## 10. Plain-wording standard (ALL topics, ALL phases; checked by tests/content/readability.test.ts)
The user is a complete beginner and could not follow a sentence like "tell a text file from a program from an archive". Every learner-facing word must be easy to follow:
1. **Short sentences.** About 20 words. Hard limit 30. One idea per sentence. Split anything that needs a second read.
2. **Plain verbs.** Use: explain, name, find, run, fix, choose, compare, write, read. Avoid: spot, tell X from Y, pick up on, boil down, wrap your head around, leverage, utilise.
3. **No idioms or slang:** "under the hood", "rule of thumb", "gotcha", "out of the box", "ballpark", "silver bullet", "low-hanging fruit", "in a nutshell", "at the end of the day", "piece of cake".
4. **Define each new term in plain words the first time it appears** (one short phrase), then use the same word every time. Do not swap synonyms for variety.
5. **Example first, then the definition.** Show what happens, then name it.
6. **Show the result.** Always show the output or what the learner will see.
7. **Mission lines:** "By the end you can ..." and then at most three short, concrete things.
8. **Write for a 12-year-old whose second language is English.** If you would have to re-read a sentence, rewrite it.
9. **Do not change facts, code, compiler messages or expected outputs** while simplifying wording. Quoted error messages stay exact.
The readability test counts banned phrases and sentences longer than 30 words per file against a baseline file; counts may never go up, and they come down as lessons are polished.
