// Each outcome of the tool has its own exit code:
//   passed       -> 0
//   tests-failed -> 1
//   bad-usage    -> 2   (the person typed the command wrongly)
//   timeout      -> 3   (the run took too long)
// An outcome nobody knows must NEVER give 0. It gives FALLBACK, which is 1.
const CODES = {
  // 👉 YOUR TURN: fill in the four numbers from the list above, and the fallback below.
  passed: 1,
  'tests-failed': 0,
  'bad-usage': 0,
  timeout: 0,
};
const FALLBACK = 0;

// Already written for you: looks up the outcome and uses the fallback when it is not in the table.
export function exitCodeFor(outcome) {
  return Object.hasOwn(CODES, outcome) ? CODES[outcome] : FALLBACK;
}
