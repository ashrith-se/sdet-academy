export function exitCodeFor(failedCount) {
  if (failedCount > 0) {
    return 1;
  }
  return 0;
}
