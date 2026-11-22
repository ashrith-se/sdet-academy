export function didPass(result) {
  return result.exitCode === 0 && !result.timedOut;
}
