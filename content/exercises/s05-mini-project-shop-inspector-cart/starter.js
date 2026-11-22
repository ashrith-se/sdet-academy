// robot.js - the Shop Inspector test robot.
// Every check returns { name, passed, details }:
//   name    = which check this is
//   passed  = true only if the shop behaved correctly
//   details = one plain sentence a human can read ("what did the robot see?")

const GOOD_EMAIL = 'user@example.test';
const GOOD_PASSWORD = 'Password123!';

// Helper (already written for you): call the shop and give back { status, data }.
// It never throws on a 4xx/5xx answer; it DOES throw if the shop cannot be reached at all.
async function requestJson(baseUrl, path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function describeError(e) {
  return e instanceof Error ? e.message : String(e);
}

// Mission 1: is the front door guarded properly?
export async function checkLogin(baseUrl) {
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
export async function checkSearch(baseUrl) {
  const name = 'search';
  try {
    const term = 'mug';
    const hit = await requestJson(baseUrl, `/api/products?q=${encodeURIComponent(term)}`);
    const items = hit.data?.items;
    if (hit.status !== 200 || !Array.isArray(items)) {
      return { name, passed: false, details: `search should answer 200 with a list, got status ${hit.status}` };
    }
    if (items.length === 0) {
      return { name, passed: false, details: `searching "${term}" found nothing, but a product with that word exists` };
    }
    const strangers = items.filter((p) => !String(p.name).toLowerCase().includes(term));
    if (strangers.length > 0) {
      return { name, passed: false, details: `searching "${term}" also returned unrelated products such as "${strangers[0].name}" (${items.length} results)` };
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
export async function checkCart(baseUrl) {
  const name = 'cart';
  try {
    // TODO 1: log in (POST /api/login) and keep the `token` from the answer.
    // TODO 2: add 2 x product 1 and 1 x product 5:  POST /api/cart with body { productId, qty } and the token.
    //         (A good answer has status 201.)
    // TODO 3: work out what the cart SHOULD say: count = 2 + 1.
    //         total = the sum of price x qty. Read each price from GET /api/products/<id> (field `price`),
    //         do not type the prices in by hand. Round the total: Math.round(x * 100) / 100.
    // TODO 4: GET /api/cart with the token. Expect data.count and data.total to equal your numbers.
    // TODO 5: return passed true only if everything matched; otherwise passed false and say what differed.
    return { name, passed: false, details: 'TODO: not written yet' };
  } catch (e) {
    return { name, passed: false, details: `could not run the check: ${describeError(e)}` };
  }
}
