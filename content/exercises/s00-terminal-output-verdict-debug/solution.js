export function verdict(exitCode) {
  return exitCode === 0 ? 'passed' : 'failed';
}
