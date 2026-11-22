// Turns an exit code into a verdict for a report.
export function verdict(exitCode) {
  // 👉 YOUR TURN: which exit code means passed?
  return exitCode === 1 ? 'passed' : 'failed';
}
