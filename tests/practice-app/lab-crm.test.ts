import { describe, it, expect as vexpect, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, expect as pw, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { crmLab } from '../../src/practice-app/labs/crm-lab.js';

let app: Awaited<ReturnType<typeof startPracticeApp>>;
let browser: Browser;
const contexts: BrowserContext[] = [];
const PW = 'Crm12345!';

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

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
async function login(who: 'sales' | 'manager' | 'viewer'): Promise<string> {
  const r = await fetch(app.url + '/api/crm/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: `${who}@example.test`, password: PW }),
  });
  vexpect(r.status).toBe(200);
  return ((await r.json()) as { token: string }).token;
}
async function call(method: string, path: string, token: string | null, body?: unknown, mutant?: string) {
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (mutant) headers['x-mutant'] = mutant;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const r = await fetch(app.url + '/api/crm' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, headers: r.headers, body: (text ? JSON.parse(text) : null) as J };
}
const NEW = { name: 'Test Person', email: 'test.person@example.test', phone: '+1 555 0100', status: 'lead', country: 'US' };

async function open(path: string, who: 'sales' | 'manager' | 'viewer', mutant?: string): Promise<Page> {
  const ctx = await browser.newContext({ extraHTTPHeaders: mutant ? { 'x-mutant': mutant } : {} });
  contexts.push(ctx);
  const page = await ctx.newPage();
  await page.goto(app.url + '/crm/login.html');
  await page.getByLabel('Email').fill(`${who}@example.test`);
  await page.getByLabel('Password').fill(PW);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/crm/customers.html');
  if (path !== '/crm/customers.html') await page.goto(app.url + path);
  return page;
}

