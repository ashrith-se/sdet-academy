// Debug mission: a log line must say which run, which test and which step.
// Replaces the text after "token=" with ***, so a secret never reaches the log.
export function maskSecrets(text) {
  return text.replace(/token=\w+/g, 'token=***');
}
export function formatLog(entry) {
  // 👉 YOUR TURN: the line misses the run, the test and the step, and it can leak a token.
  return `${entry.time} ${entry.level} ${entry.message}`;
}
