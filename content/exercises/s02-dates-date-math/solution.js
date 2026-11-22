const DAY = 24 * 60 * 60 * 1000;

export function addDays(date, n) {
  return new Date(date.getTime() + n * DAY);
}

export function daysBetween(a, b) {
  return Math.trunc((b - a) / DAY);
}
