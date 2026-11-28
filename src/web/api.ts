import type {
  AttemptRecord,
  Curriculum,
  EvidenceEvent,
  ExerciseDef,
  Language,
  LessonMeta,
  RunRequest,
  RunResult,
  Skill,
  SkillStatus,
  QuizCheckResult,
  QuizPublic,
} from '../shared/schemas.js';
import type { EngagementSummary } from '../shared/engagement.js';
import type { Outline } from '../shared/outline.js';
import type { ProgressData } from './progress.js';
import type { InterviewSummary, PublicQuestion } from '../server/interview/logic.js';
import type { ReadinessReport } from '../server/interview/readiness.js';

export type { InterviewSummary, PublicQuestion, ReadinessReport };
export type SelfRating = 'good' | 'partial' | 'missed';
export interface QuestionList { total: number; bankSize: number; counts: Record<string, number>; questions: PublicQuestion[] }
export interface ChoiceResult { correct: boolean; correctAnswer: number[]; explanation: string; optionNotes: Record<string, string> }
export interface RevealResult { keyPoints: string[]; modelAnswer: string; commonMistakes: string[]; followUps: string[]; attemptedBeforeReveal: boolean }
export interface MockListItem { id: string; band: string; title: string; minutes: number; questionCount: number; roundLessonId: string }
export interface MockRun { mockId: string; title: string; band: string; startedAt: string; deadlineSec: number; questions: PublicQuestion[]; roundLessonId: string; verbal: { prompt: string; keyPoints: string[] } }
export interface MockComplete {
  recorded: boolean; mockId: string; band: string; durationSec: number; timedOut: boolean;
  questions: { answered: number; correct: number; total: number }; roundAttempted: boolean; verbal: { pointsChecked: number; pointsTotal: number };
  results: { questionId: string; kind: 'choice' | 'open'; correct?: boolean; correctAnswer?: number[]; explanation: string; selfRating?: string }[];
  selfRatedNote: string;
}
export interface LibraryIndexData { total: number; collections: { id: string; label: string; entries: { id: string; title: string; tags: string[]; collection: string; text?: string }[] }[] }

export type ApiErrorKind = 'network' | 'http';

export class ApiError extends Error {
  constructor(
    public kind: ApiErrorKind,
    message: string,
    public status = 0,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const API_DOWN_MESSAGE = 'API not running - start with npm run dev';

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export function buildUrl(path: string, query?: Record<string, string | undefined>): string {
  const q = Object.entries(query ?? {})
    .filter((e): e is [string, string] => e[1] !== undefined)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return `/api${path}${q ? `?${q}` : ''}`;
}

/** Extracts a human message from an error response body. */
export function messageFromBody(body: unknown, fallback: string): string {
  if (body && typeof body === 'object') {
    const o = body as Record<string, unknown>;
    for (const k of ['error', 'message', 'reason']) {
      const v = o[k];
      if (typeof v === 'string' && v) return v;
      if (v && typeof v === 'object' && typeof (v as { message?: unknown }).message === 'string') {
        return (v as { message: string }).message;
      }
    }
  }
  return fallback;
}

export async function request<T>(
  path: string,
  init: RequestInit & { query?: Record<string, string | undefined>; json?: unknown } = {},
  fetchImpl: FetchLike = (u, i) => fetch(u, i),
): Promise<T> {
  const { query, json, ...rest } = init;
  const headers = new Headers(rest.headers);
  if (json !== undefined) {
    headers.set('content-type', 'application/json');
    rest.body = JSON.stringify(json);
  }
  let res: Response;
  try {
    res = await fetchImpl(buildUrl(path, query), { ...rest, headers });
  } catch {
    throw new ApiError('network', API_DOWN_MESSAGE);
  }
  const text = await res.text().catch(() => '');
  let body: unknown = undefined;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = undefined;
    }
  }
  if (!res.ok) {
    // Vite proxy answers 500/502/504 with an empty body when the API is down.
    if ((res.status === 502 || res.status === 504 || (res.status === 500 && !text)) && body === undefined) {
      throw new ApiError('network', API_DOWN_MESSAGE, res.status);
    }
    throw new ApiError('http', messageFromBody(body, `Request failed (${res.status})`), res.status);
  }
  return body as T;
}

export interface Health {
  ok: boolean;
  executionAvailable: boolean;
  reason?: string;
}

