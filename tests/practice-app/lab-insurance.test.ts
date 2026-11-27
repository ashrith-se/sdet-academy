import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, expect as pw, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { insuranceLab, ageOn } from '../../src/practice-app/labs/insurance-lab.js';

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
async function call(method: string, path: string, token?: string, body?: unknown, mutant?: string): Promise<{ status: number; json: Json }> {
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (mutant) headers['x-mutant'] = mutant;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const r = await fetch(app.url + '/api/insurance' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : null };
}
async function login(email: string, password: string): Promise<string> {
  const r = await call('POST', '/login', undefined, { email, password });
  expect(r.status).toBe(200);
  return r.json.token as string;
}
const pat = () => login('pat@example.test', 'Policy123!');
const lee = () => login('lee@example.test', 'Policy123!');
const adjuster = () => login('adjuster@example.test', 'Adjust123!');
const apply = (t: string, dob: string, mutant?: string, product = 'home') =>
  call('POST', '/policies', t, { fullName: 'Test Person', dateOfBirth: dob, email: 'test@example.test', product }, mutant);
const upload = (t: string, fileName: string, sizeBytes: number, mutant?: string) => call('POST', '/documents', t, { fileName, sizeBytes }, mutant);
const claim = (t: string, over: Record<string, unknown> = {}, mutant?: string) =>
  call('POST', '/claims', t, { policyId: 'POL-1001', type: 'damage', amountCents: 10000, description: 'Water damage in the kitchen', ...over }, mutant);
const setStatus = (t: string, id: string, status: string, mutant?: string) => call('PATCH', `/claims/${id}/status`, t, { status, note: 'ok' }, mutant);

describe('registry, login, helpers', () => {
  it('has 9 ins- mutants listed by /api/mutants', async () => {
    const ids = Object.keys(insuranceLab.mutants);
    expect(ids).toHaveLength(9);
    const all = (await (await fetch(app.url + '/api/mutants')).json()) as Record<string, string>;
    for (const id of ids) {
      expect(id.startsWith('ins-')).toBe(true);
      expect(all[id]).toBeTruthy();
    }
  });
  it('ageOn counts whole years', () => {
    expect(ageOn('2008-03-02', '2026-03-02')).toBe(18);
    expect(ageOn('2008-03-03', '2026-03-02')).toBe(17);
  });
  it('login, 401 and unknown path', async () => {
    expect((await call('POST', '/login', undefined, { email: 'pat@example.test', password: 'x' })).status).toBe(401);
    expect((await call('GET', '/claims')).status).toBe(401);
    const t = await pat();
    expect((await call('GET', '/me', t)).json.role).toBe('customer');
    expect((await call('GET', '/nope', t)).json.code).toBe('NOT_FOUND');
    await call('POST', '/logout', t, {});
    expect((await call('GET', '/me', t)).status).toBe(401);
  });
});

