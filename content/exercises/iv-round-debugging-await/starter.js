// Round task 1: one transfer, then read the new balance. Fake money and made-up people only.
// The robot crashes with: Cannot read properties of undefined (reading 'balanceCents')
const BANK = '/api/bank';

async function call(base, method, path, body, token) {
  const res = await fetch(`${base}${BANK}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// Sends 5000 cents from ACC-1001 to ACC-1002, confirms it, and returns the new balance of ACC-1001.
export async function balanceAfterTransfer(base) {
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token = login.body.token;
  const created = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000 }, token);
  await call(base, 'POST', `/transfers/${created.body.id}/confirm`, {}, token);
  // 👉 YOUR TURN: one word is missing on the next line.
  const account = call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  return account.body.balanceCents;
}
