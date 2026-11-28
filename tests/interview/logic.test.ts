import { describe, it, expect } from 'vitest';
import type { InterviewQuestion, MockDef, Skill, ExerciseDef, LessonMeta } from '../../src/shared/schemas.js';
import type { StoredEvent } from '../../src/server/persistence/index.js';
import { pickMockQuestions, summarise, weakSkills } from '../../src/server/interview/logic.js';
import { evaluateReadiness, READINESS_DISCLAIMER, type ReadinessFile } from '../../src/server/interview/readiness.js';
import { computeMastery } from '../../src/server/mastery/engine.js';

const choice = (id: string, area: InterviewQuestion['area'], band: InterviewQuestion['band'], skills = ['javascript']): InterviewQuestion => ({
  id, area, band, kind: 'choice', competency: 'Some skill', prompt: 'A prompt for the learner', skills, options: ['a', 'b'], answer: [0], explanation: 'Because it is.',
});
const QS = [
  choice('iq-js-async-001', 'js-async', 'junior'),
  choice('iq-js-async-002', 'js-async', 'junior'),
  choice('iq-js-async-003', 'js-async', 'intermediate'),
  choice('iq-git-001', 'git', 'junior', ['git']),
  choice('iq-git-002', 'git', 'senior', ['git']),
  choice('iq-typescript-001', 'typescript', 'junior', ['typescript']),
  choice('iq-typescript-002', 'typescript', 'intermediate', ['typescript']),
];
let n = 0;
const ans = (q: string, area: string, result: 'correct' | 'incorrect' | 'self-good' | 'self-partial' | 'self-missed', skills = ['javascript']): StoredEvent => ({
  type: 'interview-answer', id: ++n, at: `2026-01-01T00:00:${String(n % 60).padStart(2, '0')}Z`, questionId: q, area, band: 'junior', skills, result, attemptedBeforeReveal: true,
});

describe('summarise', () => {
  it('scores correct=1, self-good=1, self-partial=0.5, others 0', () => {
    const s = summarise([ans('a', 'git', 'correct'), ans('b', 'git', 'self-partial'), ans('c', 'git', 'incorrect'), ans('d', 'git', 'self-good')], QS);
    const git = s.areas.find((a) => a.area === 'git')!;
    expect(git.answered).toBe(4);
    expect(git.scorePct).toBe(63); // 2.5 / 4
    expect(git.selfRated).toBe(2);
    expect(git.weak).toBe(false);
    expect(s.overall).toEqual({ answered: 4, scorePct: 63, selfRated: 2 });
  });
  it('needs at least 3 answers and a score below 60 percent to be weak', () => {
    expect(summarise([ans('a', 'git', 'incorrect'), ans('b', 'git', 'incorrect')], QS).weakAreas).toEqual([]);
    expect(summarise([ans('a', 'git', 'incorrect'), ans('b', 'git', 'incorrect'), ans('c', 'git', 'self-missed')], QS).weakAreas).toEqual(['git']);
    // exactly 60 percent is not weak
    const sixty = [ans('a', 'git', 'correct'), ans('b', 'git', 'correct'), ans('c', 'git', 'correct'), ans('d', 'git', 'incorrect'), ans('e', 'git', 'incorrect')];
    expect(summarise(sixty, QS).weakAreas).toEqual([]);
  });
  it('offers new or missed questions for weak areas only, at most five', () => {
    const many = Array.from({ length: 8 }, (_, i) => choice(`iq-git-1${i}`, 'git', 'junior', ['git']));
    const qs = [...QS, ...many];
    const ev = [ans('iq-git-001', 'git', 'incorrect'), ans('iq-git-002', 'git', 'correct'), ans('iq-git-110', 'git', 'incorrect'), ans('iq-git-111', 'git', 'incorrect')];
    const s = summarise(ev, qs);
    expect(s.weakAreas).toEqual(['git']);
    expect(s.next).toHaveLength(1);
    const ids = s.next[0]!.questions.map((q) => q.id);
    expect(ids).toHaveLength(5);
    expect(ids).not.toContain('iq-git-002'); // answered correctly
    expect(ids.slice(0, 5).every((i) => i !== 'iq-git-001' && i !== 'iq-git-110')).toBe(true); // new ones come first
  });
  it('a question answered right after a miss is no longer offered', () => {
    const ev = [ans('iq-git-001', 'git', 'incorrect'), ans('iq-git-001', 'git', 'incorrect'), ans('iq-git-001', 'git', 'incorrect'), ans('iq-git-001', 'git', 'correct')];
    const s = summarise(ev, QS);
    expect(s.next[0]!.questions.map((q) => q.id)).not.toContain('iq-git-001');
  });
  it('ignores events of other types', () => {
    const s = summarise([{ type: 'quiz', quizId: 'q', scorePct: 10, skills: [], at: 'x' }], QS);
    expect(s.overall.answered).toBe(0);
  });
});

