import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, expect as pw, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { bankLab } from '../../src/practice-app/labs/bank-lab.js';

let app: Awaited<ReturnType<typeof startPracticeApp>>;
let browser: Browser;
const contexts: BrowserContext[] = [];

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
  browser = await chromium.launch({ headless: true });
}, 60_000);
afterAll(async () => {
  while (contexts.length) await contexts.pop()!.close();
  await browser?.close();
  await app?.close();
}, 30_000);
beforeEach(async () => {
  await fetch(app.url + '/__reset', { method: 'POST' });
  while (contexts.length) await contexts.pop()!.close();
});

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
async function call(method: string, path: string, token?: string, body?: unknown, mutant?: string): Promise<{ status: number; json: Json; headers: Headers }> {
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (mutant) headers['x-mutant'] = mutant;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const r = await fetch(app.url + '/api/bank' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : null, headers: r.headers };
}
async function login(email: string): Promise<string> {
  const r = await call('POST', '/login', undefined, { email, password: 'Bank123!' });
  expect(r.status).toBe(200);
  return r.json.token as string;
}
const cust = () => login('cust@example.test');
const cust2 = () => login('cust2@example.test');
const auditor = () => login('audit@example.test');
const balance = async (t: string, id: string) => (await call('GET', `/accounts/${id}`, t)).json.balanceCents as number;
async function transfer(t: string, amountCents: number, to = 'ACC-1002', mutant?: string, from = 'ACC-1001') {
  return call('POST', '/transfers', t, { fromAccountId: from, toAccount: to, amountCents }, mutant);
}
async function send(t: string, amountCents: number, to = 'ACC-1002', mutant?: string) {
  const c = await transfer(t, amountCents, to, mutant);
  expect(c.status).toBe(201);
  return call('POST', `/transfers/${c.json.id}/confirm`, t, {}, mutant);
}

describe('registry and login', () => {
  it('has 9 bank- mutants listed by /api/mutants', async () => {
    const ids = Object.keys(bankLab.mutants);
    expect(ids).toHaveLength(9);
    const all = (await (await fetch(app.url + '/api/mutants')).json()) as Record<string, string>;
    for (const id of ids) {
      expect(id.startsWith('bank-')).toBe(true);
      expect(all[id]).toBeTruthy();
    }
  });
  it('login works for 3 roles, rejects a wrong password, and 401 without a token', async () => {
    expect((await call('POST', '/login', undefined, { email: 'cust@example.test', password: 'nope' })).status).toBe(401);
    expect((await call('GET', '/accounts')).status).toBe(401);
    expect((await call('GET', '/accounts', 'bogus')).status).toBe(401);
    const me = await call('GET', '/me', await auditor());
    expect(me.json).toEqual({ email: 'audit@example.test', name: 'Alex Auditor', role: 'auditor' });
    const t = await cust();
    await call('POST', '/logout', t, {});
    expect((await call('GET', '/me', t)).status).toBe(401);
  });
  it('unknown path is a JSON 404', async () => {
    const r = await call('GET', '/nope', await cust());
    expect(r.status).toBe(404);
    expect(r.json.code).toBe('NOT_FOUND');
  });
});

describe('accounts and roles', () => {
  it('customer sees only their own accounts; auditor gets 403; foreign account 403; missing 404', async () => {
    const t = await cust();
    const r = await call('GET', '/accounts', t);
    expect(r.json.items.map((a: Json) => [a.id, a.balanceCents])).toEqual([['ACC-1001', 800000], ['ACC-1002', 1500000]]);
    expect(JSON.stringify(r.json)).not.toContain('ownerEmail');
    expect((await call('GET', '/accounts', await auditor())).status).toBe(403);
    expect((await call('GET', '/accounts/ACC-2001', t)).status).toBe(403);
    expect((await call('GET', '/accounts/ACC-9999', t)).status).toBe(404);
    expect((await call('GET', '/accounts', await cust2())).json.items).toHaveLength(1);
  });
  it('mutant bank-other-customer-account-visible', async () => {
    const r = await call('GET', '/accounts', await cust(), undefined, 'bank-other-customer-account-visible');
    expect(r.json.items).toHaveLength(3);
  });
});

