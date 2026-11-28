import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { startHarness, post, type Harness } from './helpers.js';

let h: Harness;
beforeEach(async () => {
  h = await startHarness();
});
afterEach(async () => {
  await h.close();
});
const get = async (p: string) => fetch(`${h.base}${p}`);
const answers = () => h.store.listEvents().filter((e) => e.type === 'interview-answer');

describe('GET /interview/questions', () => {
  it('never contains answers, explanations or model answers', async () => {
    const body = await (await get('/interview/questions')).json();
    expect(body.total).toBe(7);
    const text = JSON.stringify(body);
    for (const k of ['"answer"', 'explanation', 'keyPoints', 'modelAnswer', 'commonMistakes', 'optionNotes', 'followUps']) expect(text).not.toContain(k);
    const q = body.questions.find((x: { id: string }) => x.id === 'iq-js-async-001');
    expect(q.options).toHaveLength(3);
    expect(q.competency).toBeTruthy();
  });
  it('filters by area and band, and rejects unknown values', async () => {
    expect((await (await get('/interview/questions?area=typescript')).json()).total).toBe(2);
    expect((await (await get('/interview/questions?area=js-async&band=intermediate')).json()).total).toBe(1);
    expect((await get('/interview/questions?area=nope')).status).toBe(400);
    expect((await get('/interview/questions?band=nope')).status).toBe(400);
  });
});

