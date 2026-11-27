import { describe, it, expect } from 'vitest';
import { computeMastery, MASTERY_CONFIG } from '../../src/server/mastery/engine.js';
import type { ExerciseDef, LessonMeta, Skill } from '../../src/shared/schemas.js';
import type { StoredEvent } from '../../src/server/persistence/index.js';

const NOW = new Date('2026-06-01T00:00:00Z');
const skills: Skill[] = [
  { id: 'locators', name: 'Locators', category: 'pw', language: 'js' },
  { id: 'locators', name: 'Locators', category: 'pw', language: 'ts' },
  { id: 'testing-basics', name: 'Basics', category: 'core', language: 'shared' },
];
const lesson = (id: string, sk: string[]): LessonMeta => ({
  id, title: id, stage: 0, section: 's', languages: ['js', 'ts'], prerequisites: [], skills: sk,
  minutes: 5, depth: 'hands-on', exerciseIds: [],
});
const lessons = [lesson('l-loc', ['locators']), lesson('l-basics', ['testing-basics'])];
const ex = (id: string, kind: ExerciseDef['kind'], sk: string[]): ExerciseDef => ({
  id, title: id, kind, lessonId: 'l-loc', languages: ['js', 'ts'], instructions: '', skills: sk,
  hints: [], learnerFile: {}, mutants: [], timeoutMs: 1000, mode: 'playwright',
});
const exercises = [
  ex('g1', 'guided', ['locators']), ex('c1', 'challenge', ['locators']), ex('d1', 'debug', ['locators']),
  ex('cb', 'challenge', ['testing-basics']),
];

let n = 0;
const att = (exerciseId: string, language: 'js' | 'ts', o: { validated?: boolean; hints?: number; at?: string; status?: 'passed' | 'failed' } = {}): StoredEvent => ({
  type: 'attempt', at: o.at ?? '2026-05-30T00:00:00Z', id: ++n,
  attempt: { exerciseId, language, at: o.at ?? '2026-05-30T00:00:00Z', status: o.status ?? 'passed', validated: o.validated ?? true, hintsUsed: o.hints ?? 0, durationMs: 1 },
});
const view = (lessonId: string, language: 'js' | 'ts' | 'shared'): StoredEvent => ({ type: 'lesson-viewed', lessonId, language, at: '2026-05-30T00:00:00Z' });
const quiz = (scorePct: number): StoredEvent => ({ type: 'quiz', quizId: 'q', scorePct, skills: ['locators', 'testing-basics'], at: '2026-05-30T00:00:00Z' });

function st(events: StoredEvent[], skillId = 'locators', language: 'js' | 'ts' | 'shared' = 'js', flags: { skillId: string; language: 'js' | 'ts' | 'shared' }[] = []) {
  const r = computeMastery({ skills, lessons, exercises, events, revisionFlags: flags, now: NOW });
  return r.find((s) => s.skillId === skillId && s.language === language)!;
}

