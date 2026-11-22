const NEXT = {
  new: ['assigned', 'rejected', 'duplicate', 'deferred'],
  assigned: ['in-progress', 'deferred'],
  'in-progress': ['fixed'],
  fixed: ['retest'],
  retest: ['closed', 'reopened'],
  reopened: ['assigned'],
  deferred: ['assigned'],
  closed: [],
  rejected: [],
  duplicate: [],
};

export function auditHistory(history) {
  if (history.length === 0) return { ok: false, at: 0, reason: 'a defect history cannot be empty: it starts with new' };
  if (history[0] !== 'new') return { ok: false, at: 0, reason: `a defect must start as new, not ${history[0]}` };
  for (let i = 1; i < history.length; i++) {
    const prev = history[i - 1];
    const cur = history[i];
    if (!Object.hasOwn(NEXT, cur)) return { ok: false, at: i, reason: `${cur} is not a known status` };
    if (!NEXT[prev].includes(cur)) return { ok: false, at: i, reason: `${prev} -> ${cur} is not allowed` };
  }
  return { ok: true };
}