describe('beneficiaries', () => {
  it('add, duplicate, validation, remove, foreign and missing', async () => {
    const t = await cust();
    expect((await call('GET', '/beneficiaries', t)).json.items.map((b: Json) => b.accountNumber)).toEqual(['ACC-2001', 'ACC-9001']);
    const add = await call('POST', '/beneficiaries', t, { name: 'Pat Friend', accountNumber: 'acc-5555' });
    expect(add.status).toBe(201);
    expect(add.json).toMatchObject({ name: 'Pat Friend', accountNumber: 'ACC-5555' });
    expect((await call('POST', '/beneficiaries', t, { name: 'Again', accountNumber: 'ACC-5555' })).status).toBe(409);
    const bad = await call('POST', '/beneficiaries', t, { name: 'X', accountNumber: '1234' });
    expect(bad.status).toBe(422);
    expect(Object.keys(bad.json.fields)).toEqual(['name', 'accountNumber']);
    expect((await call('POST', '/beneficiaries', t, { name: 'Me', accountNumber: 'ACC-1002' })).status).toBe(422);
    expect((await call('DELETE', `/beneficiaries/${add.json.id}`, t)).status).toBe(204);
    expect((await call('DELETE', `/beneficiaries/${add.json.id}`, t)).status).toBe(404);
    expect((await call('DELETE', '/beneficiaries/BEN-1', await cust2())).status).toBe(403);
    expect((await call('GET', '/beneficiaries', await auditor())).status).toBe(403);
  });
});

describe('transfers', () => {
  it('healthy: create is pending, confirm moves the money, confirm again is 409', async () => {
    const t = await cust();
    const c = await transfer(t, 12345, 'ACC-2001');
    expect(c.status).toBe(201);
    expect(c.json).toMatchObject({ status: 'pending', amountCents: 12345, toAccount: 'ACC-2001' });
    expect(await balance(t, 'ACC-1001')).toBe(800000);
    const ok = await call('POST', `/transfers/${c.json.id}/confirm`, t, {});
    expect(ok.status).toBe(200);
    expect(ok.json).toMatchObject({ status: 'completed', balanceCents: 800000 - 12345 });
    expect(await balance(t, 'ACC-1001')).toBe(800000 - 12345);
    expect(await balance(await cust2(), 'ACC-2001')).toBe(300000 + 12345);
    expect((await call('POST', `/transfers/${c.json.id}/confirm`, t, {})).status).toBe(409);
    expect((await call('POST', '/transfers/TRF-9999/confirm', t, {})).status).toBe(404);
    expect((await call('POST', `/transfers/${c.json.id}/confirm`, await cust2(), {})).status).toBe(403);
    const hist = await call('GET', '/accounts/ACC-1001/transactions', t);
    expect(hist.json.items[0]).toMatchObject({ type: 'debit', amountCents: 12345, balanceAfterCents: 800000 - 12345 });
  });
  it('validation: amount, same account, unknown receiver, balance, daily limit', async () => {
    const t = await cust();
    expect((await transfer(t, 0)).status).toBe(422);
    expect((await transfer(t, -500)).status).toBe(422);
    expect((await transfer(t, 10.5)).status).toBe(422);
    expect((await call('POST', '/transfers', t, {})).status).toBe(422);
    const same = await transfer(t, 100, 'ACC-1001');
    expect(same.status).toBe(422);
    expect(same.json.code).toBe('SAME_ACCOUNT');
    const unknown = await transfer(t, 100, 'ACC-7777');
    expect(unknown.status).toBe(422);
    expect(unknown.json.code).toBe('BENEFICIARY_NOT_FOUND');
    expect((await transfer(t, 100, 'ACC-2001', undefined, 'ACC-2001')).status).toBe(403);
    const poor = await call('POST', '/transfers', t, { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 900000 });
    expect(poor.status).toBe(409);
    expect(poor.json.code).toBe('INSUFFICIENT_FUNDS');
    const limit = await transfer(t, 500001, 'ACC-1001', undefined, 'ACC-1002');
    expect(limit.status).toBe(409);
    expect(limit.json).toMatchObject({ code: 'DAILY_LIMIT_EXCEEDED', limitCents: 500000 });
    expect((await send(t, 500000)).status).toBe(200);
    const more = await transfer(t, 1);
    expect(more.status).toBe(409);
    expect(more.json.usedTodayCents).toBe(500000);
  });
  it('auditor gets 403 on transfers', async () => {
    expect((await transfer(await auditor(), 100)).status).toBe(403);
  });
  it('mutant bank-transfer-ignores-limit', async () => {
    expect((await transfer(await cust(), 500001, 'ACC-1002', 'bank-transfer-ignores-limit')).status).toBe(201);
  });
  it('mutant bank-balance-not-debited', async () => {
    const t = await cust();
    expect((await send(t, 5000, 'ACC-1002', 'bank-balance-not-debited')).status).toBe(200);
    expect(await balance(t, 'ACC-1001')).toBe(800000);
    expect(await balance(t, 'ACC-1002')).toBe(1505000);
  });
  it('mutant bank-auditor-can-transfer', async () => {
    expect((await transfer(await auditor(), 100, 'ACC-1002', 'bank-auditor-can-transfer')).status).toBe(201);
  });
  it('mutant bank-negative-amount-accepted', async () => {
    expect((await transfer(await cust(), -500, 'ACC-1002', 'bank-negative-amount-accepted')).status).toBe(201);
  });
  it('mutant bank-same-account-allowed', async () => {
    expect((await transfer(await cust(), 100, 'ACC-1001', 'bank-same-account-allowed')).status).toBe(201);
  });
  it('mutant bank-confirm-skipped', async () => {
    const t = await cust();
    const c = await transfer(t, 4000, 'ACC-1002', 'bank-confirm-skipped');
    expect(c.json.status).toBe('completed');
    expect(await balance(t, 'ACC-1001')).toBe(796000);
  });
});

