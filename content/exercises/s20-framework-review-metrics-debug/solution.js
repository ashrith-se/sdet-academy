// tests look like { name: 'login', attempts: ['failed', 'passed'] }  (first attempt first)
const percent = (part, total) => (total === 0 ? 0 : Math.round((part / total) * 100));

export function passRate(tests) {
  const passed = tests.filter((t) => t.attempts.at(-1) === 'passed');
  return percent(passed.length, tests.length);
}

export function flakyRate(tests) {
  const flaky = tests.filter((t) => t.attempts[0] === 'failed' && t.attempts.at(-1) === 'passed');
  return percent(flaky.length, tests.length);
}
