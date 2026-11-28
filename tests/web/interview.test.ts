import { describe, it, expect } from 'vitest';
import { AREA_LABELS, areaLabel, canReveal, canShowKeyPoints, filterLibrary, formatClock, isChoicePickValid, roundGate, secondsLeft, type LibCollection } from '../../src/web/interview.js';
import { sectionPath } from '../../src/web/sections.js';
import { INTERVIEW_AREAS } from '../../src/shared/schemas.js';

describe('attempt before reveal (UI rules)', () => {
  it('Reveal needs a real attempt', () => {
    expect(canReveal('')).toBe(false);
    expect(canReveal('   \n ')).toBe(false);
    expect(canReveal('my answer')).toBe(true);
  });
  it('key points for the spoken part need a written explanation', () => {
    expect(canShowKeyPoints('too short')).toBe(false);
    expect(canShowKeyPoints('I would test the happy path first and then errors.')).toBe(true);
  });
  it('a choice pick is valid only with the right number of picks', () => {
    expect(isChoicePickValid({ multi: false }, [])).toBe(false);
    expect(isChoicePickValid({ multi: false }, [1])).toBe(true);
    expect(isChoicePickValid({ multi: true }, [])).toBe(false);
    expect(isChoicePickValid({ multi: true }, [0, 2])).toBe(true);
  });
});

describe('roundGate', () => {
  const startedAt = '2026-01-01T10:00:00Z';
  const base = { exerciseIds: ['e1', 'e2'], startedAt };
  it('is off until the round is opened', () => {
    expect(roundGate({ ...base, opened: false, attempts: [{ exerciseId: 'e1', at: '2026-01-01T10:05:00Z' }] }).enabled).toBe(false);
  });
  it('is off without an attempt on a round exercise after the start', () => {
    expect(roundGate({ ...base, opened: true, attempts: [] }).enabled).toBe(false);
    expect(roundGate({ ...base, opened: true, attempts: [{ exerciseId: 'other', at: '2026-01-01T10:05:00Z' }] }).enabled).toBe(false);
    expect(roundGate({ ...base, opened: true, attempts: [{ exerciseId: 'e1', at: '2026-01-01T09:00:00Z' }] }).enabled).toBe(false);
  });
  it('is on after opening and a real attempt', () => {
    expect(roundGate({ ...base, opened: true, attempts: [{ exerciseId: 'e2', at: '2026-01-01T10:05:00Z' }] }).enabled).toBe(true);
  });
  it('is off for a round with no exercises', () => {
    expect(roundGate({ exerciseIds: [], startedAt, opened: true, attempts: [] }).enabled).toBe(false);
  });
});

describe('timer helpers', () => {
  it('formats the clock', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(-5)).toBe('00:00');
  });
  it('counts down and stops at zero', () => {
    const t0 = Date.parse('2026-01-01T10:00:00Z');
    expect(secondsLeft('2026-01-01T10:00:00Z', 600, t0)).toBe(600);
    expect(secondsLeft('2026-01-01T10:00:00Z', 600, t0 + 90_000)).toBe(510);
    expect(secondsLeft('2026-01-01T10:00:00Z', 600, t0 + 700_000)).toBe(0);
  });
});

describe('library search', () => {
  const cols: LibCollection[] = [
    { id: 'quick-references', label: 'Quick', entries: [{ id: 'a', title: 'Locator order', tags: ['getByRole'], collection: 'quick-references', text: 'Use roles before test ids.' }] },
    { id: 'common-errors', label: 'Errors', entries: [{ id: 'b', title: 'Strict mode', tags: ['errors'], collection: 'common-errors', text: 'resolved to 2 elements' }] },
  ];
  it('matches title, tags and body text, all words required', () => {
    const n = (q: string, c = 'all') => filterLibrary(cols, q, c).reduce((x, y) => x + y.entries.length, 0);
    expect(n('')).toBe(2);
    expect(n('locator')).toBe(1);
    expect(n('GETBYROLE')).toBe(1);
    expect(n('2 elements')).toBe(1);
    expect(n('roles ids')).toBe(1);
    expect(n('locator elements')).toBe(0);
    expect(n('', 'common-errors')).toBe(1);
    expect(n('zzz')).toBe(0);
  });
});

describe('navigation and labels', () => {
  it('sends the two sections to their own pages', () => {
    expect(sectionPath('interview-centre')).toBe('/interview');
    expect(sectionPath('knowledge-library')).toBe('/library');
    expect(sectionPath('projects')).toBe('/section/projects');
  });
  it('has a plain label for every area', () => {
    for (const a of INTERVIEW_AREAS) expect(AREA_LABELS[a], a).toBeTruthy();
    expect(areaLabel('unknown-area')).toBe('unknown-area');
  });
});
