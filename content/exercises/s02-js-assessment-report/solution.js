export function buildReport(records) {
  const list = Array.isArray(records) ? records : [];
  const totals = { pass: 0, fail: 0, skip: 0, unknown: 0 };
  const byTag = {};
  const owners = new Set();
  let slowest = null;
  let slowestMs = -Infinity;
  for (const r of list) {
    if (r === null || typeof r !== 'object') continue;
    const status = String(r.status ?? '').trim().toLowerCase();
    if (status === 'pass' || status === 'fail' || status === 'skip') totals[status]++;
    else totals.unknown++;
    if (Number.isFinite(r.durationMs) && r.durationMs > slowestMs) {
      slowestMs = r.durationMs;
      slowest = r.name;
    }
    const tags = Array.isArray(r.tags) ? new Set(r.tags) : new Set();
    for (const tag of tags) byTag[tag] = (byTag[tag] ?? 0) + 1;
    const owner = r.owner?.name;
    if (typeof owner === 'string' && owner !== '') owners.add(owner);
  }
  const known = totals.pass + totals.fail;
  return {
    totals,
    slowest,
    byTag,
    owners: [...owners].sort(),
    passRate: known === 0 ? null : Math.round((totals.pass / known) * 100),
  };
}
