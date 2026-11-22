import type { Request } from 'express';

/** Defect ids the practice app can inject. Toggle with cookie `mutant=<id>` or header `x-mutant`. */
export const MUTANTS: Record<string, string> = {
  'login-no-success-message': 'Login succeeds but the welcome status message is never shown.',
  'login-accepts-any-password': 'Login accepts any non-empty password for the known user.',
  'login-wrong-error-text': 'Failed login shows the wrong error text.',
  'shop-search-ignored': 'The product search query (q) is ignored.',
  'cart-count-wrong': 'The cart count is off by one.',
};

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      out[k] = part.slice(i + 1).trim();
    }
  }
  return out;
}

/** Active, known mutants for this request (cookie `mutant`, header `x-mutant`; comma-separated allowed). */
export function activeMutants(req: Pick<Request, 'headers'>): Set<string> {
  const raw: string[] = [];
  const h = req.headers['x-mutant'];
  if (typeof h === 'string') raw.push(h);
  const c = parseCookies(req.headers.cookie).mutant;
  if (c) raw.push(c);
  const set = new Set<string>();
  for (const r of raw) {
    for (const id of r.split(',')) {
      const t = id.trim();
      if (Object.hasOwn(MUTANTS, t)) set.add(t);
    }
  }
  return set;
}
