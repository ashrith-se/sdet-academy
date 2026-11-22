export function statusClass(code) {
  if (!Number.isInteger(code) || code < 100 || code > 599) return 'unknown';
  return { 1: 'info', 2: 'success', 3: 'redirect', 4: 'client-error', 5: 'server-error' }[Math.floor(code / 100)];
}
