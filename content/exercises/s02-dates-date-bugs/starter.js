export function nextWeek(date) {
  date.setUTCDate(date.getUTCDate() + 7);
  return date;
}

export function monthLabel(date) {
  const month = String(date.getUTCMonth()).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}`;
}
