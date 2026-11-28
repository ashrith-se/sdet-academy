// Milestone 3: the history of an account. Newest first, five rows per page.
const BANK = '/api/bank';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${BANK}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// This function sends the real requests. Do not change it.
export async function observe(base: string) {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token = login.body.token;
  const history = (query: string) => call(base, 'GET', `/accounts/ACC-1001/transactions${query}`, undefined, token);

  const first = await history('');
  const last = await history('?page=3');
  const credits = await history('?type=credit');
  const bad = await history('?page=0');
  return {
    total: first.body.total,
    firstPageCount: first.body.items.length,
    newestDate: first.body.items[0].at.slice(0, 10),
    balanceAfterNewest: first.body.items[0].balanceAfterCents,
    lastPageCount: last.body.items.length,
    creditTotal: credits.body.total,
    onlyCredits: credits.body.items.every((row: { type: string }) => row.type === 'credit'),
    badPage: bad.status,
  };
}

// 👉 YOUR TURN: write what a healthy bank must answer. Replace each placeholder.
export const expected = {
  total: 12, // all rows of ACC-1001 in the seed data
  firstPageCount: 5, // rows on page 1 when you send no pageSize
  newestDate: '2026-02-28', // the date of the first row. The newest row comes first.
  lastPageCount: 2, // rows on page 3 (12 rows, 5 per page)
  creditTotal: 4, // rows when you filter with type=credit
  badPage: 400, // the status for page=0, which is not allowed
};
