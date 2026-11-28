// Data cleanup: put the Practice Bank back to its start. Fake money only.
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
  const reset = () => fetch(`${base}/__reset`, { method: 'POST' });
  await reset();
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token = login.body.token;
  const made = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000 }, token);
  await call(base, 'POST', `/transfers/${made.body.id}/confirm`, {}, token);
  const dirty = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);

  await reset(); // the cleanup step

  const oldToken = await call(base, 'GET', '/accounts', undefined, token);
  const again = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const clean = await call(base, 'GET', '/accounts/ACC-1001', undefined, again.body.token);
  const next = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 100 }, again.body.token);
  return {
    balanceAfterTransfer: dirty.body.balanceCents,
    oldTokenAfterReset: oldToken.status,
    balanceAfterReset: clean.body.balanceCents,
    firstTransferIdAfterReset: next.body.id,
  };
}

// 👉 YOUR TURN: write what the bank answers before and after the reset.
export const expected = {
  balanceAfterTransfer: 795000, // ACC-1001 after one confirmed transfer of 5000 cents
  oldTokenAfterReset: 401, // the status when you use the token from before the reset
  balanceAfterReset: 800000, // ACC-1001 after the reset
  firstTransferIdAfterReset: 'TRF-0001', // the id of the first transfer after the reset
};
