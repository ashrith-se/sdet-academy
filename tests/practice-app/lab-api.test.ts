/* eslint-disable @typescript-eslint/no-explicit-any -- test helpers read untyped JSON bodies */
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { request } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { apiLab } from '../../src/practice-app/labs/api-lab.js';

let app: Awaited<ReturnType<typeof startPracticeApp>>;
const tokens: Record<string, string> = {};
const USER = 'user@example.test';
const ADMIN = 'admin@example.test';

type Opts = { method?: string; token?: string; body?: unknown; headers?: Record<string, string> };
async function call(path: string, o: Opts = {}) {
  const headers: Record<string, string> = { ...(o.headers ?? {}) };
  if (o.token) headers.authorization = `Bearer ${o.token}`;
  if (o.body !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(app.url + path, {
    method: o.method ?? 'GET',
    headers,
    body: o.body === undefined ? undefined : JSON.stringify(o.body),
  });
  const text = await res.text();
  let json: any;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    json = undefined;
  }
  return { res, status: res.status, json, text };
}
const V = '/api/v1';

async function login(email: string, password: string) {
  const r = await call('/api/login', { method: 'POST', body: { email, password } });
  return r.json.token as string;
}

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
});
afterAll(async () => {
  await app.close();
});
beforeEach(async () => {
  await call('/__reset', { method: 'POST', body: {} });
  tokens.user = await login(USER, 'Password123!');
  tokens.admin = await login(ADMIN, 'Admin123!');
});