describe('weakSkills', () => {
  it('flags skills with 3+ answers under 60 percent', () => {
    const ev = [ans('a', 'git', 'incorrect', ['git']), ans('b', 'git', 'incorrect', ['git']), ans('c', 'git', 'incorrect', ['git', 'javascript']), ans('d', 'git', 'correct', ['javascript'])];
    expect([...weakSkills(ev)]).toEqual(['git']);
  });
});

describe('pickMockQuestions', () => {
  const mock: MockDef = { id: 'mock-x', band: 'intermediate', title: 'X', minutes: 10, questionCount: 4, roundLessonId: 'iv-x', verbal: { prompt: 'p', keyPoints: ['a', 'b', 'c'] } };
  it('uses the band and lower bands only, with no repeats, spread over areas', () => {
    const picked = pickMockQuestions(mock, QS, []);
    expect(picked).toHaveLength(4);
    expect(new Set(picked.map((q) => q.id)).size).toBe(4);
    expect(picked.some((q) => q.band === 'senior')).toBe(false);
    expect(new Set(picked.map((q) => q.area)).size).toBeGreaterThanOrEqual(3);
  });
  it('is deterministic and never returns more than exist', () => {
    expect(pickMockQuestions(mock, QS, []).map((q) => q.id)).toEqual(pickMockQuestions(mock, QS, []).map((q) => q.id));
    expect(pickMockQuestions({ ...mock, questionCount: 50 }, QS, [])).toHaveLength(6);
    expect(pickMockQuestions(mock, [], [])).toEqual([]);
  });
  it('weights weak areas first', () => {
    const ev = [ans('iq-git-001', 'git', 'incorrect', ['git']), ans('iq-git-001', 'git', 'incorrect', ['git']), ans('iq-git-001', 'git', 'incorrect', ['git'])];
    const picked = pickMockQuestions({ ...mock, questionCount: 1 }, QS, ev);
    expect(picked[0]!.area).toBe('git');
  });
});

describe('interview events and mastery', () => {
  const skills: Skill[] = [{ id: 'javascript', name: 'JavaScript', category: 'Programming', language: 'shared' }];
  const lessons: LessonMeta[] = [{ id: 'l1', title: 'L1', stage: 0, section: 's', languages: ['js'], prerequisites: [], skills: ['javascript'], minutes: 5, depth: 'hands-on', exerciseIds: ['c1'] }];
  const exercises: ExerciseDef[] = [{ id: 'c1', title: 'Challenge one', kind: 'challenge', lessonId: 'l1', languages: ['js'], instructions: '', skills: ['javascript'], hints: [], learnerFile: {}, mutants: [], timeoutMs: 1000, mode: 'node' }];
  const NOW = new Date('2026-02-01T00:00:00Z');
  const weak = [ans('a', 'js-async', 'incorrect'), ans('b', 'js-async', 'incorrect'), ans('c', 'js-async', 'incorrect')];
  const run = (events: StoredEvent[], interviewWeakSkills?: Set<string>) => computeMastery({ skills, lessons, exercises, events, revisionFlags: [], now: NOW, interviewWeakSkills })[0]!;

  it('interview answers alone never raise a state', () => {
    const good = Array.from({ length: 10 }, () => ans('a', 'js-async', 'correct'));
    expect(run(good, weakSkills(good)).state).toBe('not-started');
  });
  it('weak interview skills get a revision flag and a plain reason, without changing the state', () => {
    const base = run([]);
    const flagged = run(weak, weakSkills(weak));
    expect(base.revisionFlag).toBe(false);
    expect(flagged.state).toBe(base.state);
    expect(flagged.revisionFlag).toBe(true);
    expect(flagged.reason).toContain('interview practice');
    expect(run(weak).revisionFlag).toBe(false); // optional input: absent means no change
  });
});

