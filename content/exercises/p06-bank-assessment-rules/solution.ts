// Final assessment: the rules of the Practice Bank. Fake money and made-up people only.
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
  const login = async (email: string) => (await call(base, 'POST', '/login', { email, password: 'Bank123!' })).body.token;
  const cust = await login('cust@example.test');
  const auditor = await login('audit@example.test');
  const send = (token: string, from: string, to: string, amountCents: number) =>
    call(base, 'POST', '/transfers', { fromAccountId: from, toAccount: to, amountCents }, token);

  const overLimit = await send(cust, 'ACC-1002', 'ACC-1001', 500001);
  const negative = await send(cust, 'ACC-1001', 'ACC-1002', -500);
  const sameAccount = await send(cust, 'ACC-1001', 'ACC-1001', 100);
  const asAuditor = await send(auditor, 'ACC-1001', 'ACC-1002', 100);
  const atLimit = await send(cust, 'ACC-1002', 'ACC-1001', 500000);
  const confirmed = await call(base, 'POST', `/transfers/${atLimit.body.id}/confirm`, {}, cust);
  const nextOne = await send(cust, 'ACC-1002', 'ACC-1001', 1);

  const log = await call(base, 'GET', '/audit?action=transfer.confirm', undefined, auditor);
  const customerLog = await call(base, 'GET', '/audit', undefined, cust);
  const writeLog = await call(base, 'POST', '/audit', {}, auditor);
  return {
    overLimit: overLimit.status,
    overLimitCode: overLimit.body.code,
    negative: negative.status,
    sameAccountCode: sameAccount.body.code,
    asAuditor: asAuditor.status,
    atLimit: atLimit.status,
    confirmAtLimit: confirmed.status,
    nextOneCode: nextOne.body.code,
    confirmEntries: log.body.total,
    confirmActor: log.body.items[0]?.actor,
    customerLog: customerLog.status,
    writeLog: writeLog.status,
  };
}

// 👉 YOUR TURN: write what a healthy bank must answer. Use only the rules of the lesson.
export const expected = {
  overLimit: 409, // 5000.01 in one day
  negative: 422, // an amount below zero
  sameAccountCode: 'SAME_ACCOUNT', // the error code for sending money to the same account
  asAuditor: 403, // the auditor tries to create a transfer
  atLimit: 201, // exactly 5000.00, which is the limit and not over it
  nextOneCode: 'DAILY_LIMIT_EXCEEDED', // one more cent after the limit is used up
  confirmEntries: 1, // transfer.confirm entries in the audit log after one confirm
  confirmActor: 'cust@example.test', // who is named in that audit entry
  customerLog: 403, // a customer reads the audit log
  writeLog: 405, // the auditor tries to write to the audit log
};
