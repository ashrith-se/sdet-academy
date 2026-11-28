# Shared contracts & file ownership (Phase 1)

Source of truth for types/routes: `src/shared/schemas.ts`. Do not change it without the lead.
All servers bind `127.0.0.1` only. Ports: web 5173, API 4310, practice app 4320.
Do NOT run `npm install` (lead already installed everything). Do not edit package.json, tsconfig.json, or files you don't own.
Ask the lead (in your final report) if you need a new dependency.

## Ownership
| Owner | Directories |
|---|---|
| Runtime agent | `src/server/execution/**`, `tests/execution/**`, `tests/fixtures/exec-content/**` |
| Practice-app agent | `src/practice-app/**`, `tests/practice-app/**` |
| Persistence agent | `src/server/persistence/**`, `src/server/mastery/**`, `src/server/routes/progress.ts`, `tests/persistence/**`, `tests/mastery/**` |
| UI agent | `src/web/**`, `index.html`, `vite.config.ts`, `tests/web/**` |
| Lead | `src/shared/**`, `src/server/index.ts`, `src/server/content/**`, `content/**`, `docs/**` |

## Module interfaces (export exactly these)
- `src/server/execution/index.ts`: `createRunner(opts: { contentDir: string; workspaceRoot: string; practiceBaseUrl: string }): Runner`
  `Runner = { run(req: RunRequest): Promise<RunResult>; isBusy(): boolean; availability(): { ok: boolean; reason?: string }; sweepStale(): Promise<void> }`
  `run` throws `ExecError` (exported class with `.code: 'invalid' | 'busy' | 'unavailable'`).
- `src/server/persistence/index.ts`: `openStore(filePath: string): Store` (node:sqlite, versioned migrations; `:memory:` allowed).
- `src/server/mastery/engine.ts`: pure `computeMastery(input: { skills: Skill[]; lessons: LessonMeta[]; exercises: ExerciseDef[]; events: StoredEvent[]; revisionFlags: ...; now: Date }): SkillStatus[]`.
- `src/server/routes/progress.ts`: `progressRouter(deps: { store: Store; getSkills(): Skill[]; getLessons(): LessonMeta[]; getExercises(): ExerciseDef[] }): express.Router` implementing the progress/mastery/backup routes from schemas.ts (paths relative to `/api`).
- `src/practice-app/index.ts`: `startPracticeApp(opts?: { port?: number; host?: string }): Promise<{ close(): Promise<void>; url: string }>`; running the file directly starts it on 4320.
- UI talks only to `/api/*` (Vite proxies to 4310). No fake results anywhere; if `/api/health` says execution unavailable, show the lessons but disable Run with the reason.

## Practice app: login page contract (used by the first lesson)
`GET /login.html`: heading "Sign in"; `<label for=email>Email</label>` input; `<label for=password>Password</label>` input type=password;
button "Login"; also a fragile-looking markup: wrapper `div.form > div:nth-child(3) > button.btn.btn-primary`.
Valid credentials: `user@example.test` / `Password123!`. Success: element with `role="status"` text `Welcome, user@example.test`;
failure: `role="alert"` text `Invalid email or password`. POST `/api/login` -> `{token}`; `/api/me` needs `Authorization: Bearer`.
Mutants (cookie `mutant=<id>`): `login-no-success-message` (success never shows welcome), `login-accepts-any-password`, `login-wrong-error-text`.
`POST /__reset` resets all in-memory state. Synthetic data only.

## Report format for every agent
Files created/changed; commands run and REAL results (paste pass/fail counts); known limitations; integration notes. Never claim tests passed unless you ran them.

## Phase 7 platform: Interview Centre, Knowledge Library, readiness
Content: `content/interview/<area>.json` (one per area), `content/interview/mocks.json`, `content/interview/readiness.json` (rules, owned by the platform), `content/library/<collection>/<id>.md`. Formats: `docs/INTERVIEW_CONTENT_FORMAT.md`. Check with `npx tsx scripts/interview-check.ts [root]`.

Server files: `src/server/content/interview.ts` (`loadInterview(contentDir, {skills, masterySkills?, lessons, exercises})` and `loadLibrary(contentDir)`; invalid content throws at startup, empty folders are fine), `src/server/interview/logic.ts` (pure: public question form, summary, weak areas, deterministic mock pick), `src/server/interview/readiness.ts` (rule schemas, `evaluateReadiness`), `src/server/routes/interview.ts` (`interviewRouter`, `readinessRouter`, `libraryRouter`). `startServer` accepts `interview` and `library` options so tests can inject fixtures. `computeMastery` takes an optional `interviewWeakSkills: Set<string>` (revision flag and reason only; never a state change).

Routes (all under `/api`, JSON, 4xx on bad input):
- `GET /interview/questions?area=&band=`: public questions only (no answer, explanation, keyPoints, modelAnswer, commonMistakes, optionNotes, followUps), plus `total`, `bankSize`, `counts` per area.
- `POST /interview/questions/:id/check {answer:number[]}` (choice) returns `{correct, correctAnswer, explanation, optionNotes}` and records `interview-answer`.
- `POST /interview/questions/:id/reveal {attempt}` (open) returns keyPoints, modelAnswer, commonMistakes, followUps; the server remembers in memory whether the attempt was non-empty. `POST .../rate {rating:'good'|'partial'|'missed'}` works only after a reveal, once per reveal, and records `interview-answer` with `self-good|self-partial|self-missed`.
- `GET /interview/summary`: per area and band answered and score (correct 1, self-good 1, self-partial 0.5), weak areas (3+ answers and below 60%), and `next` (up to 5 never-answered or last-missed questions per weak area).
- `GET /interview/mocks`; `POST /interview/mocks/:id/start`; `POST /interview/mocks/:id/complete {durationSec, timedOut, answers:[{questionId, answer?|rating?}], roundAttempted, verbalChecked}`. Complete needs a prior start (409 otherwise), marks choice answers on the server, counts `roundAttempted` only if an attempt on a round exercise exists after the start, and records one `mock-interview` event (plus `interview-answer` events for the choice answers).
- `GET /readiness`: gates r01-r13 and graduation g01-g12 with status `met|partial|not-met`, evidence, missing and the fixed disclaimer. Rules live in `content/interview/readiness.json`.
- `GET /library` (add `?text=1` to include entry text for search) and `GET /library/:id`.

Interview events give no XP, no streak and no mastery. UI: `/interview` (tabs), `/interview/mock/:id`, `/library`, `/library/:id`; pure helpers in `src/web/interview.ts`.
