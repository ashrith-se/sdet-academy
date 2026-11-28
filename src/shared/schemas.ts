import { z } from 'zod';

export const PORTS = { web: 5173, api: 4310, practice: 4320 } as const;
export const HOST = '127.0.0.1' as const;

export const Language = z.enum(['js', 'ts']);
export type Language = z.infer<typeof Language>;
export const SkillLanguage = z.enum(['shared', 'js', 'ts']);
export type SkillLanguage = z.infer<typeof SkillLanguage>;

export const Depth = z.enum(['hands-on', 'content', 'outline']);
export const ExerciseKind = z.enum(['guided', 'debug', 'challenge']);
export const MasteryState = z.enum(['not-started', 'learning', 'practising', 'competent', 'advanced', 'mastered']);
export type MasteryState = z.infer<typeof MasteryState>;

/* ---------- Curriculum content (content/curriculum.json, content/lessons/<id>.md) ---------- */
export const LessonMeta = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  stage: z.number().int().min(0).max(23), // Expansion stage
  legacyLevel: z.number().int().min(1).max(24).optional(), // original brief level mapping
  shared: z.boolean().optional(), // set by the loader when the chapter is language-neutral: offered on both paths (its exercises run in the languages they declare)
  topic: z.string().optional(), // inventory topic id (content/inventory); enforced by tests/content/inventory.test.ts
  section: z.string(), // nav section id, e.g. "playwright-academy"
  languages: z.array(Language).min(1), // which tracks the lesson supports
  prerequisites: z.array(z.string()),
  skills: z.array(z.string()), // skill ids from content/skills.json
  minutes: z.number().int().positive(),
  depth: Depth,
  exerciseIds: z.array(z.string()),
  quizId: z.string().optional(),
});
export type LessonMeta = z.infer<typeof LessonMeta>;
export const Curriculum = z.object({ version: z.number().int(), lessons: z.array(LessonMeta) });
export type Curriculum = z.infer<typeof Curriculum>;

export const Skill = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  language: SkillLanguage, // 'shared' skills are tracked once; js/ts tracked separately
});
export type Skill = z.infer<typeof Skill>;

/* ---------- Exercises (content/exercises/<id>/exercise.json) ---------- */
export const ExerciseDef = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  kind: ExerciseKind,
  lessonId: z.string(),
  languages: z.array(Language).min(1),
  instructions: z.string(), // markdown
  skills: z.array(z.string()),
  hints: z.array(z.string()), // progressive
  learnerFile: z.object({ js: z.string().optional(), ts: z.string().optional() }), // fixed file name in workspace, e.g. "login.spec.js"
  mutants: z.array(z.string()).default([]), // practice-app defect ids that the learner's test must FAIL against
  timeoutMs: z.number().int().default(60000),
  // 'playwright' = real browser run (about 20 s cold start). 'node' = plain Node run of the learner module plus a hidden node:test file
  // (validate.node.js|ts): used for fundamentals where instant feedback matters. Both are real process runs; exit code decides.
  mode: z.enum(['playwright', 'node']).default('playwright'),
});
export type ExerciseDef = z.infer<typeof ExerciseDef>;
// Files on disk per exercise: exercise.json, starter.js|ts, solution.js|ts (never sent to client until reveal),
// validate.spec.js|ts (hidden, optional).

/* ---------- Quizzes (content/quizzes/<id>.json) ---------- */
export const QuizQuestion = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  type: z.enum(['single', 'multi']),
  prompt: z.string(), // markdown; may contain a code fence for predict-the-output questions
  options: z.array(z.string()).min(2).max(8),
  answer: z.array(z.number().int().min(0)).min(1), // indexes into options
  explanation: z.string(), // always shown after answering: teaches, never just "wrong"
  optionNotes: z.record(z.string(), z.string()).optional(), // option index -> why that choice is tempting but wrong
});
export type QuizQuestion = z.infer<typeof QuizQuestion>;
export const Quiz = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  lessonId: z.string(),
  title: z.string(),
  skills: z.array(z.string()),
  questions: z.array(QuizQuestion).min(1),
});
export type Quiz = z.infer<typeof Quiz>;
/** What the client receives: no answers, no explanations (those come back after the learner commits to a choice). */
export type QuizPublic = { id: string; lessonId: string; title: string; questions: Pick<QuizQuestion, 'id' | 'type' | 'prompt' | 'options'>[] };
export const QuizCheckRequest = z.object({
  answers: z.record(z.string(), z.array(z.number().int().min(0))),
  final: z.boolean().optional(), // true = the learner finished: score is recorded as quiz evidence
});
export type QuizCheckResult = {
  scorePct: number;
  answered: number;
  total: number;
  results: { questionId: string; correct: boolean; correctAnswer: number[]; explanation: string; optionNotes: Record<string, string> }[];
};

