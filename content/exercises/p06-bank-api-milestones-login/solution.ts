// Milestone 1: login and roles on the Practice Bank. Fake money and made-up people only.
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
  const good = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const bad = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'wrong-password' });
  const auditor = await call(base, 'POST', '/login', { email: 'audit@example.test', password: 'Bank123!' });
  const mine = await call(base, 'GET', '/accounts', undefined, good.body.token);
  const noLogin = await call(base, 'GET', '/accounts');
  const asAuditor = await call(base, 'GET', '/accounts', undefined, auditor.body.token);
  const other = await call(base, 'GET', '/accounts/ACC-2001', undefined, good.body.token);
  return {
    goodLogin: good.status,
    role: good.body.role,
    wrongPassword: bad.status,
    wrongPasswordCode: bad.body.code,
    noLogin: noLogin.status,
    myAccountCount: mine.body.items.length,
    auditorAccounts: asAuditor.status,
    otherCustomerAccount: other.status,
  };
}

// 👉 YOUR TURN: write what a healthy bank must answer. Replace each 0.
export const expected = {
  goodLogin: 200, // login with the right password
  wrongPassword: 401, // login with the wrong password
  noLogin: 401, // the accounts list with no login at all
  myAccountCount: 2, // how many accounts Casey Customer sees
  auditorAccounts: 403, // the auditor asks for the customer accounts list
  otherCustomerAccount: 403, // Casey asks for ACC-2001, which belongs to Robin
};