describe('onboarding and policy', () => {
  it('creates a policy with premium, cover and dates; validates fields', async () => {
    const t = await pat();
    const r = await apply(t, '1996-01-01');
    expect(r.status).toBe(201);
    expect(r.json).toMatchObject({ id: 'POL-3001', status: 'active', product: 'home', premiumCents: 12000, coverCents: 5000000, startDate: '2026-03-02', endDate: '2027-03-02' });
    expect((await apply(t, '1966-01-01', undefined, 'auto')).json.premiumCents).toBe(10000);
    const bad = await call('POST', '/policies', t, { fullName: 'X', email: 'nope', dateOfBirth: 'soon', product: 'boat' });
    expect(bad.status).toBe(422);
    expect(Object.keys(bad.json.fields).sort()).toEqual(['dateOfBirth', 'email', 'fullName', 'product']);
    expect((await call('POST', '/policies', await adjuster(), {})).status).toBe(403);
  });
  it('age rule 18 to 70 inclusive', async () => {
    const t = await pat();
    expect((await apply(t, '2008-03-03')).status).toBe(422); // 17
    expect((await apply(t, '2008-03-02')).status).toBe(201); // exactly 18
    expect((await apply(t, '1955-03-03')).status).toBe(201); // exactly 70
    const old = await apply(t, '1955-03-02'); // 71
    expect(old.status).toBe(422);
    expect(old.json.fields.dateOfBirth).toBe('You must be 18 to 70 years old');
    expect((await apply(t, '2030-01-01')).status).toBe(422);
    expect((await apply(t, '1990-02-30')).status).toBe(422);
  });
  it('mutant ins-age-rule-off-by-one', async () => {
    const t = await pat();
    expect((await apply(t, '2008-03-02', 'ins-age-rule-off-by-one')).status).toBe(422);
    expect((await apply(t, '1955-03-03', 'ins-age-rule-off-by-one')).status).toBe(422);
    expect((await apply(t, '1990-01-01', 'ins-age-rule-off-by-one')).status).toBe(201);
  });
  it('mutant ins-policy-premium-wrong', async () => {
    const t = await pat();
    expect((await apply(t, '1996-01-01', 'ins-policy-premium-wrong')).json.premiumCents).toBe(15000);
    expect((await apply(t, '1966-01-01', 'ins-policy-premium-wrong')).json.premiumCents).toBe(12000);
  });
  it('reads: own policies only, 403 for another customer, 404, adjuster sees all', async () => {
    const t = await pat();
    expect((await call('GET', '/policies', t)).json.items.map((p: Json) => p.id)).toEqual(['POL-1001']);
    expect((await call('GET', '/policies/POL-1001', t)).json).toMatchObject({ product: 'home', status: 'active', startDate: '2026-01-01', endDate: '2027-01-01', premiumCents: 12000 });
    expect((await call('GET', '/policies/POL-2001', t)).status).toBe(403);
    expect((await call('GET', '/policies/POL-0', t)).status).toBe(404);
    expect((await call('GET', '/policies', await adjuster())).json.items).toHaveLength(2);
  });
});

describe('dummy documents', () => {
  it('accepts pdf and png up to 100 KB and keeps only name and size', async () => {
    const t = await pat();
    const ok = await upload(t, 'Report.PDF', 102400);
    expect(ok.status).toBe(201);
    expect(Object.keys(ok.json).sort()).toEqual(['fileName', 'id', 'sizeBytes', 'uploadedAt']);
    expect((await upload(t, 'photo.png', 1)).status).toBe(201);
    const list = await call('GET', '/documents', t);
    expect(list.json.items.map((d: Json) => d.fileName)).toEqual(['window-photo.png', 'Report.PDF', 'photo.png']);
    const big = await upload(t, 'big.pdf', 102401);
    expect(big.status).toBe(422);
    expect(big.json.code).toBe('FILE_TOO_LARGE');
    const exe = await upload(t, 'setup.exe', 100);
    expect(exe.status).toBe(422);
    expect(exe.json.code).toBe('UNSUPPORTED_FILE_TYPE');
    expect((await upload(t, 'noext', 100)).status).toBe(422);
    expect((await upload(t, '../evil.pdf', 100)).status).toBe(422);
    expect((await upload(t, 'zero.pdf', 0)).status).toBe(422);
    expect((await call('GET', '/documents', await lee())).json.items).toEqual([]);
    expect((await upload(await adjuster(), 'a.pdf', 5)).status).toBe(403);
  });
  it('mutant ins-upload-accepts-exe', async () => {
    expect((await upload(await pat(), 'setup.exe', 100, 'ins-upload-accepts-exe')).status).toBe(201);
  });
  it('mutant ins-upload-accepts-large-file', async () => {
    expect((await upload(await pat(), 'big.pdf', 500000, 'ins-upload-accepts-large-file')).status).toBe(201);
  });
});