describe('evaluateReadiness', () => {
  const skills: Skill[] = [{ id: 'javascript', name: 'JavaScript', category: 'Programming', language: 'js' }, { id: 'javascript', name: 'JavaScript', category: 'Programming', language: 'ts' }];
  const lessons: LessonMeta[] = [{ id: 'l1', title: 'Lesson one', stage: 0, section: 's', languages: ['js'], prerequisites: [], skills: ['javascript'], minutes: 5, depth: 'hands-on', exerciseIds: ['c1'] }];
  const exercises: ExerciseDef[] = [{ id: 'c1', title: 'Challenge one', kind: 'challenge', lessonId: 'l1', languages: ['js'], instructions: '', skills: ['javascript'], hints: [], learnerFile: {}, mutants: [], timeoutMs: 1000, mode: 'node' }];
  const file: ReadinessFile = {
    gates: [{ id: 'r01', area: 'JavaScript', skills: ['javascript'], minState: 'competent', lessons: ['l1'], note: 'A note here' }],
    graduation: [
      { id: 'g01', title: 'Lesson', rule: { type: 'lesson-complete', lessonIds: ['l1'] } },
      { id: 'g02', title: 'Exercise', rule: { type: 'exercise-validated', exerciseIds: ['c1'] } },
      { id: 'g03', title: 'Skill', rule: { type: 'skill-state', skills: ['javascript'], minState: 'competent' } },
      { id: 'g10', title: 'Mocks', rule: { type: 'mocks', min: 3 } },
      { id: 'g11', title: 'Score', rule: { type: 'interview-score', minPct: 70, minAnswered: 4 } },
    ],
  };
  const NOW = new Date('2026-02-01T00:00:00Z');
  const evaluate = (events: StoredEvent[]) => {
    const mastery = computeMastery({ skills, lessons, exercises, events, revisionFlags: [], now: NOW });
    return evaluateReadiness({ file, skills, lessons, exercises, mastery, events });
  };
  const att = (validated: boolean): StoredEvent => ({ type: 'attempt', at: '2026-01-15T00:00:00Z', attempt: { exerciseId: 'c1', language: 'js', at: '2026-01-15T00:00:00Z', status: 'passed', validated, hintsUsed: 0, durationMs: 1 } });
  const mock = (): StoredEvent => ({ type: 'mock-interview', at: '2026-01-16T00:00:00Z', mockId: 'mock-x', band: 'junior', durationSec: 60, timedOut: false, questions: { answered: 3, correct: 2, total: 3 }, roundAttempted: true, verbal: { pointsChecked: 2, pointsTotal: 3 } });

  it('is not-met with exact missing evidence when nothing was done', () => {
    const r = evaluate([]);
    expect(r.disclaimer).toBe(READINESS_DISCLAIMER);
    expect(r.disclaimer).toContain('not a guarantee');
    expect(r.gates[0]).toMatchObject({ id: 'r01', status: 'not-met', evidence: [] });
    expect(r.gates[0]!.missing).toEqual(['JavaScript: no evidence yet. Needs competent or higher.', 'Complete the lesson: Lesson one']);
    expect(r.graduation.every((g) => g.status === 'not-met')).toBe(true);
    expect(r.graduation.find((g) => g.id === 'g10')!.missing[0]).toContain('3 more mock interviews');
  });
  it('is partial, then met, from real evidence', () => {
    const half = evaluate([att(true)]);
    expect(half.gates[0]!.status).toBe('partial'); // skill competent, lesson not complete
    expect(half.gates[0]!.evidence[0]).toContain('competent');
    const g2 = half.graduation.find((g) => g.id === 'g02')!;
    expect(g2.status).toBe('met');
    expect(g2.evidence).toEqual(['Exercise validated: Challenge one']);
    const all = evaluate([att(true), { type: 'lesson-complete', at: '2026-01-15T00:00:00Z', lessonId: 'l1', language: 'js' }]);
    expect(all.gates[0]!.status).toBe('met');
    expect(all.counts).toMatchObject({ gatesMet: 1, gatesTotal: 1 });
  });
  it('does not count unvalidated attempts', () => {
    expect(evaluate([att(false)]).graduation.find((g) => g.id === 'g02')!.status).toBe('not-met');
  });
  it('mock rule: needs three completed mocks', () => {
    expect(evaluate([mock(), mock()]).graduation.find((g) => g.id === 'g10')).toMatchObject({ status: 'partial' });
    const r = evaluate([mock(), mock(), mock()]).graduation.find((g) => g.id === 'g10')!;
    expect(r.status).toBe('met');
    expect(r.evidence).toEqual(['Completed mock interviews: 3']);
  });
  it('interview-score rule needs enough answers and a high enough score', () => {
    const few = [ans('a', 'git', 'correct'), ans('b', 'git', 'correct')];
    expect(evaluate(few).graduation.find((g) => g.id === 'g11')).toMatchObject({ status: 'partial' });
    const enough = [...few, ans('c', 'git', 'self-good'), ans('d', 'git', 'correct')];
    expect(evaluate(enough).graduation.find((g) => g.id === 'g11')!.status).toBe('met');
  });
});
