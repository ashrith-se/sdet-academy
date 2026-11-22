// robot.ts - the Shop Inspector test robot (TypeScript).
// Every check returns a CheckResult: which check, did it pass, and one readable sentence of evidence.

export interface CheckResult {
  name: string;
  passed: boolean;
  details: string;
}

const GOOD_EMAIL = 'user@example.test';
const GOOD_PASSWORD = 'Password123!';

interface Reply {
  status: number;
  // The shop's JSON could be anything (or missing), so we keep it loose and check it before use.
  data: any;
}

// Helper (already written for you): call the shop and give back { status, data }.
// It never throws on a 4xx/5xx answer; it DOES throw if the shop cannot be reached at all.
async function requestJson(
  baseUrl: string,
  path: string,
  opts: { method?: string; body?: unknown; token?: string } = {},
): Promise<Reply> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const data: any = await res.json().catch(() => null);
  return { status: res.status, data };
}

function describeError(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

// Mission 1: is the front door guarded properly?
export async function checkLogin(baseUrl: string): Promise<CheckResult> {
  const name = 'login';
  try {
    const good = await requestJson(baseUrl, '/api/login', { method: 'POST', body: { email: GOOD_EMAIL, password: GOOD_PASSWORD } });
    if (good.status !== 200 || typeof good.data?.token !== 'string') {
      return { name, passed: false, details: `valid login should give 200 and a token, but got status ${good.status}` };
    }
    const bad = await requestJson(baseUrl, '/api/login', { method: 'POST', body: { email: GOOD_EMAIL, password: 'not-the-password' } });
    if (bad.status !== 401) {
      return { name, passed: false, details: `a wrong password should be rejected with 401, but got status ${bad.status}` };
    }
    return { name, passed: true, details: 'valid login accepted (200 + token) and wrong password rejected (401)' };
  } catch (e) {
    return { name, passed: false, details: `could not run the check: ${describeError(e)}` };
  }
}

// Mission 2: does the search box really search?
export async function checkSearch(baseUrl: string): Promise<CheckResult> {
  const name = 'search';
  try {
    const term = 'mug';
    const hit = await requestJson(baseUrl, `/api/products?q=${encodeURIComponent(term)}`);
    const items: Array<{ name: string }> | undefined = hit.data?.items;
    if (hit.status !== 200 || !Array.isArray(items)) {
      return { name, passed: false, details: `search should answer 200 with a list, got status ${hit.status}` };
    }
    if (items.length === 0) {
      return { name, passed: false, details: `searching "${term}" found nothing, but a product with that word exists` };
    }
    const strangers = items.filter((p) => !String(p.name).toLowerCase().includes(term));
    if (strangers.length > 0) {
      return { name, passed: false, details: `searching "${term}" also returned unrelated products such as "${strangers[0]!.name}" (${items.length} results)` };
    }
    const miss = await requestJson(baseUrl, `/api/products?q=${encodeURIComponent('zzz-no-such-product')}`);
    if (miss.status !== 200 || !Array.isArray(miss.data?.items) || miss.data.items.length !== 0) {
      return { name, passed: false, details: `a search with no match should return an empty list, got ${miss.data?.items?.length} items` };
    }
    return { name, passed: true, details: `"${term}" returned ${items.length} matching product(s); a nonsense term returned an empty list` };
  } catch (e) {
    return { name, passed: false, details: `could not run the check: ${describeError(e)}` };
  }
}

// Mission 3: does the cart add up?
export async function checkCart(baseUrl: string): Promise<CheckResult> {
  const name = 'cart';
  try {
    const login = await requestJson(baseUrl, '/api/login', { method: 'POST', body: { email: GOOD_EMAIL, password: GOOD_PASSWORD } });
    const token: unknown = login.data?.token;
    if (login.status !== 200 || typeof token !== 'string') {
      return { name, passed: false, details: `could not log in to test the cart (status ${login.status})` };
    }
    const wanted = [{ productId: 1, qty: 2 }, { productId: 5, qty: 1 }];
    let expectedCount = 0;
    let expectedTotal = 0;
    for (const line of wanted) {
      const product = await requestJson(baseUrl, `/api/products/${line.productId}`);
      if (product.status !== 200 || typeof product.data?.price !== 'number') {
        return { name, passed: false, details: `could not read the price of product ${line.productId}` };
      }
      const added = await requestJson(baseUrl, '/api/cart', { method: 'POST', body: line, token });
      if (added.status !== 201) {
        return { name, passed: false, details: `adding product ${line.productId} should answer 201, got ${added.status}` };
      }
      expectedCount += line.qty;
      expectedTotal += (product.data.price as number) * line.qty;
    }
    expectedTotal = Math.round(expectedTotal * 100) / 100;
    const cart = await requestJson(baseUrl, '/api/cart', { token });
    if (cart.status !== 200) {
      return { name, passed: false, details: `reading the cart should answer 200, got ${cart.status}` };
    }
    if (cart.data?.count !== expectedCount) {
      return { name, passed: false, details: `cart count should be ${expectedCount} but the shop says ${cart.data?.count}` };
    }
    if (cart.data?.total !== expectedTotal) {
      return { name, passed: false, details: `cart total should be ${expectedTotal} but the shop says ${cart.data?.total}` };
    }
    return { name, passed: true, details: `cart shows ${expectedCount} items totalling ${expectedTotal}, as expected` };
  } catch (e) {
    return { name, passed: false, details: `could not run the check: ${describeError(e)}` };
  }
}

// FINAL BOSS: run every check and write an honest report.
// Return an object shaped like this:
//   { ok: true|false, passedCount: 3, failedCount: 0, summary: '3/3 checks passed', checks: [ {name, passed, details}, ... ] }
// Rules of the game:
//   * the checks are exactly the three above, named 'login', 'search', 'cart' (in that order)
//   * ok is true only if EVERY check passed
//   * summary is `${passedCount}/${total} checks passed`
//   * one crashing check must not stop the others: a check that throws becomes a failed entry with the error in details
//   * no hardcoded results: the report must come from really running the checks
export interface Report {
  ok: boolean;
  passedCount: number;
  failedCount: number;
  summary: string;
  checks: CheckResult[];
}

export async function runAllChecks(baseUrl: string): Promise<Report> {
  // TODO: write it.
  return { ok: false, passedCount: 0, failedCount: 0, summary: 'TODO', checks: [] };
}