describe('claims', () => {
  it('submit, validate, cover limit, ownership', async () => {
    const t = await pat();
    const ok = await claim(t, { documentId: 'DOC-1001' });
    expect(ok.status).toBe(201);
    expect(ok.json).toMatchObject({ id: 'CLM-3001', status: 'submitted', policyId: 'POL-1001', documentId: 'DOC-1001', amountCents: 10000 });
    expect((await claim(t, { amountCents: 5000000 })).status).toBe(201);
    const over = await claim(t, { amountCents: 5000001 });
    expect(over.status).toBe(422);
    expect(over.json.code).toBe('CLAIM_OVER_COVER');
    expect((await claim(t, { type: 'fire', amountCents: 0, description: 'short' })).status).toBe(422);
    expect((await claim(t, { policyId: 'POL-2001' })).status).toBe(403);
    expect((await claim(t, { policyId: 'POL-0000' })).status).toBe(404);
    expect((await claim(t, { documentId: 'DOC-9999' })).status).toBe(422);
    expect((await claim(await adjuster())).status).toBe(403);
  });
  it('mutant ins-claim-over-cover-accepted', async () => {
    expect((await claim(await pat(), { amountCents: 9000000 }, 'ins-claim-over-cover-accepted')).status).toBe(201);
  });
  it('customers see only their own claims; adjuster sees all and can filter', async () => {
    const t = await pat();
    expect((await call('GET', '/claims', t)).json.items.map((c: Json) => c.id)).toEqual(['CLM-1001']);
    expect((await call('GET', '/claims/CLM-2001', t)).status).toBe(403);
    expect((await call('GET', '/claims/CLM-2001/history', t)).status).toBe(403);
    expect((await call('GET', '/claims/CLM-0', t)).status).toBe(404);
    const a = await adjuster();
    expect((await call('GET', '/claims', a)).json.total).toBe(2);
    expect((await call('GET', '/claims?status=in-review', a)).json.items.map((c: Json) => c.id)).toEqual(['CLM-2001']);
    expect((await call('GET', '/claims?status=weird', a)).status).toBe(400);
  });
  it('mutant ins-claim-visible-to-other-customer', async () => {
    const t = await pat();
    expect((await call('GET', '/claims', t, undefined, 'ins-claim-visible-to-other-customer')).json.items).toHaveLength(2);
    expect((await call('GET', '/claims/CLM-2001', t, undefined, 'ins-claim-visible-to-other-customer')).status).toBe(200);
  });
});