describe('history', () => {
  it('newest first, paging, filters', async () => {
    const t = await cust();
    const p1 = await call('GET', '/accounts/ACC-1001/transactions', t);
    expect(p1.json).toMatchObject({ total: 12, page: 1, pageSize: 5 });
    expect(p1.json.items.map((x: Json) => x.at.slice(0, 10))).toEqual(['2026-02-28', '2026-02-25', '2026-02-21', '2026-02-18', '2026-02-14']);
    expect(p1.json.items[0].balanceAfterCents).toBe(800000);
    const p3 = await call('GET', '/accounts/ACC-1001/transactions?page=3', t);
    expect(p3.json.items).toHaveLength(2);
    expect((await call('GET', '/accounts/ACC-1001/transactions?type=credit', t)).json.total).toBe(4);
    expect((await call('GET', '/accounts/ACC-1001/transactions?from=2026-02-01&to=2026-02-14', t)).json.total).toBe(4);
    expect((await call('GET', '/accounts/ACC-1001/transactions?q=groceries', t)).json.total).toBe(3);
    expect((await call('GET', '/accounts/ACC-1001/transactions?page=0', t)).status).toBe(400);
    expect((await call('GET', '/accounts/ACC-1001/transactions?type=other', t)).status).toBe(400);
    expect((await call('GET', '/accounts/ACC-2001/transactions', t)).status).toBe(403);
  });
  it('mutant bank-history-wrong-order', async () => {
    const r = await call('GET', '/accounts/ACC-1001/transactions', await cust(), undefined, 'bank-history-wrong-order');
    expect(r.json.items[0].at.slice(0, 10)).toBe('2026-01-05');
  });
});

