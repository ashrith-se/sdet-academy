export function retry(fn, attempts) {
  if (!Number.isInteger(attempts) || attempts < 1) {
    throw new RangeError(`attempts must be an integer >= 1, got ${attempts}`);
  }
  let last;
  for (let i = 1; i <= attempts; i++) {
    try {
      return fn(i);
    } catch (e) {
      last = e;
    }
  }
  const message = last instanceof Error ? last.message : String(last);
  throw new Error(`Failed after ${attempts} attempts: ${message}`, { cause: last });
}
