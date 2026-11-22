export function tryParse(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

export function runWithLog(fn, log) {
  log.push('start');
  try {
    return fn();
  } finally {
    log.push('end');
  }
}
