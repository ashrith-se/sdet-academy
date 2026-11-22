export function describeExit(code) {
  if (!Number.isInteger(code) || code < 0) return { ok: false, kind: 'unknown' };
  switch (code) {
    case 0: return { ok: true, kind: 'success' };
    case 1: return { ok: false, kind: 'error' };
    case 2: return { ok: false, kind: 'misuse' };
    case 126: return { ok: false, kind: 'not-executable' };
    case 127:
    case 9009: return { ok: false, kind: 'not-found' };
    case 130: return { ok: false, kind: 'interrupted' };
    case 137: return { ok: false, kind: 'killed' };
    case 143: return { ok: false, kind: 'terminated' };
    default:
      if (code >= 129 && code <= 159) return { ok: false, kind: 'signal', signal: code - 128 };
      return { ok: false, kind: 'error' };
  }
}