describe('choice questions', () => {
  it('marks right and wrong answers and records evidence', async () => {
    const ok = await post(`${h.base}/interview/questions/iq-js-async-001/check`, { answer: [0] });
    expect(await ok.json()).toMatchObject({ correct: true, correctAnswer: [0], explanation: expect.any(String) });
    const bad = await (await post(`${h.base}/interview/questions/iq-js-async-001/check`, { answer: [1] })).json();
    expect(bad.correct).toBe(false);
    expect(bad.optionNotes['1']).toBeTruthy();
    expect(answers().map((e) => e.type === 'interview-answer' && e.result)).toEqual(['correct', 'incorrect']);
    expect(answers()[0]).toMatchObject({ attemptedBeforeReveal: true, area: 'js-async', band: 'junior' });
  });
  it('marks multi-select as a set', async () => {
    const r = await (await post(`${h.base}/interview/questions/iq-js-async-002/check`, { answer: [2, 0] })).json();
    expect(r.correct).toBe(true);
    expect((await (await post(`${h.base}/interview/questions/iq-js-async-002/check`, { answer: [0] })).json()).correct).toBe(false);
  });
  it('rejects bad input and open questions', async () => {
    expect((await post(`${h.base}/interview/questions/iq-js-async-001/check`, { answer: [9] })).status).toBe(400);
    expect((await post(`${h.base}/interview/questions/iq-js-async-001/check`, { answer: [0, 1] })).status).toBe(400);
    expect((await post(`${h.base}/interview/questions/iq-js-async-001/check`, {})).status).toBe(400);
    expect((await post(`${h.base}/interview/questions/iq-js-async-004/check`, { answer: [0] })).status).toBe(400);
    expect((await post(`${h.base}/interview/questions/iq-nope/check`, { answer: [0] })).status).toBe(404);
    expect(answers()).toHaveLength(0);
  });
  it('returns 400 for malformed JSON', async () => {
    const r = await fetch(`${h.base}/interview/questions/iq-js-async-001/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' });
    expect(r.status).toBe(400);
  });
});

describe('open questions: reveal then rate', () => {
  const id = 'iq-js-async-004';
  it('rejects a rating before the reveal', async () => {
    const r = await post(`${h.base}/interview/questions/${id}/rate`, { rating: 'good' });
    expect(r.status).toBe(400);
    expect(answers()).toHaveLength(0);
  });
  it('reveals, then records a self-rated result with the attempt flag', async () => {
    const rev = await (await post(`${h.base}/interview/questions/${id}/reveal`, { attempt: 'The loop runs the queue.' })).json();
    expect(rev.keyPoints).toHaveLength(3);
    expect(rev.modelAnswer).toBeTruthy();
    expect(rev.commonMistakes).toHaveLength(1);
    expect(rev.followUps).toHaveLength(1);
    const rate = await (await post(`${h.base}/interview/questions/${id}/rate`, { rating: 'partial' })).json();
    expect(rate).toMatchObject({ result: 'self-partial', selfRated: true });
    expect(answers()[0]).toMatchObject({ result: 'self-partial', attemptedBeforeReveal: true });
    expect((await post(`${h.base}/interview/questions/${id}/rate`, { rating: 'good' })).status).toBe(400); // one rating per reveal
  });
  it('refuses to reveal the model answer for an empty attempt, and then refuses to rate', async () => {
    const r = await post(`${h.base}/interview/questions/${id}/reveal`, { attempt: '   ' });
    expect(r.status).toBe(400);
    expect(JSON.stringify(r.body ?? {})).not.toContain('modelAnswer');
    expect((await post(`${h.base}/interview/questions/${id}/rate`, { rating: 'missed' })).status).toBe(400);
    expect(answers()).toHaveLength(0);
  });
  it('rejects wrong kinds and bad bodies', async () => {
    expect((await post(`${h.base}/interview/questions/iq-js-async-001/reveal`, { attempt: 'x' })).status).toBe(400);
    expect((await post(`${h.base}/interview/questions/iq-js-async-001/rate`, { rating: 'good' })).status).toBe(400);
    expect((await post(`${h.base}/interview/questions/${id}/reveal`, {})).status).toBe(400);
    await post(`${h.base}/interview/questions/${id}/reveal`, { attempt: 'a' });
    expect((await post(`${h.base}/interview/questions/${id}/rate`, { rating: 'great' })).status).toBe(400);
  });
});

describe('GET /interview/summary', () => {
  it('is honest when nothing was answered', async () => {
    const s = await (await get('/interview/summary')).json();
    expect(s.overall).toEqual({ answered: 0, scorePct: null, selfRated: 0 });
    expect(s.weakAreas).toEqual([]);
    expect(s.areas).toHaveLength(15);
  });
  it('lists weak areas and new questions after real answers', async () => {
    for (let i = 0; i < 3; i++) await post(`${h.base}/interview/questions/iq-js-async-001/check`, { answer: [1] });
    const s = await (await get('/interview/summary')).json();
    expect(s.weakAreas).toEqual(['js-async']);
    const next = s.next[0];
    expect(next.area).toBe('js-async');
    // never-answered questions first, then the missed one; at most 5; no answers in the payload
    expect(next.questions.map((q: { id: string }) => q.id)).toEqual(['iq-js-async-002', 'iq-js-async-003', 'iq-js-async-004', 'iq-js-async-005', 'iq-js-async-001']);
    expect(JSON.stringify(next)).not.toContain('explanation');
  });
});

describe('mock interviews', () => {
  const start = async () => (await post(`${h.base}/interview/mocks/mock-fixture-junior/start`, {})).json();
  const attempt = (at: Date) =>
    h.store.addEvent({ type: 'attempt', attempt: { exerciseId: 'iv-fixture-ex', language: 'js', at: at.toISOString(), status: 'failed', validated: false, hintsUsed: 0, durationMs: 1 } }, at);
  it('lists mocks', async () => {
    const m = await (await get('/interview/mocks')).json();
    expect(m.mocks).toEqual([expect.objectContaining({ id: 'mock-fixture-junior', minutes: 10, roundLessonId: 'iv-fixture-round' })]);
  });
  it('starts with public questions only, no repeats, and the verbal prompt', async () => {
    const s = await start();
    expect(s.deadlineSec).toBe(600);
    expect(s.questions).toHaveLength(3);
    expect(new Set(s.questions.map((q: { id: string }) => q.id)).size).toBe(3);
    expect(s.questions.every((q: { band: string }) => q.band === 'junior')).toBe(true);
    expect(JSON.stringify(s.questions)).not.toContain('explanation');
    expect(s.verbal.keyPoints).toHaveLength(3);
    expect(s.roundLessonId).toBe('iv-fixture-round');
    expect(await start()).toMatchObject({ questions: s.questions }); // deterministic
  });
  it('refuses to complete a mock that was not started', async () => {
    const r = await post(`${h.base}/interview/mocks/mock-fixture-junior/complete`, { durationSec: 5, timedOut: false, answers: [], roundAttempted: false, verbalChecked: 0 });
    expect(r.status).toBe(409);
  });
  it('marks choice answers on the server and records one mock event', async () => {
    const s = await start();
    const choice = s.questions.filter((q: { kind: string }) => q.kind === 'choice');
    const body = {
      durationSec: 120,
      timedOut: false,
      roundAttempted: false,
      verbalChecked: 2,
      answers: choice.map((q: { id: string }, i: number) => ({ questionId: q.id, answer: [i === 0 ? 0 : 1] })),
    };
    const r = await (await post(`${h.base}/interview/mocks/mock-fixture-junior/complete`, body)).json();
    expect(r.recorded).toBe(true);
    expect(r.questions.total).toBe(3);
    expect(r.questions.answered).toBe(choice.length);
    expect(r.verbal).toEqual({ pointsChecked: 2, pointsTotal: 3 });
    expect(h.store.listEvents().filter((e) => e.type === 'mock-interview')).toHaveLength(1);
    expect(answers()).toHaveLength(choice.length);
  });
  it('counts the coding round only when a real attempt exists after the start', async () => {
    attempt(new Date(Date.now() - 3_600_000));
    await start();
    const full = { durationSec: 1, timedOut: false, answers: [], roundAttempted: true, verbalChecked: 0 };
    let r = await (await post(`${h.base}/interview/mocks/mock-fixture-junior/complete`, full)).json();
    expect(r.roundAttempted).toBe(false); // the only attempt is older than the mock
    await start();
    attempt(new Date(Date.now() + 5000));
    r = await (await post(`${h.base}/interview/mocks/mock-fixture-junior/complete`, full)).json();
    expect(r.roundAttempted).toBe(true);
  });
  it('rejects foreign questions and too many ticked points', async () => {
    await start();
    const base = { durationSec: 1, timedOut: false, roundAttempted: false };
    expect((await post(`${h.base}/interview/mocks/mock-fixture-junior/complete`, { ...base, answers: [{ questionId: 'iq-typescript-002', rating: 'good' }], verbalChecked: 0 })).status).toBe(400);
    expect((await post(`${h.base}/interview/mocks/mock-fixture-junior/complete`, { ...base, answers: [], verbalChecked: 9 })).status).toBe(400);
    expect((await post(`${h.base}/interview/mocks/nope/start`, {})).status).toBe(404);
  });
});

describe('library routes', () => {
  it('returns the index, optional text and entries', async () => {
    const idx = await (await get('/library')).json();
    expect(idx.total).toBe(2);
    expect(idx.collections.find((c: { id: string }) => c.id === 'common-errors').entries).toHaveLength(1);
    expect(JSON.stringify(idx)).not.toContain('plain English');
    const full = await (await get('/library?text=1')).json();
    expect(JSON.stringify(full)).toContain('plain English');
    const e = await (await get('/library/strict-mode')).json();
    expect(e.meta.title).toBe('Strict mode violation');
    expect(e.markdown).toContain('strict mode violation');
    expect((await get('/library/none')).status).toBe(404);
    expect((await get('/library/BAD..id')).status).toBe(404);
  });
});
