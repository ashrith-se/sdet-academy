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