describe('api lab: healthy behaviour', () => {
  it('public status needs no token and sends a request id', async () => {
    const r = await call(`${V}/public/status`);
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ status: 'ok', version: '1.0' });
    expect(r.res.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(r.res.headers.get('x-request-id')).toBeTruthy();
    const echo = await call(`${V}/public/status`, { headers: { 'x-request-id': 'my-id-1' } });
    expect(echo.res.headers.get('x-request-id')).toBe('my-id-1');
  });

  it('lists seeded tickets for the user only, with pagination headers', async () => {
    const r = await call(`${V}/tickets?pageSize=2&page=2`, { token: tokens.user });
    expect(r.status).toBe(200);
    expect(r.json.total).toBe(6);
    expect(r.json.page).toBe(2);
    expect(r.json.pageSize).toBe(2);
    expect(r.json.items.map((t: any) => t.id)).toEqual([1003, 1004]);
    expect(r.res.headers.get('x-total-count')).toBe('6');
    const link = r.res.headers.get('link') ?? '';
    expect(link).toContain('rel="next"');
    expect(link).toContain('rel="prev"');
    const all = await call(`${V}/tickets`, { token: tokens.user });
    expect(all.json.items.every((t: any) => t.ownerEmail === USER)).toBe(true);
    const admin = await call(`${V}/tickets`, { token: tokens.admin });
    expect(admin.json.total).toBe(9);
  });

  it('filters, sorts and searches', async () => {
    const open = await call(`${V}/tickets?status=open`, { token: tokens.user });
    expect(open.json.items.map((t: any) => t.id)).toEqual([1001, 1004, 1005]);
    const high = await call(`${V}/tickets?priority=high&sort=priority&order=desc`, { token: tokens.user });
    expect(high.json.total).toBe(2);
    const byPrio = await call(`${V}/tickets?sort=priority&order=desc`, { token: tokens.user });
    expect(byPrio.json.items.map((t: any) => t.priority)).toEqual(['high', 'high', 'medium', 'medium', 'low', 'low']);
    const newest = await call(`${V}/tickets?sort=createdAt&order=desc&pageSize=1`, { token: tokens.user });
    expect(newest.json.items[0].id).toBe(1006);
    const q = await call(`${V}/tickets?q=INVOICE`, { token: tokens.user });
    expect(q.json.items.map((t: any) => t.id)).toEqual([1002]);
    const bad = await call(`${V}/tickets?status=nope&page=0`, { token: tokens.user });
    expect(bad.status).toBe(400);
    expect(bad.json.code).toBe('INVALID_QUERY');
    expect(Object.keys(bad.json.fields).sort()).toEqual(['page', 'status']);
    const beyond = await call(`${V}/tickets?page=9`, { token: tokens.user });
    expect(beyond.json.items).toEqual([]);
    expect(beyond.json.total).toBe(6);
  });

  it('create, read, ETag, put, patch, delete and repeat delete', async () => {
    const c = await call(`${V}/tickets`, { method: 'POST', token: tokens.user, body: { title: 'My new ticket', tags: ['a'] } });
    expect(c.status).toBe(201);
    expect(c.json).toMatchObject({ title: 'My new ticket', status: 'open', priority: 'medium', ownerEmail: USER, tags: ['a'] });
    expect(c.json.id).toBeGreaterThanOrEqual(3001);
    expect(c.res.headers.get('location')).toBe(`${V}/tickets/${c.json.id}`);
    const url = `${V}/tickets/${c.json.id}`;

    const g = await call(url, { token: tokens.user });
    expect(g.json).toEqual(c.json);
    const etag = g.res.headers.get('etag')!;
    expect(etag).toBeTruthy();
    const cached = await call(url, { token: tokens.user, headers: { 'if-none-match': etag } });
    expect(cached.status).toBe(304);
    expect(cached.text).toBe('');

    const patched = await call(url, { method: 'PATCH', token: tokens.user, body: { status: 'closed' } });
    expect(patched.json).toMatchObject({ title: 'My new ticket', status: 'closed', priority: 'medium', tags: ['a'] });
    const afterEtag = (await call(url, { token: tokens.user })).res.headers.get('etag');
    expect(afterEtag).not.toBe(etag);
    expect((await call(url, { token: tokens.user, headers: { 'if-none-match': etag } })).status).toBe(200);

    const put = { title: 'Replaced title', status: 'in_progress', priority: 'high', tags: [] };
    const p1 = await call(url, { method: 'PUT', token: tokens.user, body: put });
    const p2 = await call(url, { method: 'PUT', token: tokens.user, body: put });
    expect(p1.status).toBe(200);
    expect(p2.json).toEqual(p1.json);
    expect(p1.json).toMatchObject({ ...put, id: c.json.id, ownerEmail: USER, createdAt: c.json.createdAt });
    const putPartial = await call(url, { method: 'PUT', token: tokens.user, body: { title: 'Only title' } });
    expect(putPartial.status).toBe(422);
    expect(Object.keys(putPartial.json.fields).sort()).toEqual(['priority', 'status', 'tags']);

    expect((await call(url, { method: 'DELETE', token: tokens.user })).status).toBe(204);
    const again = await call(url, { method: 'DELETE', token: tokens.user });
    expect(again.status).toBe(404);
    expect(again.json).toEqual({ error: 'Ticket not found', code: 'TICKET_NOT_FOUND' });
    expect((await call(url, { token: tokens.user })).status).toBe(404);
  });

  it('validates input with 400, 415, 422 and 409', async () => {
    const t = tokens.user;
    const empty = await call(`${V}/tickets`, { method: 'POST', token: t, body: { title: '' } });
    expect(empty.status).toBe(422);
    expect(empty.json).toMatchObject({ error: 'Validation failed', code: 'VALIDATION_ERROR' });
    expect(empty.json.fields.title).toBeTruthy();
    expect((await call(`${V}/tickets`, { method: 'POST', token: t, body: { title: 'ab' } })).status).toBe(422);
    expect((await call(`${V}/tickets`, { method: 'POST', token: t, body: { title: 'a'.repeat(80) } })).status).toBe(201);
    expect((await call(`${V}/tickets`, { method: 'POST', token: t, body: { title: 'a'.repeat(81) } })).status).toBe(422);
    expect((await call(`${V}/tickets`, { method: 'POST', token: t, body: { title: 'Fine title', status: 'bad', priority: 'urgent', tags: 'x' } })).json.fields).toHaveProperty('priority');
    const broken = await fetch(app.url + `${V}/tickets`, { method: 'POST', headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: '{oops' });
    expect(broken.status).toBe(400);
    expect((await broken.json()).code).toBe('INVALID_JSON');
    const form = await fetch(app.url + `${V}/tickets`, { method: 'POST', headers: { authorization: `Bearer ${t}`, 'content-type': 'application/x-www-form-urlencoded' }, body: 'title=Hello' });
    expect(form.status).toBe(415);
    const noBody = await fetch(app.url + `${V}/tickets`, { method: 'POST', headers: { authorization: `Bearer ${t}` } });
    expect(noBody.status).toBe(400);
    const dup = await call(`${V}/tickets`, { method: 'POST', token: t, body: { title: 'cannot RESET password' } });
    expect(dup.status).toBe(409);
    const dup2 = dup;
    expect(dup2.json.code).toBe('DUPLICATE_TITLE');
    // another owner may use the same title
    expect((await call(`${V}/tickets`, { method: 'POST', token: tokens.admin, body: { title: 'Cannot reset password' } })).status).toBe(201);
    expect((await call(`${V}/tickets/1001`, { method: 'PATCH', token: t, body: {} })).status).toBe(422);
    expect((await call(`${V}/tickets/1001`, { method: 'PATCH', token: t, body: { title: 'Invoice shows wrong total' } })).status).toBe(409);
    expect((await call(`${V}/tickets/abc`, { token: t })).status).toBe(404);
    expect((await call(`${V}/nothing-here`, { token: t })).json.code).toBe('NOT_FOUND');
  });

  it('Idempotency-Key replays return the same ticket', async () => {
    const h = { 'idempotency-key': 'k-1' };
    const a = await call(`${V}/tickets`, { method: 'POST', token: tokens.user, body: { title: 'Once only' }, headers: h });
    const b = await call(`${V}/tickets`, { method: 'POST', token: tokens.user, body: { title: 'Once only' }, headers: h });
    expect(a.status).toBe(201);
    expect(b.status).toBe(200);
    expect(b.res.headers.get('idempotent-replayed')).toBe('true');
    expect(b.json).toEqual(a.json);
    expect((await call(`${V}/tickets`, { token: tokens.user })).json.total).toBe(7);
    const c = await call(`${V}/tickets`, { method: 'POST', token: tokens.user, body: { title: 'Once only' } });
    expect(c.status).toBe(409);
  });

  it('auth: 401, 403, admin rights, 404 before 403', async () => {
    const none = await call(`${V}/tickets`);
    expect(none.status).toBe(401);
    expect(none.json).toEqual({ error: 'Unauthorized', code: 'UNAUTHORIZED' });
    expect((await call(`${V}/tickets`, { token: 'not-a-real-token' })).status).toBe(401);
    expect((await call(`${V}/tickets/1001`, { method: 'DELETE' })).status).toBe(401);
    expect((await call(`${V}/tickets/2001`, { token: tokens.user })).status).toBe(403);
    expect((await call(`${V}/tickets/2001`, { method: 'PATCH', token: tokens.user, body: { status: 'closed' } })).status).toBe(403);
    expect((await call(`${V}/tickets/2001`, { method: 'DELETE', token: tokens.user })).status).toBe(403);
    expect((await call(`${V}/tickets/9999`, { token: tokens.user })).status).toBe(404);
    expect((await call(`${V}/tickets/1001`, { token: tokens.admin })).status).toBe(200);
    expect((await call(`${V}/tickets/1001`, { method: 'DELETE', token: tokens.admin })).status).toBe(204);
    await call('/api/logout', { method: 'POST', token: tokens.user });
    expect((await call(`${V}/tickets`, { token: tokens.user })).status).toBe(401);
  });

  it('api key and basic auth demos', async () => {
    expect((await call(`${V}/auth-demo/api-key`)).status).toBe(401);
    expect((await call(`${V}/auth-demo/api-key`, { headers: { 'x-api-key': 'academy-demo-key' } })).json).toEqual({ ok: true, method: 'api-key' });
    expect((await call(`${V}/auth-demo/basic`)).res.headers.get('www-authenticate')).toContain('Basic');
    const good = 'Basic ' + Buffer.from('demo:demo-pass').toString('base64');
    expect((await call(`${V}/auth-demo/basic`, { headers: { authorization: good } })).json.user).toBe('demo');
    const bad = 'Basic ' + Buffer.from('demo:wrong').toString('base64');
    expect((await call(`${V}/auth-demo/basic`, { headers: { authorization: bad } })).status).toBe(401);
  });

  it('rate limit: 429 with Retry-After on the 6th call, reset endpoints work', async () => {
    for (let i = 1; i <= 5; i++) {
      const r = await call(`${V}/rate-limited`);
      expect(r.status).toBe(200);
      expect(r.json.remaining).toBe(5 - i);
    }
    const blocked = await call(`${V}/rate-limited`);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.res.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(blocked.json.code).toBe('RATE_LIMITED');
    await call(`${V}/rate-limited/reset`, { method: 'POST' });
    expect((await call(`${V}/rate-limited`)).status).toBe(200);
    for (let i = 0; i < 5; i++) await call(`${V}/rate-limited`);
    await call('/__reset', { method: 'POST', body: {} });
    expect((await call(`${V}/rate-limited`)).status).toBe(200);
  });

  it('reset-my-tickets removes only the caller\'s created tickets; /__reset restores the seed', async () => {
    await call(`${V}/tickets`, { method: 'POST', token: tokens.user, body: { title: 'Temp one' } });
    await call(`${V}/tickets`, { method: 'POST', token: tokens.user, body: { title: 'Temp two' } });
    await call(`${V}/tickets`, { method: 'POST', token: tokens.admin, body: { title: 'Admin temp' } });
    const r = await call(`${V}/test-support/reset-my-tickets`, { method: 'POST', token: tokens.user });
    expect(r.json).toEqual({ deleted: 2 });
    expect((await call(`${V}/tickets`, { token: tokens.user })).json.total).toBe(6);
    expect((await call(`${V}/tickets`, { token: tokens.admin })).json.total).toBe(10);
    expect((await call(`${V}/test-support/reset-my-tickets`, { method: 'POST' })).status).toBe(401);
    await call(`${V}/tickets/1001`, { method: 'DELETE', token: tokens.user });
    await call('/__reset', { method: 'POST', body: {} });
    const t2 = await login(USER, 'Password123!');
    expect((await call(`${V}/tickets`, { token: t2 })).json.total).toBe(6);
    const fresh = await call(`${V}/tickets`, { method: 'POST', token: t2, body: { title: 'First after reset' } });
    expect(fresh.json.id).toBe(3001);
  });

  it('the demo page and its script are served', async () => {
    const html = await (await fetch(app.url + '/lab-api-tickets.html')).text();
    expect(html).toContain('data-testid="ticket-form"');
    expect(html).not.toMatch(/https?:\/\//);
    expect((await fetch(app.url + '/lab-api-tickets.js')).status).toBe(200);
  });
});

