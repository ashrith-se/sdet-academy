// A test robot that checks one transfer. It passes the first time and fails when you run it again.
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

// The robot sends 5000 cents ($50.00) from ACC-1001 to ACC-1002 and checks the new balance of ACC-1001.
export async function run(base: string) {
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token = login.body.token;

  const start = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  const before: number = start.body.balanceCents;

  const created = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000 }, token);
  await call(base, 'POST', `/transfers/${created.body.id}/confirm`, {}, token);

  const end = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  const after: number = end.body.balanceCents;

  // 👉 YOUR TURN: the wanted balance must not depend on what other runs left behind.
  const wanted: number = before - 5000;
  return { before, after, wanted, ok: after === wanted };
}
