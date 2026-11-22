// Mission: catch and finally.
export function tryParse(text) {
  // TODO
  return { ok: true, value: undefined };
}

export function runWithLog(fn, log) {
  log.push('start');
  // TODO: call fn and make sure "end" is always logged
  return fn();
}