describe('api lab: Playwright APIRequestContext works against it', () => {
  it('uses baseURL, headers, cookie from login and JSON bodies', async () => {
    const ctx = await request.newContext({ baseURL: app.url, extraHTTPHeaders: { 'x-test': 'yes' } });
    try {
      expect((await ctx.get('/api/v1/tickets')).status()).toBe(401);
      const login = await ctx.post('/api/login', { data: { email: USER, password: 'Password123!' } });
      expect(login.ok()).toBeTruthy();
      const { token } = await login.json();
      const viaCookie = await ctx.get('/api/v1/tickets', { params: { status: 'open', pageSize: 2 } });
      expect(viaCookie.status()).toBe(200);
      const body = await viaCookie.json();
      expect(body.total).toBe(3);
      expect(body.items).toHaveLength(2);
      expect(viaCookie.headers()['x-total-count']).toBe('3');
      const created = await ctx.post('/api/v1/tickets', { data: { title: 'From Playwright' }, headers: { authorization: `Bearer ${token}` } });
      expect(created.status()).toBe(201);
      const t = await created.json();
      expect(created.headers().location).toBe(`/api/v1/tickets/${t.id}`);
      expect((await ctx.delete(`/api/v1/tickets/${t.id}`)).status()).toBe(204);
      const noCookie = await request.newContext({ baseURL: app.url, extraHTTPHeaders: { 'x-mutant': 'api-unauth-allowed' } });
      expect((await noCookie.get('/api/v1/tickets')).status()).toBe(200);
      await noCookie.dispose();
    } finally {
      await ctx.dispose();
    }
  });
});

