const CODES = {
  passed: 0,
  'tests-failed': 1,
  'bad-usage': 2,
  timeout: 3,
};
const FALLBACK = 1;

export function exitCodeFor(outcome) {
  return Object.hasOwn(CODES, outcome) ? CODES[outcome] : FALLBACK;
}
