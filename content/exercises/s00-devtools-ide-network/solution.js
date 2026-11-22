export function summariseNetwork(entries) {
  const failed = entries.filter((e) => e.status === 0 || e.status >= 400).map((e) => e.url);
  let slowest = null;
  let max = -Infinity;
  const byType = {};
  for (const e of entries) {
    if (e.ms > max) {
      max = e.ms;
      slowest = e.url;
    }
    byType[e.type] = (byType[e.type] ?? 0) + 1;
  }
  return { total: entries.length, failed, slowest, byType };
}