describe('registry and login', () => {
  it('has 10 crm- mutants listed by /api/mutants', async () => {
    const ids = Object.keys(crmLab.mutants);
    vexpect(ids).toHaveLength(10);
    const all = (await (await fetch(app.url + '/api/mutants')).json()) as Record<string, string>;
    for (const id of ids) {
      vexpect(id.startsWith('crm-')).toBe(true);
      vexpect(all[id]).toBeTruthy();
    }
  });
  it('login works, bad password gives 401, no token gives 401', async () => {
    const t = await login('viewer');
    vexpect((await call('GET', '/me', t)).body).toEqual({ email: 'viewer@example.test', role: 'viewer' });
    const bad = await fetch(app.url + '/api/crm/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'sales@example.test', password: 'x' }) });
    vexpect(bad.status).toBe(401);
    const none = await call('GET', '/customers', null);
    vexpect(none.status).toBe(401);
    vexpect(none.headers.get('www-authenticate')).toBe('Bearer');
    vexpect((await call('GET', '/customers', 'bogus')).status).toBe(401);
  });
  it('pages are served without external resources', async () => {
    for (const p of ['/crm/login.html', '/crm/customers.html', '/crm/customer.html']) {
      const html = await (await fetch(app.url + p)).text();
      vexpect(/(src|href)="https?:\/\//.test(html), p).toBe(false);
    }
    vexpect(await (await fetch(app.url + '/lab.html')).text()).toContain('/crm/login.html');
  });
});

describe('customers API (healthy)', () => {
  it('lists 35 seeded customers, page size 10, with paging', async () => {
    const t = await login('sales');
    const p1 = (await call('GET', '/customers', t)).body;
    vexpect(p1.total).toBe(35);
    vexpect(p1.items).toHaveLength(10);
    vexpect(p1.items.map((c: J) => c.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    vexpect((await call('GET', '/customers?page=4', t)).body.items).toHaveLength(5);
    vexpect((await call('GET', '/customers?page=9', t)).body.items).toEqual([]);
    vexpect((await call('GET', '/customers?pageSize=51', t)).status).toBe(400);
    vexpect((await call('GET', '/customers?sort=bogus', t)).body.code).toBe('INVALID_QUERY');
  });
  it('search is case-insensitive; filters and sort work', async () => {
    const t = await login('sales');
    const lower = (await call('GET', '/customers?q=ava', t)).body;
    const upper = (await call('GET', '/customers?q=AVA', t)).body;
    vexpect(lower.total).toBe(4);
    vexpect(upper.total).toBe(4);
    vexpect((await call('GET', '/customers?status=lead', t)).body.total).toBe(12);
    vexpect((await call('GET', '/customers?country=GB', t)).body.total).toBe(7);
    vexpect((await call('GET', '/customers?country=GB&status=lead', t)).body.items.every((c: J) => c.country === 'GB' && c.status === 'lead')).toBe(true);
    const names = (await call('GET', '/customers?sort=name&order=desc&pageSize=50', t)).body.items.map((c: J) => c.name);
    vexpect(names).toEqual([...names].sort((a: string, b: string) => b.localeCompare(a, 'en')));
  });
  it('create, read, update, delete with confirm', async () => {
    const m = await login('manager');
    const c = await call('POST', '/customers', m, NEW);
    vexpect(c.status).toBe(201);
    vexpect(c.body).toMatchObject({ id: 36, testData: true, name: 'Test Person' });
    vexpect(c.headers.get('location')).toBe('/api/crm/customers/36');
    vexpect((await call('GET', '/customers/36', m)).status).toBe(200);
    const u = await call('PUT', '/customers/36', m, { ...NEW, name: 'Renamed', status: 'active' });
    vexpect(u.body).toMatchObject({ name: 'Renamed', status: 'active' });
    vexpect((await call('DELETE', '/customers/36', m)).body.code).toBe('CONFIRM_REQUIRED');
    vexpect((await call('DELETE', '/customers/36?confirm=true', m)).status).toBe(204);
    vexpect((await call('GET', '/customers/36', m)).status).toBe(404);
    vexpect((await call('DELETE', '/customers/36?confirm=true', m)).status).toBe(404);
  });
  it('validation gives 422, duplicate email 409, viewer 403, sales cannot delete', async () => {
    const s = await login('sales');
    const bad = await call('POST', '/customers', s, { name: ' ', email: 'nope', phone: 'abc', status: 'x', country: '' });
    vexpect(bad.status).toBe(422);
    vexpect(Object.keys(bad.body.fields).sort()).toEqual(['country', 'email', 'name', 'phone', 'status']);
    vexpect((await call('POST', '/customers', s, NEW)).status).toBe(201);
    vexpect((await call('POST', '/customers', s, { ...NEW, email: 'TEST.PERSON@example.test' })).status).toBe(409);
    vexpect((await call('PUT', '/customers/1', s, { ...NEW })).status).toBe(409);
    const v = await login('viewer');
    vexpect((await call('POST', '/customers', v, { ...NEW, email: 'v@example.test' })).status).toBe(403);
    vexpect((await call('PUT', '/customers/1', v, NEW)).status).toBe(403);
    vexpect((await call('GET', '/customers/1', v)).status).toBe(200);
    vexpect((await call('DELETE', '/customers/2?confirm=true', s)).status).toBe(403);
    vexpect((await call('PUT', '/customers/999', s, NEW)).status).toBe(404);
  });
  it('cleanup removes only created customers; reset restores the seed', async () => {
    const s = await login('sales');
    await call('POST', '/customers', s, NEW);
    await call('POST', '/customers', s, { ...NEW, email: 'two@example.test' });
    vexpect((await call('GET', '/customers', s)).body.total).toBe(37);
    vexpect((await call('POST', '/cleanup', s)).body).toEqual({ deleted: 2 });
    vexpect((await call('GET', '/customers', s)).body.total).toBe(35);
    vexpect((await call('POST', '/cleanup', await login('viewer'))).status).toBe(403);
    await call('POST', '/customers', s, NEW);
    await fetch(app.url + '/__reset', { method: 'POST' });
    vexpect((await call('GET', '/customers', s)).status).toBe(401);
    vexpect((await call('GET', '/customers', await login('sales'))).body.total).toBe(35);
  });
});

describe('customers API (mutants)', () => {
  it('crm-search-case-sensitive', async () => {
    const t = await login('sales');
    vexpect((await call('GET', '/customers?q=AVA', t, undefined, 'crm-search-case-sensitive')).body.total).toBe(0);
  });
  it('crm-pagination-off-by-one', async () => {
    const t = await login('sales');
    const items = (await call('GET', '/customers', t, undefined, 'crm-pagination-off-by-one')).body.items;
    vexpect(items[0].id).toBe(2);
  });
  it('crm-count-wrong', async () => {
    const t = await login('sales');
    vexpect((await call('GET', '/customers', t, undefined, 'crm-count-wrong')).body.total).toBe(36);
  });
  it('crm-filter-ignores-country', async () => {
    const t = await login('sales');
    vexpect((await call('GET', '/customers?country=GB', t, undefined, 'crm-filter-ignores-country')).body.total).toBe(35);
  });
  it('crm-duplicate-email-allowed', async () => {
    const t = await login('sales');
    await call('POST', '/customers', t, NEW);
    vexpect((await call('POST', '/customers', t, NEW, 'crm-duplicate-email-allowed')).status).toBe(201);
  });
  it('crm-viewer-can-edit', async () => {
    const v = await login('viewer');
    vexpect((await call('POST', '/customers', v, NEW, 'crm-viewer-can-edit')).status).toBe(201);
    vexpect((await call('PUT', '/customers/1', v, { ...NEW, email: 'x.y@example.test' }, 'crm-viewer-can-edit')).status).toBe(200);
  });
  it('crm-delete-no-confirm-role and crm-delete-confirm-ignored', async () => {
    const s = await login('sales');
    vexpect((await call('DELETE', '/customers/3?confirm=true', s, undefined, 'crm-delete-no-confirm-role')).status).toBe(204);
    const m = await login('manager');
    vexpect((await call('DELETE', '/customers/4', m, undefined, 'crm-delete-confirm-ignored')).status).toBe(204);
  });
  it('crm-cleanup-leaves-data', async () => {
    const s = await login('sales');
    await call('POST', '/customers', s, NEW);
    vexpect((await call('POST', '/cleanup', s, undefined, 'crm-cleanup-leaves-data')).body).toEqual({ deleted: 0 });
    vexpect((await call('GET', '/customers', s)).body.total).toBe(36);
  });
  it('crm-phone-no-validation', async () => {
    const s = await login('sales');
    vexpect((await call('POST', '/customers', s, { ...NEW, phone: 'abc' }, 'crm-phone-no-validation')).status).toBe(201);
  });
});

describe('customers UI', () => {
  it('manager sees list, search, filter, paging, delete with confirm and cleanup', async () => {
    const p = await open('/crm/customers.html', 'manager');
    await pw(p.getByTestId('test-data-banner')).toContainText('Test data only');
    await pw(p.getByTestId('who')).toHaveText('Signed in as manager@example.test (manager)');
    await pw(p.getByTestId('result-count')).toHaveText('35 customers found');
    await pw(p.getByTestId('page-info')).toHaveText('Page 1 of 4');
    await pw(p.getByTestId('customer-list').getByRole('row')).toHaveCount(10);
    await p.getByRole('button', { name: 'Next' }).click();
    await pw(p.getByTestId('page-info')).toHaveText('Page 2 of 4');
    await pw(p.getByTestId('customer-row-11')).toBeVisible();
    await p.getByLabel('Search customers').fill('AVA');
    await p.getByRole('button', { name: 'Apply filters' }).click();
    await pw(p.getByTestId('result-count')).toHaveText('4 customers found');
    await p.getByLabel('Search customers').fill('');
    await p.getByLabel('Country').selectOption('GB');
    await p.getByRole('button', { name: 'Apply filters' }).click();
    await pw(p.getByTestId('result-count')).toHaveText('7 customers found');
    await p.getByRole('button', { name: 'Clear filters' }).click();
    await pw(p.getByTestId('result-count')).toHaveText('35 customers found');
    // delete: cancel keeps, confirm removes
    await p.getByRole('button', { name: 'Delete Ava Alder' }).click();
    await pw(p.getByRole('dialog', { name: 'Confirm delete' })).toContainText('Delete customer Ava Alder?');
    await p.getByRole('button', { name: 'Cancel' }).click();
    await pw(p.getByTestId('result-count')).toHaveText('35 customers found');
    await p.getByRole('button', { name: 'Delete Ava Alder' }).click();
    await p.getByRole('button', { name: 'Confirm delete' }).click();
    await pw(p.getByTestId('list-message')).toHaveText('Customer Ava Alder was deleted.');
    await pw(p.getByTestId('result-count')).toHaveText('34 customers found');
    await p.getByRole('button', { name: 'Remove test data' }).click();
    await pw(p.getByTestId('cleanup-message')).toHaveText('0 test customers removed.');
  });
  it('sales creates a customer with field errors then success; test badge and cleanup', async () => {
    const p = await open('/crm/customer.html', 'sales');
    await p.getByRole('button', { name: 'Save customer' }).click();
    await pw(p.getByTestId('error-name')).toHaveText('Name is required');
    await pw(p.getByTestId('error-email')).toHaveText('Enter a valid email address');
    await pw(p.getByTestId('error-country')).toHaveText('Choose a country');
    await p.getByLabel('Name').fill('Zed Test');
    await p.getByLabel('Email').fill('zed.test@example.test');
    await p.getByLabel('Phone').fill('+44 20 7946 0000');
    await p.getByLabel('Country').selectOption('GB');
    await p.getByRole('button', { name: 'Save customer' }).click();
    await pw(p.getByTestId('form-message')).toHaveText('Customer 36 was created.');
    await p.goto(app.url + '/crm/customers.html');
    await p.getByLabel('Search customers').fill('zed');
    await p.getByRole('button', { name: 'Apply filters' }).click();
    await pw(p.getByTestId('test-badge-36')).toHaveText('Test data');
    await pw(p.getByRole('button', { name: /^Delete/ })).toHaveCount(0);
    await p.getByRole('button', { name: 'Remove test data' }).click();
    await pw(p.getByTestId('cleanup-message')).toHaveText('1 test customers removed.');
  });
  it('viewer cannot edit: form is read-only', async () => {
    const p = await open('/crm/customer.html?id=1', 'viewer');
    await pw(p.getByLabel('Name')).toHaveValue('Ava Alder');
    await pw(p.getByLabel('Name')).toBeDisabled();
    await pw(p.getByRole('button', { name: 'Save customer' })).toBeHidden();
    await pw(p.getByTestId('readonly-note')).toBeVisible();
  });
  it('wrong password shows an error; signed-out visit goes to login', async () => {
    const ctx = await browser.newContext();
    contexts.push(ctx);
    const p = await ctx.newPage();
    await p.goto(app.url + '/crm/customers.html');
    await p.waitForURL('**/crm/login.html');
    await p.getByLabel('Email').fill('sales@example.test');
    await p.getByLabel('Password').fill('wrong');
    await p.getByRole('button', { name: 'Sign in' }).click();
    await pw(p.getByTestId('login-error')).toHaveText('Invalid email or password');
  });
  it('UI mutant crm-pagination-off-by-one changes first row; crm-count-wrong changes the count text', async () => {
    const p = await open('/crm/customers.html', 'manager', 'crm-pagination-off-by-one,crm-count-wrong');
    await pw(p.getByTestId('result-count')).toHaveText('36 customers found');
    await pw(p.getByTestId('customer-row-1')).toHaveCount(0);
  });
});