export const api = {
  health: () => request<Health>('/health'),
  curriculum: () => request<Curriculum>('/curriculum'),
  outline: () => request<Outline>('/outline'),
  lesson: (id: string) => request<{ meta: LessonMeta; markdown: string }>(`/lessons/${encodeURIComponent(id)}`),
  exercise: (id: string, lang: Language) =>
    request<{ def: ExerciseDef; starter: string }>(`/exercises/${encodeURIComponent(id)}`, { query: { lang } }),
  solution: (id: string, language: Language) =>
    request<{ solution: string }>(`/exercises/${encodeURIComponent(id)}/solution`, { method: 'POST', json: { language } }),
  run: (req: RunRequest) => request<RunResult>('/run', { method: 'POST', json: req }),
  skills: () => request<Skill[]>('/skills'),
  progress: () => request<ProgressData & { attempts: AttemptRecord[] }>('/progress'),
  event: (e: EvidenceEvent) => request<void>('/progress/event', { method: 'POST', json: e }),
  mastery: () => request<SkillStatus[]>('/mastery'),
  quiz: (id: string) => request<QuizPublic>(`/quizzes/${encodeURIComponent(id)}`),
  checkQuiz: (id: string, answers: Record<string, number[]>, final = false) =>
    request<QuizCheckResult>(`/quizzes/${encodeURIComponent(id)}/check`, { method: 'POST', json: { answers, final } }),
  engagement: (tz: number) => request<EngagementSummary>('/engagement', { query: { tz: String(tz) } }),
  setRevision: (skillId: string, language: SkillStatus['language'], flag: boolean) =>
    request<void>('/mastery/revision', { method: 'POST', json: { skillId, language, flag } }),
  backup: () => request<unknown>('/backup'),
  importBackup: (data: unknown, confirm: boolean) =>
    request<unknown>('/backup', { method: 'POST', json: { ...(data as object), confirm } }),
  interviewQuestions: (area?: string, band?: string) => request<QuestionList>('/interview/questions', { query: { area, band } }),
  checkChoice: (id: string, answer: number[]) => request<ChoiceResult>(`/interview/questions/${encodeURIComponent(id)}/check`, { method: 'POST', json: { answer } }),
  revealOpen: (id: string, attempt: string) => request<RevealResult>(`/interview/questions/${encodeURIComponent(id)}/reveal`, { method: 'POST', json: { attempt } }),
  rateOpen: (id: string, rating: SelfRating) => request<{ recorded: boolean; result: string }>(`/interview/questions/${encodeURIComponent(id)}/rate`, { method: 'POST', json: { rating } }),
  interviewSummary: () => request<InterviewSummary>('/interview/summary'),
  mocks: () => request<{ mocks: MockListItem[] }>('/interview/mocks'),
  startMock: (id: string) => request<MockRun>(`/interview/mocks/${encodeURIComponent(id)}/start`, { method: 'POST', json: {} }),
  completeMock: (id: string, body: { durationSec: number; timedOut: boolean; answers: { questionId: string; answer?: number[]; rating?: SelfRating }[]; roundAttempted: boolean; verbalChecked: number }) =>
    request<MockComplete>(`/interview/mocks/${encodeURIComponent(id)}/complete`, { method: 'POST', json: body }),
  readiness: () => request<ReadinessReport>('/readiness'),
  library: (withText = false) => request<LibraryIndexData>('/library', { query: { text: withText ? '1' : undefined } }),
  libraryEntry: (id: string) => request<{ meta: { id: string; title: string; tags: string[]; collection: string }; markdown: string }>(`/library/${encodeURIComponent(id)}`),
  reset: () => request<void>('/progress/reset', { method: 'POST', json: { confirm: true } }),
};

export type RunProblem = { kind: 'busy' | 'unavailable' | 'invalid' | 'network' | 'other'; message: string };

/** Turns a failed /api/run call into a user-facing problem. */
export function classifyRunError(err: unknown): RunProblem {
  if (err instanceof ApiError) {
    if (err.kind === 'network') return { kind: 'network', message: err.message };
    if (err.status === 409) return { kind: 'busy', message: 'Another run is in progress. Wait a moment and try again.' };
    if (err.status === 503) return { kind: 'unavailable', message: `Execution unavailable: ${err.message}` };
    if (err.status === 400) return { kind: 'invalid', message: `The request was rejected: ${err.message}` };
    return { kind: 'other', message: err.message };
  }
  return { kind: 'other', message: err instanceof Error ? err.message : 'Unknown error' };
}

/** Builds the attempt evidence event from a real run result. */
export function buildAttemptEvent(
  exerciseId: string,
  language: Language,
  result: Pick<RunResult, 'status' | 'validated' | 'durationMs'>,
  hintsUsed: number,
  now: Date = new Date(),
): EvidenceEvent {
  return {
    type: 'attempt',
    attempt: {
      exerciseId,
      language,
      at: now.toISOString(),
      status: result.status,
      validated: result.validated,
      hintsUsed,
      durationMs: result.durationMs,
    },
  };
}
