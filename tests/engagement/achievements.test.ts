import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { loadAchievements, parseAchievements } from '../../src/server/engagement/achievements.js';

describe('achievements loader', () => {
  it('the shipped content/achievements.json is valid with unique ids and some hidden ones', () => {
    const defs = loadAchievements(path.resolve('content', 'achievements.json'));
    expect(defs.length).toBeGreaterThanOrEqual(20);
    expect(new Set(defs.map((d) => d.id)).size).toBe(defs.length);
    expect(defs.some((d) => d.hidden)).toBe(true);
  });
  it('rejects unknown criteria types, bad ids and duplicates', () => {
    const mk = (a: unknown[]) => JSON.stringify({ version: 1, achievements: a });
    const ok = { id: 'a', title: 'A', description: 'd', tier: 'bronze', criteria: { type: 'bothLanguages' } };
    expect(parseAchievements(mk([ok]))).toHaveLength(1);
    expect(() => parseAchievements(mk([{ ...ok, criteria: { type: 'xpAtLeast', min: 5 } }]))).toThrow();
    expect(() => parseAchievements(mk([{ ...ok, id: 'Bad Id' }]))).toThrow();
    expect(() => parseAchievements(mk([ok, ok]))).toThrow(/duplicate/);
    expect(() => parseAchievements('{nope')).toThrow(/invalid JSON/);
  });
  it('a missing file means no achievements', () => {
    expect(loadAchievements(path.resolve('content', 'does-not-exist.json'))).toEqual([]);
  });
});
