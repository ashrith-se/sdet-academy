import { describe, expect, it } from 'vitest';
import { errorHeadline, feedbackForProblem, feedbackForRun, firstLine, type FeedbackInput } from '../../src/web/feedback.js';

type R = FeedbackInput['result'];
const base: R = { status: 'passed', validated: false, tests: [], typeErrors: [], mutantsCaught: [], stderr: '' };
const input = (r: Partial<R>, o: Partial<Omit<FeedbackInput, 'result'>> = {}): FeedbackInput => ({
  result: { ...base, ...r },
  kind: 'guided',
  hintsUsed: 0,
  hintsAvailable: 3,
  prior: [],
  ...o,
});

describe('feedbackForRun', () => {
  it('validated pass: says what was proved and mentions the hint-free bonus', () => {
    const f = feedbackForRun(input({ validated: true }, { kind: 'challenge' }));
    expect(f.tone).toBe('success');
    expect(f.headline).toMatch(/Validated/);
    expect(f.lines.join(' ')).toMatch(/on your own/);
    expect(f.lines.join(' ')).toMatch(/hint-free bonus/);
    expect(f.lines.length).toBeLessThanOrEqual(3);
  });
  it('no hint-free mention when hints were used, or when it was validated before', () => {
    expect(feedbackForRun(input({ validated: true }, { hintsUsed: 1 })).lines.join(' ')).not.toMatch(/hint-free/);
    expect(feedbackForRun(input({ validated: true }, { prior: [{ validated: true }] })).lines.join(' ')).not.toMatch(/hint-free/);
  });
  it('mentions caught mutants on a validated run', () => {
    const f = feedbackForRun(input({ validated: true, mutantsCaught: [{ mutant: 'a', caught: true }, { mutant: 'b', caught: true }] }));
    expect(f.lines.join(' ')).toMatch(/2 planted bugs/);
  });
  it('bounce-back after earlier failures', () => {
    const f = feedbackForRun(input({ validated: true }, { kind: 'debug', prior: [{ validated: false }, { validated: false }] }));
    expect(f.headline).toBe('You fixed it. That is exactly how debugging works.');
    expect(f.lines[0]).toMatch(/found the bug/);
  });
  it('passed but not validated because a mutant survived: teaching moment naming the mutant', () => {
    const f = feedbackForRun(input({ mutantsCaught: [{ mutant: 'login-accepts-any-password', caught: false }, { mutant: 'x', caught: true }] }));
    expect(f.tone).toBe('teach');
    expect(f.headline).toMatch(/teaching moment/);
    expect(f.lines.join(' ')).toMatch(/passes on the healthy app, but it would also pass on a broken one/);
    expect(f.lines.join(' ')).toContain('login-accepts-any-password');
    expect(f.lines.join(' ')).not.toMatch(/\bx\b\./);
    expect(f.nextStep).toMatch(/assertion/);
  });
  it('passed, nothing missed, still not validated: hidden checks', () => {
    const f = feedbackForRun(input({}));
    expect(f.headline).toMatch(/not validated/);
    expect(f.lines.join(' ')).toMatch(/hidden/);
  });
  it('failed tests point at the FIRST failing test and its message', () => {
    const f = feedbackForRun(
      input({
        status: 'failed',
        tests: [
          { title: 'ok one', status: 'passed', durationMs: 1 },
          { title: 'second counts up', status: 'failed', durationMs: 1, error: 'AssertionError: Second call should return 2\n    at file.js:3' },
          { title: 'third', status: 'failed', durationMs: 1, error: 'other' },
        ],
      }),
    );
    expect(f.headline).toMatch(/tells us exactly where to look/);
    expect(f.lines[0]).toContain('second counts up');
    expect(f.lines.join(' ')).toContain('AssertionError: Second call should return 2');
    expect(f.lines.join(' ')).not.toContain('third');
  });
  it('type errors (TS), even when the code ran', () => {
    const f = feedbackForRun(input({ status: 'passed', typeErrors: ["counter.ts(3,5): error TS2322: Type 'string' is not assignable to type 'number'."] }));
    expect(f.headline).toMatch(/TypeScript spotted a problem/);
    expect(f.lines[0]).toContain('TS2322');
    expect(f.nextStep).toMatch(/never validated/);
  });
  it('compile or load error', () => {
    const f = feedbackForRun(input({ status: 'error', stderr: 'node:internal\n/ws/a.js:3\nSyntaxError: Unexpected token }\n    at wrap' }));
    expect(f.tone).toBe('error');
    expect(f.lines[0]).toContain('SyntaxError: Unexpected token }');
  });
  it('timeout suggests looking for an infinite loop', () => {
    const f = feedbackForRun(input({ status: 'timeout' }));
    expect(f.headline).toMatch(/ran too long/);
    expect(f.nextStep).toMatch(/loop/);
  });
  it('suggests a hint after the 3rd failed attempt only, not every time', () => {
    const failed: Partial<R> = { status: 'failed', tests: [{ title: 't', status: 'failed', durationMs: 1, error: 'e' }] };
    const prior = (n: number) => Array.from({ length: n }, () => ({ validated: false }));
    expect(feedbackForRun(input(failed, { prior: prior(1) })).lines.join(' ')).not.toMatch(/hint/);
    expect(feedbackForRun(input(failed, { prior: prior(2) })).lines.join(' ')).toMatch(/next hint is there/);
    expect(feedbackForRun(input(failed, { prior: prior(3) })).lines.join(' ')).not.toMatch(/hint/);
    expect(feedbackForRun(input(failed, { prior: prior(5) })).lines.join(' ')).toMatch(/next hint is there/);
    // no hints left: nothing to suggest
    expect(feedbackForRun(input(failed, { prior: prior(2), hintsUsed: 3 })).lines.join(' ')).not.toMatch(/hint/);
  });
  it('never exceeds 3 lines', () => {
    const f = feedbackForRun(input({ typeErrors: ['x'] }, { prior: [{ validated: false }, { validated: false }] }));
    expect(f.lines.length).toBeLessThanOrEqual(3);
  });
});

describe('feedbackForProblem', () => {
  it('is honest that nothing ran', () => {
    for (const kind of ['busy', 'unavailable', 'network', 'invalid', 'other'] as const) {
      const f = feedbackForProblem({ kind, message: 'm' });
      expect((f.headline + f.lines.join(' ') + f.nextStep).length).toBeGreaterThan(10);
    }
    expect(feedbackForProblem({ kind: 'busy', message: '' }).lines.join(' ')).toMatch(/not run/);
    expect(feedbackForProblem({ kind: 'unavailable', message: '' }).tone).toBe('error');
  });
});

describe('helpers', () => {
  it('firstLine skips stack frames and truncates', () => {
    expect(firstLine('\n  at foo (x.js:1)\nreal message')).toBe('real message');
    expect(firstLine('x'.repeat(500), 50)).toHaveLength(50);
    expect(firstLine(undefined)).toBe('');
  });
  it('errorHeadline prefers the named error line', () => {
    expect(errorHeadline('noise\nReferenceError: foo is not defined\nmore')).toBe('ReferenceError: foo is not defined');
    expect(errorHeadline('just text')).toBe('just text');
  });
});
