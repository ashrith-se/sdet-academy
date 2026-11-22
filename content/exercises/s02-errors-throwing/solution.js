export function requirePositive(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) {
    throw new TypeError(`Expected a number, got ${JSON.stringify(n)}`);
  }
  if (n <= 0) {
    throw new RangeError(`Expected a positive number, got ${n}`);
  }
  return n;
}
