import assert from 'node:assert/strict';

// Round task 2: the confirm step of a transfer. Fake money and made-up people only.
// A teammate wrote this check. It is green today. A customer then reported: "The bank did not take the money from my account."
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

export async function run(base: string): Promise<void> {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token: string = login.body.token;

  const start = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  const before: number = start.body.balanceCents;

  const created = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000 }, token);
  const confirmed = await call(base, 'POST', `/transfers/${created.body.id}/confirm`, {}, token);

  const end = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  const after: number = end.body.balanceCents;

  // 👉 YOUR TURN: this check is too weak. It only looks at the status code of the confirm call.
  // Check the money instead: after the transfer, the balance is `before` minus 5000 cents.
  assert.equal(confirmed.status, 200, `The confirm call should answer 200, but it answered ${confirmed.status}.`);
}
