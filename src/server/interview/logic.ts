import { INTERVIEW_AREAS, type InterviewBand, type InterviewQuestion, type MockDef } from '../../shared/schemas.js';
import type { StoredEvent } from '../persistence/index.js';

/**
 * Pure interview logic (no I/O, no clock). Interview evidence is PRACTICE evidence only:
 * it never raises a mastery state and never gives XP. It only feeds "weak area" hints and the readiness page.
 */
export type AnswerEvent = Extract<StoredEvent, { type: 'interview-answer' }>;
export type MockEvent = Extract<StoredEvent, { type: 'mock-interview' }>;
export type AnswerResult = AnswerEvent['result'];

export const RESULT_POINTS: Record<AnswerResult, number> = { correct: 1, 'self-good': 1, 'self-partial': 0.5, incorrect: 0, 'self-missed': 0 };
export const WEAK_MIN_ANSWERS = 3;
export const WEAK_BELOW_PCT = 60;
export const NEXT_PER_AREA = 5;
export const BANDS: InterviewBand[] = ['junior', 'intermediate', 'senior', 'lead'];
export const bandRank = (b: string) => BANDS.indexOf(b as InterviewBand);

export const answerEvents = (events: StoredEvent[]): AnswerEvent[] => events.filter((e): e is AnswerEvent & { at: string } => e.type === 'interview-answer');
export const mockEvents = (events: StoredEvent[]): MockEvent[] => events.filter((e): e is MockEvent & { at: string } => e.type === 'mock-interview');

export type PublicQuestion = Pick<InterviewQuestion, 'id' | 'area' | 'band' | 'kind' | 'competency' | 'prompt' | 'skills'> & { options?: string[]; multi?: boolean };

/** Only fields that cannot give the answer away. Attempt-before-reveal is enforced here, on the server. */
export function toPublic(q: InterviewQuestion): PublicQuestion {
  const base: PublicQuestion = { id: q.id, area: q.area, band: q.band, kind: q.kind, competency: q.competency, prompt: q.prompt, skills: q.skills };
  if (q.kind === 'choice') {
    base.options = q.options;
    base.multi = q.multi === true;
  }
  return base;
}

type Tally = { answered: number; points: number };
const pct = (t: Tally): number | null => (t.answered === 0 ? null : Math.round((t.points / t.answered) * 100));
const isWeak = (t: Tally) => t.answered >= WEAK_MIN_ANSWERS && (t.points / t.answered) * 100 < WEAK_BELOW_PCT;

export type AreaSummary = {
  area: string;
  answered: number;
  scorePct: number | null;
  selfRated: number;
  weak: boolean;
  bands: Record<string, { answered: number; scorePct: number | null }>;
};
export type InterviewSummary = {
  totalQuestions: number;
  overall: { answered: number; scorePct: number | null; selfRated: number };
  areas: AreaSummary[];
  weakAreas: string[];
  next: { area: string; questions: PublicQuestion[] }[];
  note: string;
};

export const SUMMARY_NOTE = 'Open questions are marked by you, not by the app. They are shown as self-rated.';

export function summarise(events: StoredEvent[], questions: InterviewQuestion[]): InterviewSummary {
  const answers = answerEvents(events);
  const areaTally = new Map<string, Tally>();
  const bandTally = new Map<string, Tally>();
  const selfRated = new Map<string, number>();
  const overall: Tally = { answered: 0, points: 0 };
  let overallSelf = 0;
  const latest = new Map<string, AnswerResult>(); // events arrive oldest first
  for (const e of answers) {
    const pts = RESULT_POINTS[e.result];
    const a = areaTally.get(e.area) ?? { answered: 0, points: 0 };
    a.answered++;
    a.points += pts;
    areaTally.set(e.area, a);
    const bk = `${e.area}|${e.band}`;
    const b = bandTally.get(bk) ?? { answered: 0, points: 0 };
    b.answered++;
    b.points += pts;
    bandTally.set(bk, b);
    overall.answered++;
    overall.points += pts;
    if (e.result.startsWith('self-')) {
      selfRated.set(e.area, (selfRated.get(e.area) ?? 0) + 1);
      overallSelf++;
    }
    latest.set(e.questionId, e.result);
  }
  const areas: AreaSummary[] = INTERVIEW_AREAS.map((area) => {
    const t = areaTally.get(area) ?? { answered: 0, points: 0 };
    const bands: AreaSummary['bands'] = {};
    for (const band of BANDS) {
      const bt = bandTally.get(`${area}|${band}`) ?? { answered: 0, points: 0 };
      bands[band] = { answered: bt.answered, scorePct: pct(bt) };
    }
    return { area, answered: t.answered, scorePct: pct(t), selfRated: selfRated.get(area) ?? 0, weak: isWeak(t), bands };
  });
  const weakAreas = areas.filter((a) => a.weak).map((a) => a.area);
  const next = weakAreas.map((area) => {
    const inArea = questions.filter((q) => q.area === area);
    const fresh = inArea.filter((q) => !latest.has(q.id));
    const missed = inArea.filter((q) => latest.get(q.id) === 'incorrect' || latest.get(q.id) === 'self-missed');
    return { area, questions: [...fresh, ...missed].slice(0, NEXT_PER_AREA).map(toPublic) };
  });
  return {
    totalQuestions: questions.length,
    overall: { answered: overall.answered, scorePct: pct(overall), selfRated: overallSelf },
    areas,
    weakAreas,
    next,
    note: SUMMARY_NOTE,
  };
}

/** Skills whose interview score is weak (at least 3 answers and below 60 percent). Used only to flag revision. */
export function weakSkills(events: StoredEvent[]): Set<string> {
  const t = new Map<string, Tally>();
  for (const e of answerEvents(events)) {
    for (const s of e.skills) {
      const x = t.get(s) ?? { answered: 0, points: 0 };
      x.answered++;
      x.points += RESULT_POINTS[e.result];
      t.set(s, x);
    }
  }
  return new Set([...t].filter(([, v]) => isWeak(v)).map(([k]) => k));
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministic mock selection: questions from the mock band and the bands below it, never repeated.
 * Order of preference: weak areas, never answered, the mock band itself. Areas are spread evenly.
 */
export function pickMockQuestions(mock: MockDef, questions: InterviewQuestion[], events: StoredEvent[]): InterviewQuestion[] {
  const limit = bandRank(mock.band);
  const pool = questions.filter((q) => bandRank(q.band) <= limit);
  const weak = new Set(summarise(events, questions).weakAreas);
  const seen = new Set(answerEvents(events).map((e) => e.questionId));
  const score = (q: InterviewQuestion) => (weak.has(q.area) ? 0 : 4) + (seen.has(q.id) ? 2 : 0) + (q.band === mock.band ? 0 : 1);
  const ranked = [...pool].sort((a, b) => score(a) - score(b) || hash(mock.id + a.id) - hash(mock.id + b.id) || a.id.localeCompare(b.id));
  const picked: InterviewQuestion[] = [];
  const perArea = new Map<string, number>();
  while (picked.length < mock.questionCount && picked.length < ranked.length) {
    let best: InterviewQuestion | undefined;
    let bestKey = Infinity;
    for (const q of ranked) {
      if (picked.includes(q)) continue;
      const key = (perArea.get(q.area) ?? 0) * 100 + score(q);
      if (key < bestKey) {
        best = q;
        bestKey = key;
      }
    }
    if (!best) break;
    picked.push(best);
    perArea.set(best.area, (perArea.get(best.area) ?? 0) + 1);
  }
  return picked;
}
