// Debug mission: a log line must say which run, which test and which step.
// Replaces the text after "token=" with ***, so a secret never reaches the log.
export function maskSecrets(text) {
  return text.replace(/token=\w+/g, 'token=***');
}
export function formatLog(entry) {
  return `${entry.time} ${entry.level} run=${entry.runId} test=${entry.test} step=${entry.step} ${maskSecrets(entry.message)}`;
}
