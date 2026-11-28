import assert from 'node:assert/strict';

// Round task 1: the daily limit of the Practice Bank. Fake money and made-up people only.
// The limit is 5000.00, which is 500000 cents. Exactly the limit is allowed. One cent more is refused.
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

// The academy runs this function. It must finish with no error on a healthy bank.
export async function run(base: string): Promise<void> {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token: string = login.body.token;

  // Check 1: one cent over the limit is refused.
  const over = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1002', toAccount: 'ACC-1001', amountCents: 500001 }, token);
  // 👉 YOUR TURN 1: a state conflict such as a limit is status 409. Replace 0.
  assert.equal(over.status, 0, `Over the limit: expected the status of a state conflict, but the bank answered ${over.status}.`);
  // 👉 YOUR TURN 2: the error code names the rule. Replace 'TODO'.
  assert.equal(over.body.code, 'TODO', `Over the limit: the error code should name the limit rule, but the bank sent ${over.body.code}.`);

  // Check 2: exactly the limit is allowed.
  const exact = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1002', toAccount: 'ACC-1001', amountCents: 500000 }, token);
  // 👉 YOUR TURN 3: a new transfer is created. The status for "created" is 201. Replace 0.
  assert.equal(exact.status, 0, `Exactly the limit: the transfer should be created, but the bank answered ${exact.status}.`);
}
