// Symptom: 450 is reported as server-error and 299 as redirect.
export function statusClass(code) {
  const family = Math.round(code / 100);
  return { 1: 'info', 2: 'success', 3: 'redirect', 4: 'client-error', 5: 'server-error' }[family] ?? 'unknown';
}
