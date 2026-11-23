export type AttemptStatus = 'passed' | 'failed' | 'timedOut' | 'skipped';
export type Verdict = 'passed' | 'failed' | 'flaky' | 'skipped';

// 👉 YOUR TURN: what do we call a test that failed first and then passed on a retry?
export const VERDICT_AFTER_RETRY: Verdict = 'passed';

// attempts = the result of each try of ONE test, in order.
export function verdict(attempts: AttemptStatus[]): Verdict {
  const last = attempts[attempts.length - 1];
  if (last === 'skipped') return 'skipped';
  if (last === 'failed' || last === 'timedOut') return 'failed';
  const hadEarlierFailure = attempts.slice(0, -1).some((a) => a === 'failed' || a === 'timedOut');
  return hadEarlierFailure ? VERDICT_AFTER_RETRY : 'passed';
}
