import assert from 'node:assert/strict';

// Round task 3 (boss): four rules of the Practice Bank. Fake money and made-up people only.
//   Rule A: the auditor may only read. An auditor who creates a transfer is refused with status 403.
//   Rule B: an amount must be above zero. A negative amount is bad input: status 422.
//   Rule C: you cannot send money to the same account. Status 422 and the error code SAME_ACCOUNT.
//   Rule D: the audit log records each confirmed transfer. The auditor finds 1 entry for the action transfer.confirm.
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

async function login(base: string, email: string): Promise<string> {
  const r = await call(base, 'POST', '/login', { email, password: 'Bank123!' });
  return r.body.token;
}

// The academy runs this function. It must finish with no error on a healthy bank.
export async function run(base: string): Promise<void> {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const customer = await login(base, 'cust@example.test');
  const auditor = await login(base, 'audit@example.test');
  const send = (token: string, from: string, to: string, amountCents: number) =>
    call(base, 'POST', '/transfers', { fromAccountId: from, toAccount: to, amountCents }, token);

  // Rule A
  const asAuditor = await send(auditor, 'ACC-1001', 'ACC-1002', 100);
  // 👉 YOUR TURN 1: write an assert.equal that checks the status of asAuditor. Add a message that teaches.

  // Rule B
  const negative = await send(customer, 'ACC-1001', 'ACC-1002', -500);
  // 👉 YOUR TURN 2: check the status of negative.

  // Rule C
  const same = await send(customer, 'ACC-1001', 'ACC-1001', 100);
  // 👉 YOUR TURN 3: check the status of same AND its error code (same.body.code).

  // Rule D
  const good = await send(customer, 'ACC-1001', 'ACC-1002', 100);
  await call(base, 'POST', `/transfers/${good.body.id}/confirm`, {}, customer);
  const log = await call(base, 'GET', '/audit?action=transfer.confirm', undefined, auditor);
  // 👉 YOUR TURN 4: check that the log has exactly one entry. The number of entries is log.body.total.
}