describe('audit log', () => {
  it('auditor only, read only, deterministic times, records the changes', async () => {
    const a = await auditor();
    const first = await call('GET', '/audit', a);
    expect(first.json.items[0]).toEqual({ id: 1, at: '2026-03-02T09:00:00.000Z', actor: 'audit@example.test', action: 'login', detail: 'Role auditor' });
    const t = await cust();
    await call('POST', '/beneficiaries', t, { name: 'Pat Friend', accountNumber: 'ACC-5555' });
    expect((await send(t, 1000, 'ACC-1002')).status).toBe(200);
    const all = await call('GET', '/audit', a);
    expect(all.json.items.map((e: Json) => e.action)).toEqual(['login', 'login', 'beneficiary.add', 'transfer.create', 'transfer.confirm']);
    const filtered = await call('GET', '/audit?action=transfer.confirm', a);
    expect(filtered.json.total).toBe(1);
    expect(filtered.json.items[0].actor).toBe('cust@example.test');
    expect((await call('GET', '/audit', t)).status).toBe(403);
    expect((await call('GET', '/audit')).status).toBe(401);
    for (const m of ['POST', 'PUT', 'DELETE']) expect((await call(m, '/audit', a, m === 'DELETE' ? undefined : {})).status).toBe(405);
    expect((await call('GET', '/audit', a)).json.total).toBe(5);
  });
  it('mutant bank-audit-missing-entry', async () => {
    const t = await cust();
    expect((await send(t, 1000, 'ACC-1002', 'bank-audit-missing-entry')).status).toBe(200);
    const actions = (await call('GET', '/audit', await auditor())).json.items.map((e: Json) => e.action);
    expect(actions).toContain('transfer.create');
    expect(actions).not.toContain('transfer.confirm');
  });
});

describe('pages', () => {
  async function open(path: string, mutant?: string): Promise<Page> {
    const ctx = await browser.newContext({ extraHTTPHeaders: mutant ? { 'x-mutant': mutant } : {} });
    contexts.push(ctx);
    const page = await ctx.newPage();
    await page.goto(app.url + path);
    return page;
  }
  async function signIn(page: Page, email: string) {
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('Bank123!');
    await page.getByRole('button', { name: 'Sign in' }).click();
  }
  it('login errors, customer flow with confirm step, auditor sees denied page', async () => {
    const p = await open('/bank/login');
    await signIn(p, 'cust@example.test');
    await pw(p).toHaveURL(/\/bank\/accounts$/);
    await pw(p.getByTestId('account-row')).toHaveCount(2);
    await pw(p.getByTestId('balance').first()).toHaveText('$8,000.00');
    await p.getByRole('link', { name: 'Transfer', exact: true }).click();
    await p.getByLabel('From account').selectOption('ACC-1001');
    await p.getByLabel('To', { exact: true }).selectOption('ACC-1002');
    await p.getByLabel('Amount').fill('25.50');
    await p.getByRole('button', { name: 'Review transfer' }).click();
    await pw(p.getByTestId('transfer-summary')).toHaveText('Send $25.50 from ACC-1001 to ACC-1002');
    await p.getByRole('button', { name: 'Confirm transfer' }).click();
    await pw(p.getByTestId('transfer-result')).toHaveText('Transfer completed');
    await p.getByLabel('To', { exact: true }).selectOption('ACC-1002');
    await p.getByLabel('Amount').fill('6000');
    await p.getByRole('button', { name: 'Review transfer' }).click();
    await pw(p.getByTestId('transfer-error')).toContainText('daily limit');
    await p.goto(app.url + '/bank/history?account=ACC-1001');
    await pw(p.getByTestId('tx-row')).toHaveCount(5);
    await pw(p.getByTestId('page-info')).toHaveText('Page 1 of 3');
    await p.getByRole('button', { name: 'Next page' }).click();
    await pw(p.getByTestId('page-info')).toHaveText('Page 2 of 3');

    const bad = await open('/bank/login');
    await bad.getByLabel('Email').fill('cust@example.test');
    await bad.getByLabel('Password').fill('wrong');
    await bad.getByRole('button', { name: 'Sign in' }).click();
    await pw(bad.getByTestId('login-error')).toHaveText('Invalid email or password');

    const aud = await open('/bank/login');
    await signIn(aud, 'audit@example.test');
    await pw(aud).toHaveURL(/\/bank\/audit$/);
    await pw(aud.getByTestId('audit-row').first()).toBeVisible();
    await aud.goto(app.url + '/bank/accounts');
    await pw(aud.getByTestId('access-denied')).toBeVisible();
  });
  it('mutant bank-history-wrong-order shows the oldest row first', async () => {
    const p = await open('/bank/login', 'bank-history-wrong-order');
    await signIn(p, 'cust@example.test');
    await pw(p).toHaveURL(/\/bank\/accounts$/);
    await p.goto(app.url + '/bank/history?account=ACC-1001');
    await pw(p.getByTestId('tx-row').first()).toContainText('2026-01-05');
  });
});