/* ---------- Execution API ---------- */
export const RunRequest = z.object({
  exerciseId: z.string(),
  language: Language,
  code: z.string().max(50_000),
});
export type RunRequest = z.infer<typeof RunRequest>;

export const TestOutcome = z.object({
  title: z.string(),
  status: z.enum(['passed', 'failed', 'timedOut', 'skipped', 'interrupted']),
  durationMs: z.number(),
  error: z.string().optional(),
});
export const RunResult = z.object({
  runId: z.string(),
  status: z.enum(['passed', 'failed', 'error', 'timeout']), // derived from process exit code; 'error' = runner/compile failure
  exitCode: z.number().nullable(),
  durationMs: z.number(),
  tests: z.array(TestOutcome),
  stdout: z.string(),
  stderr: z.string(),
  truncated: z.boolean(),
  typeErrors: z.array(z.string()).default([]), // ts track only
  mutantsCaught: z.array(z.object({ mutant: z.string(), caught: z.boolean() })).default([]),
  validated: z.boolean(), // true only if passed AND all mutants caught AND hidden validation passed
  screenshotBase64: z.string().optional(),
});
export type RunResult = z.infer<typeof RunResult>;

/* ---------- Progress / mastery API ---------- */
export const AttemptRecord = z.object({
  exerciseId: z.string(),
  language: Language,
  at: z.string(), // ISO
  status: RunResult.shape.status,
  validated: z.boolean(),
  hintsUsed: z.number().int().min(0),
  durationMs: z.number(),
});
export type AttemptRecord = z.infer<typeof AttemptRecord>;

export const EvidenceEvent = z.discriminatedUnion('type', [
  z.object({ type: z.literal('lesson-viewed'), lessonId: z.string(), language: SkillLanguage }),
  z.object({ type: z.literal('attempt'), attempt: AttemptRecord }),
  z.object({ type: z.literal('quiz'), quizId: z.string(), scorePct: z.number().min(0).max(100), skills: z.array(z.string()) }),
  z.object({ type: z.literal('lesson-complete'), lessonId: z.string(), language: SkillLanguage }),
  // Phase 7: Interview Centre. Practice evidence only: it never creates mastery by itself.
  z.object({
    type: z.literal('interview-answer'),
    questionId: z.string(),
    area: z.string(),
    band: z.string(),
    skills: z.array(z.string()),
    // choice questions are auto-marked ('correct'|'incorrect'); open questions are SELF-rated after the learner reveals the model answer
    result: z.enum(['correct', 'incorrect', 'self-good', 'self-partial', 'self-missed']),
    attemptedBeforeReveal: z.boolean(),
  }),
  z.object({
    type: z.literal('mock-interview'),
    mockId: z.string(),
    band: z.string(),
    durationSec: z.number().int().min(0),
    timedOut: z.boolean(),
    questions: z.object({ answered: z.number().int().min(0), correct: z.number().int().min(0), total: z.number().int().min(0) }),
    roundAttempted: z.boolean(),
    verbal: z.object({ pointsChecked: z.number().int().min(0), pointsTotal: z.number().int().min(0) }),
  }),
]);
export type EvidenceEvent = z.infer<typeof EvidenceEvent>;

/* ---------- Interview Centre and Knowledge Library content (Phase 7) ---------- */
export const InterviewBand = z.enum(['junior', 'intermediate', 'senior', 'lead']);
export type InterviewBand = z.infer<typeof InterviewBand>;
export const INTERVIEW_AREAS = [
  'computer-terminal', 'node-npm', 'js-async', 'typescript', 'web-browser', 'http-testing', 'git', 'playwright-ui',
  'api-auth', 'network-mocking', 'framework-design', 'debugging-flaky', 'cicd-yaml', 'sdet-scenarios', 'architecture-communication',
] as const;
export const InterviewArea = z.enum(INTERVIEW_AREAS);
export type InterviewArea = z.infer<typeof InterviewArea>;
export const InterviewQuestion = z
  .object({
    id: z.string().regex(/^iq-[a-z0-9-]+$/),
    area: InterviewArea,
    band: InterviewBand,
    kind: z.enum(['choice', 'open']),
    competency: z.string().min(5), // what this question assesses (shown to the learner)
    prompt: z.string().min(10), // markdown
    skills: z.array(z.string()).min(1), // ids from content/inventory/skills.json
    // choice (auto-marked)
    options: z.array(z.string()).min(2).optional(),
    answer: z.array(z.number().int().min(0)).min(1).optional(),
    multi: z.boolean().optional(),
    explanation: z.string().min(10), // why the right answer is right
    optionNotes: z.record(z.string(), z.string()).optional(), // why a tempting wrong option fails
    // open (attempt first, then reveal; the learner self-rates against keyPoints)
    keyPoints: z.array(z.string()).min(2).max(8).optional(),
    modelAnswer: z.string().optional(),
    commonMistakes: z.array(z.string()).optional(), // why common wrong approaches fail
    followUps: z.array(z.string()).optional(),
  })
  .superRefine((q, ctx) => {
    if (q.kind === 'choice') {
      if (!q.options || !q.answer) ctx.addIssue({ code: 'custom', message: 'choice question needs options and answer' });
      else if (q.answer.some((a) => a >= q.options!.length)) ctx.addIssue({ code: 'custom', message: 'answer index out of range' });
      else if (!q.multi && q.answer.length !== 1) ctx.addIssue({ code: 'custom', message: 'single choice needs exactly one answer' });
    } else if (!q.keyPoints || !q.modelAnswer) ctx.addIssue({ code: 'custom', message: 'open question needs keyPoints and modelAnswer' });
  });
