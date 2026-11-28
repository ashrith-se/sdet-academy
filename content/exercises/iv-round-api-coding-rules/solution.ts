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
  assert.equal(asAuditor.status, 403, `Rule A: the auditor must be refused with 403, but the bank answered ${asAuditor.status}.`);

  // Rule B
  const negative = await send(customer, 'ACC-1001', 'ACC-1002', -500);
  assert.equal(negative.status, 422, `Rule B: a negative amount is bad input, so 422 is expected, but the bank answered ${negative.status}.`);

  // Rule C
  const same = await send(customer, 'ACC-1001', 'ACC-1001', 100);
  assert.equal(same.status, 422, `Rule C: the same account on both sides must give 422, but the bank answered ${same.status}.`);
  assert.equal(same.body.code, 'SAME_ACCOUNT', `Rule C: the error code should be SAME_ACCOUNT, but the bank sent ${same.body.code}.`);

  // Rule D
  const good = await send(customer, 'ACC-1001', 'ACC-1002', 100);
  await call(base, 'POST', `/transfers/${good.body.id}/confirm`, {}, customer);
  const log = await call(base, 'GET', '/audit?action=transfer.confirm', undefined, auditor);
  assert.equal(log.body.total, 1, `Rule D: one transfer was confirmed, so the audit log needs 1 transfer.confirm entry. It has ${log.body.total}.`);
}