describe('computeMastery', () => {
  it('not-started with no evidence, every skill has a reason', () => {
    const r = computeMastery({ skills, lessons, exercises, events: [], revisionFlags: [], now: NOW });
    expect(r).toHaveLength(3);
    for (const s of r) { expect(s.state).toBe('not-started'); expect(s.reason.length).toBeGreaterThan(0); expect(s.revisionFlag).toBe(false); }
  });

  it.each([
    ['lesson viewed', [view('l-loc', 'js')], 'learning'],
    ['guided attempt', [att('g1', 'js', { validated: false, status: 'failed' })], 'practising'],
    ['failed challenge', [att('c1', 'js', { validated: false, status: 'failed' })], 'practising'],
    ['passed but unvalidated challenge', [att('c1', 'js', { validated: false })], 'practising'],
    ['validated guided only', [att('g1', 'js')], 'practising'],
    ['validated challenge', [att('c1', 'js', { hints: 2 })], 'competent'],
    ['challenge + debug but hints used', [att('c1', 'js', { hints: 2 }), att('d1', 'js')], 'competent'],
    ['debug only', [att('d1', 'js')], 'practising'],
    ['challenge(0 hints) + debug', [att('c1', 'js'), att('d1', 'js')], 'advanced'],
    ['advanced + quiz 80', [att('c1', 'js'), att('d1', 'js'), quiz(80)], 'mastered'],
    ['advanced + quiz 79', [att('c1', 'js'), att('d1', 'js'), quiz(79)], 'advanced'],
  ] as const)('%s -> %s', (_n, events, expected) => {
    expect(st([...events]).state).toBe(expected);
  });

  it('quiz alone never mastered (nor above learning)', () => {
    const s = st([quiz(100)]);
    expect(s.state).toBe('learning');
    expect(st([view('l-loc', 'js'), quiz(100)]).state).toBe('learning');
  });

  it('quiz + competent only is not mastered', () => {
    expect(st([att('c1', 'js'), quiz(100)]).state).toBe('competent');
  });

  it('JS pass does not raise TS', () => {
    const ev = [att('c1', 'js'), att('d1', 'js'), quiz(100), view('l-loc', 'js')];
    expect(st(ev, 'locators', 'js').state).toBe('mastered');
    expect(st(ev, 'locators', 'ts').state).toBe('learning'); // only quiz evidence
    expect(st([att('c1', 'js')], 'locators', 'ts').state).toBe('not-started');
    expect(st([att('c1', 'ts')], 'locators', 'js').state).toBe('not-started');
  });

  it('JS challenge + TS debug are not merged', () => {
    const ev = [att('c1', 'js'), att('d1', 'ts')];
    expect(st(ev, 'locators', 'js').state).toBe('competent');
    expect(st(ev, 'locators', 'ts').state).toBe('practising');
  });

  it('shared skill is tracked once from any language', () => {
    expect(st([att('cb', 'ts')], 'testing-basics', 'shared').state).toBe('competent');
    expect(st([view('l-basics', 'js')], 'testing-basics', 'shared').state).toBe('learning');
  });

  it('shared lesson-view counts for js and ts; ts view does not count for js', () => {
    expect(st([view('l-loc', 'shared')], 'locators', 'js').state).toBe('learning');
    expect(st([view('l-loc', 'shared')], 'locators', 'ts').state).toBe('learning');
    expect(st([view('l-loc', 'ts')], 'locators', 'js').state).toBe('not-started');
  });

  it('opening an unrelated lesson gives nothing', () => {
    expect(st([view('l-basics', 'js')], 'locators', 'js').state).toBe('not-started');
  });

  it('stale detection suggests revision without lowering state', () => {
    const old = att('c1', 'js', { at: '2026-03-01T00:00:00Z' });
    const s = st([old]);
    expect(s.state).toBe('competent');
    expect(s.revisionFlag).toBe(true);
    expect(s.reason).toMatch(/Revision suggested/);
    expect(s.lastPracticedAt).toBe('2026-03-01T00:00:00Z');
    const fresh = st([att('c1', 'js', { at: '2026-05-25T00:00:00Z' })]);
    expect(fresh.revisionFlag).toBe(false);
  });

  it('stale threshold is configurable', () => {
    const ev = [att('c1', 'js', { at: '2026-05-25T00:00:00Z' })];
    const r = computeMastery({ skills, lessons, exercises, events: ev, revisionFlags: [], now: NOW }, { staleDays: 3 });
    expect(r.find((s) => s.language === 'js')!.revisionFlag).toBe(true);
    expect(MASTERY_CONFIG.staleDays).toBe(30);
  });

  it('manual revision flags persist regardless of freshness and are per language', () => {
    const f = [{ skillId: 'locators', language: 'js' as const }];
    expect(st([att('c1', 'js')], 'locators', 'js', f).revisionFlag).toBe(true);
    expect(st([att('c1', 'js')], 'locators', 'ts', f).revisionFlag).toBe(false);
    expect(st([], 'locators', 'js', f).state).toBe('not-started');
  });

  it('quiz threshold is configurable', () => {
    const ev = [att('c1', 'js'), att('d1', 'js'), quiz(60)];
    const r = computeMastery({ skills, lessons, exercises, events: ev, revisionFlags: [], now: NOW }, { quizMasteryPct: 50 });
    expect(r.find((s) => s.language === 'js')!.state).toBe('mastered');
  });

  it('is pure: does not mutate inputs', () => {
    const ev = [att('c1', 'js')];
    const snap = JSON.stringify(ev);
    st(ev);
    expect(JSON.stringify(ev)).toBe(snap);
  });
});

describe('computeMastery explanation fields (Phase 5)', () => {
  it('gives raw evidence and a next step for every state', () => {
    const none = st([]);
    expect(none.evidence).toMatchObject({ viewed: false, attempts: 0, validatedPasses: 0, quizBestPct: null });
    expect(none.next).toContain('open a lesson');
    const learning = st([view('l-loc', 'js')]);
    expect(learning.evidence?.viewed).toBe(true);
    expect(learning.next).toContain('run an exercise');
    expect(st([att('g1', 'js')]).next).toContain('validated challenge');
    expect(st([att('c1', 'js')]).next).toContain('debug');
    expect(st([att('c1', 'js', { hints: 1 }), att('d1', 'js')]).next).toContain('without hints');
    expect(st([att('c1', 'js'), att('d1', 'js')]).next).toContain('quiz');
    expect(st([att('c1', 'js'), att('d1', 'js'), quiz(90)]).next).toContain('Nothing more needed');
  });
  it('counts attempts and keeps JS and TS evidence apart', () => {
    const ev = [att('c1', 'js'), att('g1', 'js'), att('g1', 'ts')];
    expect(st(ev, 'locators', 'js').evidence).toMatchObject({ attempts: 2, validatedPasses: 2, challengePassed: true });
    expect(st(ev, 'locators', 'ts').evidence).toMatchObject({ attempts: 1, challengePassed: false });
  });
  it('sets stale separately from the manual flag', () => {
    const old = st([att('g1', 'js', { at: '2026-01-01T00:00:00Z' })]);
    expect(old.stale).toBe(true);
    expect(old.revisionFlag).toBe(true);
    const manual = st([att('g1', 'js')], 'locators', 'js', [{ skillId: 'locators', language: 'js' }]);
    expect(manual.stale).toBe(false);
    expect(manual.revisionFlag).toBe(true);
  });
});
