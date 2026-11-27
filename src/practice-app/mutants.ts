import type { Request } from 'express';

/** Defect ids the practice app can inject. Toggle with cookie `mutant=<id>` or header `x-mutant`. */
import { LAB_MUTANTS } from './labs/index.js';

const CORE_MUTANTS: Record<string, string> = {
  'login-no-success-message': 'Login succeeds but the welcome status message is never shown.',
  'login-accepts-any-password': 'Login accepts any non-empty password for the known user.',
  'login-wrong-error-text': 'Failed login shows the wrong error text.',
  'shop-search-ignored': 'The product search query (q) is ignored.',
  'cart-count-wrong': 'The cart count is off by one.',
  'logout-keeps-session': 'Logout clears the cookie but the server still accepts the old session.',
  'admin-open-to-all': 'Normal users can open the admin page and read the admin API.',
  'signup-no-validation': 'The signup form accepts empty or invalid fields.',
  'orders-wrong-total': 'Order history shows every total one dollar too high.',
  'report-slow': 'The report takes 6 seconds to load, longer than the default 5 second check.',
  'report-api-500': 'The report service fails with a 500 error and the page logs a console error.',
};

export const MUTANTS: Record<string, string> = { ...CORE_MUTANTS, ...LAB_MUTANTS };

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