export type InterviewQuestion = z.infer<typeof InterviewQuestion>;
export const InterviewFile = z.object({ area: InterviewArea, questions: z.array(InterviewQuestion).min(1) });
export type InterviewFile = z.infer<typeof InterviewFile>;
export const MockDef = z.object({
  id: z.string().regex(/^mock-[a-z0-9-]+$/),
  band: InterviewBand,
  title: z.string(),
  minutes: z.number().int().positive(),
  questionCount: z.number().int().min(1),
  roundLessonId: z.string(), // a coding/debug round lesson (id starts with iv-)
  verbal: z.object({ prompt: z.string(), keyPoints: z.array(z.string()).min(3) }),
});
export type MockDef = z.infer<typeof MockDef>;
export const LIBRARY_COLLECTIONS = [
  'quick-references', 'locator-guide', 'assertion-guide', 'cli-cheat-sheet', 'common-errors', 'framework-patterns', 'interview-notes',
] as const;
export const LibraryCollection = z.enum(LIBRARY_COLLECTIONS);
export type LibraryCollection = z.infer<typeof LibraryCollection>;
export const LibraryMeta = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  collection: LibraryCollection,
  title: z.string().min(3),
  tags: z.array(z.string()),
});
export type LibraryMeta = z.infer<typeof LibraryMeta>;

export const SkillStatus = z.object({
  skillId: z.string(),
  language: SkillLanguage,
  state: MasteryState,
  reason: z.string(), // human-readable explanation of why this state
  lastPracticedAt: z.string().nullable(),
  revisionFlag: z.boolean(),
  stale: z.boolean().optional(), // true when last practice is older than the stale limit (Phase 5)
  next: z.string().optional(), // what evidence is still needed for the next state (Phase 5)
  evidence: z
    .object({
      viewed: z.boolean(),
      quizBestPct: z.number().nullable(),
      attempts: z.number().int(),
      validatedPasses: z.number().int(),
      challengePassed: z.boolean(),
      challengeHintFree: z.boolean(),
      debugPassed: z.boolean(),
    })
    .optional(), // Phase 5: the raw facts behind the state, for the explanation panel
});
export type SkillStatus = z.infer<typeof SkillStatus>;

/* ---------- API route table (server owns; all JSON; base http://127.0.0.1:4310) ----------
GET  /api/health                      -> { ok: true, executionAvailable: boolean, reason?: string }
GET  /api/curriculum                  -> Curriculum
GET  /api/lessons/:id                 -> { meta: LessonMeta, markdown: string }
GET  /api/exercises/:id?lang=js|ts    -> { def: ExerciseDef (no solution), starter: string }
POST /api/exercises/:id/solution      -> { solution: string }   (records a 'solution revealed' attempt flag)
POST /api/run                         -> RunResult    (409 if a run is in progress, 400 invalid, 503 execution disabled)
GET  /api/skills                      -> Skill[]
GET  /api/quizzes/:id                 -> QuizPublic
POST /api/quizzes/:id/check           -> QuizCheckResult   (body QuizCheckRequest; final=true records a quiz evidence event)
GET  /api/progress                    -> { attempts: AttemptRecord[], completedLessons: {lessonId,language}[], viewedLessons: string[] }
POST /api/progress/event              -> 204, body EvidenceEvent
GET  /api/mastery                     -> SkillStatus[]
POST /api/mastery/revision            -> 204, body { skillId, language, flag: boolean }
GET  /api/backup                      -> full JSON export
POST /api/backup                      -> import (validated), never silently overwrites without { confirm: true }
POST /api/progress/reset              -> body { confirm: true }
Practice app (http://127.0.0.1:4320): static pages + /api/* ; POST /__reset ; defect "mutants" toggled by
cookie `mutant=<id>` (or header x-mutant) — id list lives in src/practice-app/mutants.ts.
*/
