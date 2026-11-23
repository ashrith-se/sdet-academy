export type Result = { status: string };
export type Spec = { title: string; tests: { results: Result[] }[] };
export type Suite = { specs: Spec[]; suites?: Suite[] };
export type Report = { suites: Suite[] };

// 👉 YOUR TURN: which result statuses mean "the try did not pass"?
export const BAD_STATES = ['failed'];

// Counts tests by their LAST try. A test that failed first and passed later is flaky.
export function countStates(report: Report): { passed: number; failed: number; flaky: number; skipped: number } {
  const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0 };
  const visit = (suite: Suite) => {
    for (const spec of suite.specs) {
      for (const test of spec.tests) {
        const last = test.results.at(-1);
        if (!last) continue;
        const earlierBad = test.results.slice(0, -1).some((r) => BAD_STATES.includes(r.status));
        if (last.status === 'skipped') counts.skipped++;
        else if (BAD_STATES.includes(last.status)) counts.failed++;
        else if (earlierBad) counts.flaky++;
        else counts.passed++;
      }
    }
    for (const child of suite.suites ?? []) visit(child);
  };
  report.suites.forEach(visit);
  return counts;
}
