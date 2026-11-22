export function nextWeek(date) {
  const copy = new Date(date);
  copy.setUTCDate(copy.getUTCDate() + 7);
  return copy;
}

export function monthLabel(date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}`;
}