describe('status workflow and audit', () => {
  it('submitted -> in-review -> approved, with checks and a full history', async () => {
    const a = await adjuster();
    const skip = await setStatus(a, 'CLM-1001', 'approved');
    expect(skip.status).toBe(409);
    expect(skip.json).toMatchObject({ code: 'INVALID_TRANSITION', allowed: ['in-review'] });
    expect((await setStatus(a, 'CLM-1001', 'in-review')).json.status).toBe('in-review');
    expect((await setStatus(a, 'CLM-1001', 'in-review')).status).toBe(409);
    expect((await setStatus(a, 'CLM-1001', 'approved')).status).toBe(200);
    expect((await setStatus(a, 'CLM-1001', 'rejected')).status).toBe(409);
    expect((await setStatus(a, 'CLM-1001', 'bogus')).status).toBe(422);
    expect((await setStatus(a, 'CLM-0', 'in-review')).status).toBe(404);
    expect((await setStatus(await pat(), 'CLM-1001', 'in-review')).status).toBe(403);
    const h = await call('GET', '/claims/CLM-1001/history', await pat());
    expect(h.json.items.map((e: Json) => [e.at, e.actor, e.action, e.from, e.to])).toEqual([
      ['2026-03-01T08:00:00.000Z', 'pat@example.test', 'claim.submitted', null, 'submitted'],
      ['2026-03-02T09:00:00.000Z', 'adjuster@example.test', 'claim.status_changed', 'submitted', 'in-review'],
      ['2026-03-02T09:00:01.000Z', 'adjuster@example.test', 'claim.status_changed', 'in-review', 'approved'],
    ]);
  });
  it('audit lists every change, adjuster only', async () => {
    const t = await pat();
    await apply(t, '1990-01-01');
    await upload(t, 'a.pdf', 10);
    await claim(t);
    const a = await adjuster();
    const r = await call('GET', '/audit?pageSize=50', a);
    expect(r.json.items.slice(5).map((e: Json) => [e.action, e.actor])).toEqual([
      ['policy.created', 'pat@example.test'],
      ['document.uploaded', 'pat@example.test'],
      ['claim.submitted', 'pat@example.test'],
    ]);
    expect((await call('GET', '/audit', t)).status).toBe(403);
    expect((await call('GET', '/audit?page=0', a)).status).toBe(400);
  });
  it('mutant ins-status-skips-review', async () => {
    const r = await setStatus(await adjuster(), 'CLM-1001', 'approved', 'ins-status-skips-review');
    expect(r.status).toBe(200);
    expect(r.json.status).toBe('approved');
  });
  it('mutant ins-audit-missing-actor', async () => {
    const a = await adjuster();
    await setStatus(a, 'CLM-1001', 'in-review', 'ins-audit-missing-actor');
    const h = await call('GET', '/claims/CLM-1001/history', a);
    expect(h.json.items.at(-1).actor).toBeNull();
  });
  it('mutant ins-customer-can-approve', async () => {
    const r = await setStatus(await pat(), 'CLM-1001', 'in-review', 'ins-customer-can-approve');
    expect(r.status).toBe(200);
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
  async function signIn(page: Page, email: string, password: string, url: RegExp) {
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await pw(page).toHaveURL(url);
  }
  it('customer: policy page, onboarding messages, dummy upload, claim; adjuster changes status', async () => {
    const p = await open('/insurance/login');
    await signIn(p, 'pat@example.test', 'Policy123!', /\/insurance\/policy$/);
    await pw(p.getByTestId('policy-number')).toHaveText('POL-1001');
    await pw(p.getByTestId('policy-status')).toHaveText('active');
    await pw(p.getByTestId('policy-premium')).toHaveText('$120.00');

    await p.goto(app.url + '/insurance/apply');
    await p.getByLabel('Full name').fill('Pat Policyholder');
    await p.getByLabel('Date of birth').fill('1955-03-02');
    await p.getByLabel('Email').fill('pat@example.test');
    await p.getByLabel('Product').selectOption('travel');
    await p.getByRole('button', { name: 'Start policy' }).click();
    await pw(p.getByText('You must be 18 to 70 years old')).toBeVisible();
    await p.getByLabel('Date of birth').fill('1955-03-03');
    await p.getByRole('button', { name: 'Start policy' }).click();
    await pw(p.getByTestId('new-policy-number')).toHaveText('POL-3001');

    await p.goto(app.url + '/insurance/documents');
    await p.getByLabel('Choose a file').setInputFiles({ name: 'setup.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') });
    await p.getByRole('button', { name: 'Upload document' }).click();
    await pw(p.getByTestId('upload-error')).toHaveText('Only .pdf and .png files are accepted');
    await p.getByLabel('Choose a file').setInputFiles({ name: 'big.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(102401) });
    await p.getByRole('button', { name: 'Upload document' }).click();
    await pw(p.getByTestId('upload-error')).toContainText('100 KB');
    await p.getByLabel('Choose a file').setInputFiles({ name: 'receipt.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(2048) });
    await p.getByRole('button', { name: 'Upload document' }).click();
    await pw(p.getByTestId('upload-status')).toHaveText('Uploaded receipt.pdf (2048 bytes)');
    await pw(p.getByTestId('doc-row')).toHaveCount(2);

    await p.goto(app.url + '/insurance/claims/new');
    await p.getByLabel('Policy').selectOption('POL-1001');
    await p.getByLabel('Amount').fill('250.00');
    await p.getByLabel('Description').fill('Pipe burst in the bathroom');
    await p.getByRole('button', { name: 'Submit claim' }).click();
    await pw(p.getByTestId('new-claim-id')).toHaveText('CLM-3001');
    await p.getByRole('link', { name: 'Track this claim' }).click();
    await pw(p.getByTestId('claim-status')).toHaveText('submitted');
    await pw(p.getByRole('button', { name: 'Update status' })).toHaveCount(0);

    const adj = await open('/insurance/login');
    await signIn(adj, 'adjuster@example.test', 'Adjust123!', /\/insurance\/claims$/);
    await adj.getByRole('link', { name: 'CLM-3001' }).click();
    await adj.getByLabel('New status').selectOption('approved');
    await adj.getByRole('button', { name: 'Update status' }).click();
    await pw(adj.getByTestId('status-error')).toContainText('cannot go from submitted to approved');
    await adj.getByLabel('New status').selectOption('in-review');
    await adj.getByRole('button', { name: 'Update status' }).click();
    await pw(adj.getByTestId('claim-status')).toHaveText('in-review');
    await pw(adj.getByTestId('history-row')).toHaveCount(2);
    await adj.goto(app.url + '/insurance/audit');
    await pw(adj.getByTestId('audit-row').first()).toBeVisible();
  });
  it('mutant ins-status-skips-review lets the page approve straight away', async () => {
    const adj = await open('/insurance/login', 'ins-status-skips-review');
    await signIn(adj, 'adjuster@example.test', 'Adjust123!', /\/insurance\/claims$/);
    await adj.getByRole('link', { name: 'CLM-1001' }).click();
    await adj.getByLabel('New status').selectOption('approved');
    await adj.getByRole('button', { name: 'Update status' }).click();
    await pw(adj.getByTestId('claim-status')).toHaveText('approved');
  });
});