// Each check is what a good learner test asserts. It must pass with the mutant off and throw with it on.
const U = () => tokens.user!;
const A = () => tokens.admin!;
const checks: Record<string, (h: Record<string, string>) => Promise<void>> = {
  'api-list-ignores-page': async (h) => {
    const r = await call(`${V}/tickets?pageSize=2&page=2`, { token: U(), headers: h });
    expect(r.json.items.map((t: any) => t.id)).toEqual([1003, 1004]);
  },
  'api-create-returns-200': async (h) => {
    expect((await call(`${V}/tickets`, { method: 'POST', token: U(), body: { title: 'Check 201' }, headers: h })).status).toBe(201);
  },
  'api-create-missing-location': async (h) => {
    const r = await call(`${V}/tickets`, { method: 'POST', token: U(), body: { title: 'Check location' }, headers: h });
    expect(r.res.headers.get('location')).toBe(`${V}/tickets/${r.json.id}`);
  },
  'api-validation-missing': async (h) => {
    expect((await call(`${V}/tickets`, { method: 'POST', token: U(), body: { title: '' }, headers: h })).status).toBe(422);
  },
  'api-foreign-ticket-readable': async (h) => {
    expect((await call(`${V}/tickets/2001`, { token: U(), headers: h })).status).toBe(403);
  },
  'api-delete-not-deleted': async (h) => {
    expect((await call(`${V}/tickets/1005`, { method: 'DELETE', token: U(), headers: h })).status).toBe(204);
    expect((await call(`${V}/tickets/1005`, { token: U() })).status).toBe(404);
  },
  'api-delete-foreign-allowed': async (h) => {
    expect((await call(`${V}/tickets/2003`, { method: 'DELETE', token: U(), headers: h })).status).toBe(403);
  },
  'api-patch-overwrites': async (h) => {
    const r = await call(`${V}/tickets/1001`, { method: 'PATCH', token: U(), body: { status: 'closed' }, headers: h });
    expect(r.json).toMatchObject({ status: 'closed', priority: 'high', tags: ['account', 'login'] });
  },
  'api-unauth-allowed': async (h) => {
    expect((await call(`${V}/tickets`, { headers: h })).status).toBe(401);
  },
  'api-wrong-total': async (h) => {
    const r = await call(`${V}/tickets?pageSize=2`, { token: U(), headers: h });
    expect(r.json.total).toBe(6);
  },
  'api-status-filter-ignored': async (h) => {
    const r = await call(`${V}/tickets?status=closed`, { token: U(), headers: h });
    expect(r.json.items.map((t: any) => t.status)).toEqual(['closed']);
  },
  'api-error-shape-changed': async (h) => {
    const r = await call(`${V}/tickets/9999`, { token: U(), headers: h });
    expect(r.json).toEqual({ error: 'Ticket not found', code: 'TICKET_NOT_FOUND' });
  },
  'api-slow': async (h) => {
    const t0 = Date.now();
    await call(`${V}/tickets`, { token: A(), headers: h });
    expect(Date.now() - t0).toBeLessThan(1000);
  },
  'api-rate-limit-missing': async (h) => {
    let last = 0;
    for (let i = 0; i < 6; i++) last = (await call(`${V}/rate-limited`, { headers: h })).status;
    expect(last).toBe(429);
  },
};

describe('api lab: every mutant is caught by a clear assertion', () => {
  it('has a check for each registered mutant', () => {
    expect(Object.keys(checks).sort()).toEqual(Object.keys(apiLab.mutants).sort());
    for (const id of Object.keys(apiLab.mutants)) expect(id.startsWith('api-')).toBe(true);
  });
  for (const id of Object.keys(checks)) {
    it(`${id}: passes when off, fails when on`, async () => {
      await checks[id]!({});
      await call('/__reset', { method: 'POST', body: {} });
      tokens.user = await login(USER, 'Password123!');
      tokens.admin = await login(ADMIN, 'Admin123!');
      await expect(checks[id]!({ 'x-mutant': id })).rejects.toThrow();
    });
  }
});
