import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadInterview, loadLibrary } from '../../src/server/content/interview.js';
import { FIXTURE, KNOWN } from './helpers.js';

let tmp: string;
beforeEach(() => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-')); });
afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('loadInterview', () => {
  it('loads the fixture questions and mocks', () => {
    const s = loadInterview(FIXTURE, KNOWN);
    expect(s.questions).toHaveLength(7);
    expect(s.mocks.map((m) => m.id)).toEqual(['mock-fixture-junior']);
    expect(s.question('iq-js-async-001')?.kind).toBe('choice');
    expect(s.mock('mock-fixture-junior')?.roundLessonId).toBe('iv-fixture-round');
  });
  it('accepts a missing or empty content folder', () => {
    const s = loadInterview(tmp, KNOWN);
    expect(s.questions).toEqual([]);
    expect(s.mocks).toEqual([]);
    expect(s.readiness).toEqual({ gates: [], graduation: [] });
    fs.mkdirSync(path.join(tmp, 'interview'));
    expect(loadInterview(tmp, KNOWN).questions).toEqual([]);
  });
  it('fails loudly on invalid questions', () => {
    fs.mkdirSync(path.join(tmp, 'interview'));
    fs.writeFileSync(path.join(tmp, 'interview', 'js-async.json'), JSON.stringify({ area: 'js-async', questions: [{ id: 'iq-js-async-001', area: 'js-async', band: 'junior', kind: 'choice', competency: 'Some skill', prompt: 'A prompt that is long enough', skills: ['javascript'], explanation: 'Because of reasons.' }] }));
    expect(() => loadInterview(tmp, KNOWN)).toThrow(/Invalid interview content/);
  });
  it('fails when a mock points at a missing or non iv- lesson', () => {
    fs.mkdirSync(path.join(tmp, 'interview'));
    const mock = { id: 'mock-x', band: 'junior', title: 'X', minutes: 5, questionCount: 1, roundLessonId: 'not-there', verbal: { prompt: 'p', keyPoints: ['a', 'b', 'c'] } };
    fs.writeFileSync(path.join(tmp, 'interview', 'mocks.json'), JSON.stringify({ mocks: [mock] }));
    expect(() => loadInterview(tmp, KNOWN)).toThrow(/round lesson/);
    expect(() => loadInterview(tmp, { ...KNOWN, lessons: new Set(['not-there']) })).toThrow(/must start with iv-/);
  });
  it('fails on readiness rules that name unknown ids', () => {
    fs.mkdirSync(path.join(tmp, 'interview'));
    fs.writeFileSync(path.join(tmp, 'interview', 'readiness.json'), JSON.stringify({ gates: [{ id: 'r01', area: 'JavaScript', skills: ['nope'], note: 'A note here' }], graduation: [] }));
    expect(() => loadInterview(tmp, KNOWN)).toThrow(/unknown skill nope/);
  });
});

describe('loadLibrary', () => {
  it('lists all collections, with entries from the fixture', () => {
    const lib = loadLibrary(FIXTURE);
    expect(lib.index.collections).toHaveLength(7);
    expect(lib.index.total).toBe(2);
    const e = lib.entry('locator-order');
    expect(e?.meta).toMatchObject({ collection: 'quick-references', title: 'Locator order of preference', tags: ['locators', 'getByRole', 'getByTestId'] });
    expect(e?.markdown).toContain('getByRole');
    expect(lib.entry('missing')).toBeUndefined();
  });
  it('is empty and honest when there is no library', () => {
    const lib = loadLibrary(tmp);
    expect(lib.index.total).toBe(0);
    expect(lib.index.collections.every((c) => c.entries.length === 0)).toBe(true);
  });
  it('fails loudly on an unknown collection', () => {
    fs.mkdirSync(path.join(tmp, 'library', 'weird'), { recursive: true });
    expect(() => loadLibrary(tmp)).toThrow(/unknown collection/);
  });
});
