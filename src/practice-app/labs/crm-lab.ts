import type { Express, Request, Response } from 'express';
import type { LabModule } from './index.js';

/**
 * CRM lab (Project 7): customer list with search, filters, sort and paging; create, edit, delete with roles.
 * Pages are served by the server under /crm/*; the REST API is under /api/crm.
 * All data is synthetic and in memory. Contract: docs/LAB_CONTRACT_CRM.md
 */

type Role = 'sales' | 'manager' | 'viewer';
const USERS: Record<string, { password: string; role: Role }> = {
  'sales@example.test': { password: 'Crm12345!', role: 'sales' },
  'manager@example.test': { password: 'Crm12345!', role: 'manager' },
  'viewer@example.test': { password: 'Crm12345!', role: 'viewer' },
};
const STATUSES = ['lead', 'active', 'inactive'] as const;
const COUNTRIES = ['US', 'GB', 'DE', 'IN', 'AU'] as const;
const SORTS = ['id', 'name', 'email', 'status', 'country', 'createdAt'] as const;
const SEED_COUNT = 35;

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: (typeof STATUSES)[number];
  country: (typeof COUNTRIES)[number];
  createdAt: string;
  testData: boolean;
}

const FIRST = ['Ava', 'Ben', 'Cara', 'Dev', 'Elin', 'Femi', 'Gus', 'Hana', 'Ivo', 'Jun'];
const LAST = ['Alder', 'Brook', 'Chen', 'Dale', 'Evans', 'Frost', 'Gray', 'Hill', 'Ito', 'Jones'];
const SEED_STATUS = ['active', 'lead', 'inactive'] as const;

function seed(): Customer[] {
  const out: Customer[] = [];
  for (let i = 0; i < SEED_COUNT; i++) {
    const id = i + 1;
    const first = FIRST[i % 10]!;
    const last = LAST[(i * 3 + Math.floor(i / 10)) % 10]!;
    out.push({
      id,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${id}@example.test`,
      phone: `+1-555-01${String(id).padStart(2, '0')}`,
      status: SEED_STATUS[i % 3]!,
      country: COUNTRIES[i % 5]!,
      createdAt: new Date(Date.UTC(2026, 1, 1 + i, 9, 0, 0)).toISOString(),
      testData: false,
    });
  }
  return out;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^\+?[0-9][0-9 -]{5,18}[0-9]$/;

// ------------------------------------------------------------------ pages

const CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;font-size:16px;line-height:1.4;color:#111827;background:#fff}
a{color:#1d4ed8}
header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:12px 24px;background:#f3f4f6}
main{max-width:980px;padding:16px 24px}
.banner{margin:0;padding:8px 24px;background:#fef3c7;border-bottom:1px solid #d97706;font-weight:600}
label{display:block;margin-top:10px;font-weight:600}
input,select{font:inherit;padding:6px;border:1px solid #4b5563;border-radius:4px;min-width:200px}
.btn{font:inherit;margin-top:10px;padding:6px 14px;border:0;border-radius:4px;background:#1d4ed8;color:#fff;cursor:pointer}
.btn.secondary{background:#4b5563}.btn.danger{background:#b91c1c}
.btn[disabled]{opacity:.5;cursor:not-allowed}
.toolbar{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
table{border-collapse:collapse;width:100%;margin-top:12px}
th,td{border:1px solid #d1d5db;padding:6px 8px;text-align:left}
.err{display:block;color:#b91c1c;min-height:1.2em}
.badge{display:inline-block;margin-left:6px;padding:0 6px;border-radius:8px;background:#fde68a;font-size:12px}
#del-dialog{position:fixed;top:25%;left:50%;transform:translateX(-50%);width:380px;max-width:90vw;padding:20px;background:#fff;border:2px solid #111827;border-radius:8px}
#del-dialog[hidden]{display:none}
`;

const COMMON_JS = String.raw`
var $ = function (id) { return document.getElementById(id); };
async function api(path, opts) {
  var r = await fetch(path, opts);
  var body = null;
  if (r.status !== 204) { try { body = await r.json(); } catch (e) { body = null; } }
  return { status: r.status, body: body };
}
function el(tag, attrs, text) {
  var e = document.createElement(tag);
  for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  return e;
}
async function getMe() {
  var r = await api('/api/crm/me');
  if (r.status !== 200) { location.href = '/crm/login.html'; return null; }
  $('who').textContent = 'Signed in as ' + r.body.email + ' (' + r.body.role + ')';
  return r.body;
}
async function signOut() { await api('/api/crm/logout', { method: 'POST' }); location.href = '/crm/login.html'; }
`;

function doc(title: string, body: string, script: string, signedIn = true): string {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><style>${CSS}</style></head>
<body data-lab-ready="true">
<p class="banner" data-testid="test-data-banner" role="note">Test data only. Every customer in this app is made up.</p>
<header><a href="/lab.html">Back to labs</a><strong>Mini CRM</strong>
${signedIn ? '<nav aria-label="CRM"><a href="/crm/customers.html">Customers</a> <a href="/crm/customer.html">New customer</a></nav><span id="who" data-testid="who"></span><button type="button" class="btn secondary" id="logout" style="margin:0">Sign out</button>' : ''}
</header>
<main>
${body}
</main>
<script>${COMMON_JS}${signedIn ? "$('logout').addEventListener('click', signOut);" : ''}
${script}</script>
</body></html>`;
}

const LOGIN_PAGE = doc(
  'CRM sign in',
  `<h1>CRM sign in</h1>
<form id="login-form" novalidate>
<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="off">
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="off">
<button type="submit" class="btn">Sign in</button>
</form>
<p id="login-error" role="alert" class="err" data-testid="login-error"></p>
<p>Demo accounts (all use password Crm12345!): sales@example.test, manager@example.test, viewer@example.test.</p>`,
  String.raw`
$('login-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  $('login-error').textContent = '';
  var r = await api('/api/crm/login', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: $('email').value.trim(), password: $('password').value }) });
  if (r.status === 200) location.href = '/crm/customers.html';
  else $('login-error').textContent = 'Invalid email or password';
});`,
  false,
);

const LIST_PAGE = doc(
  'Customers',
  `<h1>Customers</h1>
<form id="filters" class="toolbar" role="search" aria-label="Customer filters">
<div><label for="q">Search customers</label><input id="q" type="search" data-testid="search-input"></div>
<div><label for="status">Status</label><select id="status"><option value="">All</option><option value="lead">Lead</option><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
<div><label for="country">Country</label><select id="country"><option value="">All</option><option value="US">US</option><option value="GB">GB</option><option value="DE">DE</option><option value="IN">IN</option><option value="AU">AU</option></select></div>
<div><label for="sort">Sort by</label><select id="sort"><option value="id">ID</option><option value="name">Name</option><option value="email">Email</option><option value="status">Status</option><option value="country">Country</option><option value="createdAt">Created</option></select></div>
<div><label for="order">Order</label><select id="order"><option value="asc">Ascending</option><option value="desc">Descending</option></select></div>
<button type="submit" class="btn">Apply filters</button>
<button type="button" class="btn secondary" id="clear">Clear filters</button>
</form>
<p id="count" data-testid="result-count" aria-live="polite"></p>
<p id="msg" role="status" data-testid="list-message"></p>
<table aria-label="Customers table"><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Country</th><th>Actions</th></tr></thead><tbody id="rows" data-testid="customer-list"></tbody></table>
<nav aria-label="Pagination"><button type="button" class="btn" id="prev">Previous</button> <span id="page-info" data-testid="page-info"></span> <button type="button" class="btn" id="next">Next</button></nav>
<p><button type="button" class="btn secondary" id="cleanup">Remove test data</button> <span id="cleanup-msg" role="status" data-testid="cleanup-message"></span></p>
<div id="del-dialog" role="dialog" aria-modal="true" aria-labelledby="del-title" hidden>
<h2 id="del-title">Confirm delete</h2><p id="del-text" data-testid="delete-text"></p>
<button type="button" class="btn danger" id="del-confirm">Confirm delete</button> <button type="button" class="btn secondary" id="del-cancel">Cancel</button>
</div>`,
  String.raw`
var me = null, page = 1, pendingDelete = null;
function params() {
  var p = new URLSearchParams();
  p.set('page', String(page)); p.set('pageSize', '10');
  var q = $('q').value.trim(); if (q) p.set('q', q);
  if ($('status').value) p.set('status', $('status').value);
  if ($('country').value) p.set('country', $('country').value);
  p.set('sort', $('sort').value); p.set('order', $('order').value);
  return p;
}
async function load() {
  var r = await api('/api/crm/customers?' + params());
  if (r.status === 401) { location.href = '/crm/login.html'; return; }
  if (r.status !== 200) { $('msg').textContent = 'Could not load customers.'; return; }
  var d = r.body, pages = Math.max(1, Math.ceil(d.total / d.pageSize));
  $('count').textContent = d.total + ' customers found';
  $('page-info').textContent = 'Page ' + d.page + ' of ' + pages;
  $('prev').disabled = page <= 1; $('next').disabled = page >= pages;
  $('rows').replaceChildren.apply($('rows'), d.items.map(function (c) {
    var tr = el('tr', { 'data-testid': 'customer-row-' + c.id });
    tr.appendChild(el('td', {}, String(c.id)));
    var nameTd = el('td', {}, c.name);
    if (c.testData) nameTd.appendChild(el('span', { 'class': 'badge', 'data-testid': 'test-badge-' + c.id }, 'Test data'));
    tr.appendChild(nameTd);
    [c.email, c.phone, c.status, c.country].forEach(function (t) { tr.appendChild(el('td', {}, t)); });
    var act = el('td');
    act.appendChild(el('a', { href: '/crm/customer.html?id=' + c.id, 'aria-label': (me.role === 'viewer' ? 'View ' : 'Edit ') + c.name }, me.role === 'viewer' ? 'View' : 'Edit'));
    if (me.role === 'manager') {
      var b = el('button', { type: 'button', 'class': 'btn danger', 'aria-label': 'Delete ' + c.name, style: 'margin:0 0 0 8px' }, 'Delete');
      b.addEventListener('click', function () { pendingDelete = c; $('del-text').textContent = 'Delete customer ' + c.name + '?'; $('del-dialog').hidden = false; $('del-cancel').focus(); });
      act.appendChild(b);
    }
    tr.appendChild(act);
    return tr;
  }));
}
$('filters').addEventListener('submit', function (e) { e.preventDefault(); page = 1; load(); });
$('clear').addEventListener('click', function () { $('q').value = ''; $('status').value = ''; $('country').value = ''; $('sort').value = 'id'; $('order').value = 'asc'; page = 1; load(); });
$('prev').addEventListener('click', function () { page--; load(); });
$('next').addEventListener('click', function () { page++; load(); });
$('del-cancel').addEventListener('click', function () { pendingDelete = null; $('del-dialog').hidden = true; });
$('del-confirm').addEventListener('click', async function () {
  var c = pendingDelete; if (!c) return;
  $('del-dialog').hidden = true; pendingDelete = null;
  var r = await api('/api/crm/customers/' + c.id + '?confirm=true', { method: 'DELETE' });
  $('msg').textContent = r.status === 204 ? 'Customer ' + c.name + ' was deleted.' : 'Could not delete: ' + (r.body && r.body.error || r.status);
  load();
});
$('cleanup').addEventListener('click', async function () {
  var r = await api('/api/crm/cleanup', { method: 'POST' });
  $('cleanup-msg').textContent = r.status === 200 ? r.body.deleted + ' test customers removed.' : 'Not allowed: ' + (r.body && r.body.error || r.status);
  load();
});
getMe().then(function (m) { if (!m) return; me = m; if (me.role === 'viewer') $('cleanup').hidden = true; load(); });`,
);

const FORM_PAGE = doc(
  'Customer',
  `<h1 id="form-title">New customer</h1>
<form id="customer-form" novalidate aria-labelledby="form-title">
<label for="name">Name</label><input id="name" name="name" type="text"><span class="err" id="err-name" role="alert" data-testid="error-name"></span>
<label for="email">Email</label><input id="email" name="email" type="email"><span class="err" id="err-email" role="alert" data-testid="error-email"></span>
<label for="phone">Phone</label><input id="phone" name="phone" type="tel"><span class="err" id="err-phone" role="alert" data-testid="error-phone"></span>
<label for="status">Status</label><select id="status" name="status"><option value="lead">Lead</option><option value="active">Active</option><option value="inactive">Inactive</option></select><span class="err" id="err-status" role="alert" data-testid="error-status"></span>
<label for="country">Country</label><select id="country" name="country"><option value="">Choose a country</option><option value="US">US</option><option value="GB">GB</option><option value="DE">DE</option><option value="IN">IN</option><option value="AU">AU</option></select><span class="err" id="err-country" role="alert" data-testid="error-country"></span>
<button type="submit" class="btn" id="save">Save customer</button> <a href="/crm/customers.html">Back to customers</a>
</form>
<p id="form-message" role="status" data-testid="form-message"></p>
<p id="readonly-note" data-testid="readonly-note" hidden>You have read-only access. You cannot change customers.</p>`,
  String.raw`
var FIELDS = ['name', 'email', 'phone', 'status', 'country'];
var id = new URLSearchParams(location.search).get('id');
var me = null;
function clearErrors() { FIELDS.forEach(function (f) { $('err-' + f).textContent = ''; }); $('form-message').textContent = ''; }
async function init() {
  me = await getMe(); if (!me) return;
  if (me.role === 'viewer') { FIELDS.forEach(function (f) { $(f).disabled = true; }); $('save').hidden = true; $('readonly-note').hidden = false; }
  if (id) {
    $('form-title').textContent = 'Edit customer';
    var r = await api('/api/crm/customers/' + id);
    if (r.status !== 200) { $('form-message').textContent = 'Customer not found.'; $('save').hidden = true; return; }
    FIELDS.forEach(function (f) { $(f).value = r.body[f]; });
  }
}
$('customer-form').addEventListener('submit', async function (e) {
  e.preventDefault(); clearErrors();
  var data = {}; FIELDS.forEach(function (f) { data[f] = $(f).value; });
  var r = await api(id ? '/api/crm/customers/' + id : '/api/crm/customers', { method: id ? 'PUT' : 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  if (r.status === 200 || r.status === 201) {
    id = String(r.body.id);
    $('form-title').textContent = 'Edit customer';
    history.replaceState(null, '', '/crm/customer.html?id=' + id);
    $('form-message').textContent = 'Customer ' + id + ' was ' + (r.status === 201 ? 'created.' : 'saved.');
  } else if (r.body && r.body.fields) {
    FIELDS.forEach(function (f) { if (r.body.fields[f]) $('err-' + f).textContent = r.body.fields[f]; });
    $('form-message').textContent = 'Please fix the errors and try again.';
  } else {
    $('form-message').textContent = 'Could not save: ' + (r.body && r.body.error || r.status);
  }
});
init();`,
);

// ------------------------------------------------------------------ module

export const crmLab: LabModule = {
  mutants: {
    'crm-search-case-sensitive': 'Customer search only matches when the letter case is the same.',
    'crm-pagination-off-by-one': 'Every page skips its first customer, so the pages are shifted by one.',
    'crm-duplicate-email-allowed': 'A second customer with an email that already exists is accepted.',
    'crm-viewer-can-edit': 'The read-only viewer role can create and change customers.',
    'crm-delete-no-confirm-role': 'Sales users can delete customers, but only managers should.',
    'crm-delete-confirm-ignored': 'DELETE works without confirm=true, so the confirm step can be skipped.',
    'crm-filter-ignores-country': 'The country filter is ignored.',
    'crm-count-wrong': 'The list total is one higher than the real number of matches.',
    'crm-cleanup-leaves-data': 'Cleanup leaves the newest test customer in place.',
    'crm-phone-no-validation': 'Any text is accepted as a phone number.',
  },
  register(app: Express, ctx) {
    let customers: Customer[] = seed();
    let nextId = SEED_COUNT + 1;
    let sessions = new Map<string, string>(); // token -> email
    ctx.onReset(() => {
      customers = seed();
      nextId = SEED_COUNT + 1;
      sessions = new Map();
    });

    const fail = (res: Response, status: number, error: string, code: string, fields?: Record<string, string>) => {
      res.status(status).json(fields ? { error, code, fields } : { error, code });
    };
    const tokenOf = (req: Pick<Request, 'headers'>): string | undefined =>
      /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1] ?? /(?:^|;\s*)crm_session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
    const whoIs = (req: Request): { email: string; role: Role } | undefined => {
      const t = tokenOf(req);
      const email = t ? sessions.get(t) : undefined;
      return email && USERS[email] ? { email, role: USERS[email].role } : undefined;
    };
    const needUser = (req: Request, res: Response) => {
      const u = whoIs(req);
      if (!u) {
        res.setHeader('WWW-Authenticate', 'Bearer');
        fail(res, 401, 'Unauthorized', 'UNAUTHORIZED');
      }
      return u;
    };
    const canEdit = (role: Role, m: Set<string>) => role !== 'viewer' || m.has('crm-viewer-can-edit');

    // pages
    const html = (page: string) => (_req: Request, res: Response) => {
      res.type('html').send(page);
    };
    app.get('/crm/login.html', html(LOGIN_PAGE));
    app.get('/crm/customers.html', html(LIST_PAGE));
    app.get('/crm/customer.html', html(FORM_PAGE));
    app.get('/crm', (_req, res) => res.redirect('/crm/customers.html'));

    // auth
    app.post('/api/crm/login', (req, res) => {
      const b = (req.body ?? {}) as { email?: unknown; password?: unknown };
      const email = typeof b.email === 'string' ? b.email : '';
      const password = typeof b.password === 'string' ? b.password : '';
      const user = Object.hasOwn(USERS, email) ? USERS[email] : undefined;
      if (!user || user.password !== password) {
        fail(res, 401, 'Invalid email or password', 'INVALID_CREDENTIALS');
        return;
      }
      const token = `crm-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
      sessions.set(token, email);
      res.setHeader('Set-Cookie', `crm_session=${token}; Path=/; HttpOnly; SameSite=Lax`);
      res.json({ token, role: user.role });
    });
    app.post('/api/crm/logout', (req, res) => {
      const t = tokenOf(req);
      if (t) sessions.delete(t);
      res.setHeader('Set-Cookie', 'crm_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
      res.json({ ok: true });
    });
    app.get('/api/crm/me', (req, res) => {
      const u = needUser(req, res);
      if (u) res.json(u);
    });

    // list
    app.get('/api/crm/customers', (req, res) => {
      if (!needUser(req, res)) return;
      const m = ctx.mutants(req);
      const qp = req.query;
      const str = (k: string) => (typeof qp[k] === 'string' ? (qp[k] as string) : '');
      const fields: Record<string, string> = {};
      const status = str('status');
      const country = str('country');
      const sort = str('sort') || 'id';
      const order = str('order') || 'asc';
      const intParam = (k: string, def: number, min: number, max: number): number => {
        if (qp[k] === undefined) return def;
        const raw = str(k);
        const n = /^\d+$/.test(raw) ? Number(raw) : NaN;
        if (!Number.isInteger(n) || n < min || n > max) {
          fields[k] = `${k} must be a whole number from ${min} to ${max}`;
          return def;
        }
        return n;
      };
      const page = intParam('page', 1, 1, 100000);
      const pageSize = intParam('pageSize', 10, 1, 50);
      if (status && !(STATUSES as readonly string[]).includes(status)) fields.status = 'status must be lead, active or inactive';
      if (country && !(COUNTRIES as readonly string[]).includes(country)) fields.country = 'country must be US, GB, DE, IN or AU';
      if (!(SORTS as readonly string[]).includes(sort)) fields.sort = 'sort must be id, name, email, status, country or createdAt';
      if (order !== 'asc' && order !== 'desc') fields.order = 'order must be asc or desc';
      if (Object.keys(fields).length > 0) {
        fail(res, 400, 'Invalid query', 'INVALID_QUERY', fields);
        return;
      }
      const q = str('q').trim();
      let list = [...customers];
      if (q) {
        list = m.has('crm-search-case-sensitive')
          ? list.filter((c) => c.name.includes(q) || c.email.includes(q))
          : list.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase()));
      }
      if (status) list = list.filter((c) => c.status === status);
      if (country && !m.has('crm-filter-ignores-country')) list = list.filter((c) => c.country === country);
      const key = sort as (typeof SORTS)[number];
      const dir = order === 'desc' ? -1 : 1;
      list.sort((a, b) => {
        const x = a[key];
        const y = b[key];
        const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en');
        return cmp !== 0 ? cmp * dir : a.id - b.id;
      });
      const start = (page - 1) * pageSize + (m.has('crm-pagination-off-by-one') ? 1 : 0);
      const total = list.length + (m.has('crm-count-wrong') ? 1 : 0);
      res.json({ items: list.slice(start, start + pageSize), total, page, pageSize });
    });

    const findById = (raw: string) => (/^\d+$/.test(raw) ? customers.find((c) => c.id === Number(raw)) : undefined);

    app.get('/api/crm/customers/:id', (req, res) => {
      if (!needUser(req, res)) return;
      const c = findById(req.params.id);
      if (!c) {
        fail(res, 404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
        return;
      }
      res.json(c);
    });

    /** Validates a body. Returns field messages, and the clean values when valid. */
    const validate = (body: unknown, m: Set<string>, selfId?: number) => {
      const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
      const s = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : '');
      const fields: Record<string, string> = {};
      const name = s('name');
      const email = s('email');
      const phone = s('phone');
      const status = s('status');
      const country = s('country');
      if (!name) fields.name = 'Name is required';
      else if (name.length > 80) fields.name = 'Name must be 80 characters or fewer';
      if (!EMAIL_RE.test(email) || email.length > 120) fields.email = 'Enter a valid email address';
      if (phone && !m.has('crm-phone-no-validation') && !PHONE_RE.test(phone)) fields.phone = 'Phone must have 7 to 20 digits, spaces or dashes';
      if (!(STATUSES as readonly string[]).includes(status)) fields.status = 'Choose lead, active or inactive';
      if (!(COUNTRIES as readonly string[]).includes(country)) fields.country = 'Choose a country';
      const dup =
        !fields.email &&
        !m.has('crm-duplicate-email-allowed') &&
        customers.some((c) => c.id !== selfId && c.email.toLowerCase() === email.toLowerCase());
      return { fields, dup, values: { name, email, phone, status: status as Customer['status'], country: country as Customer['country'] } };
    };

    app.post('/api/crm/customers', (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      const m = ctx.mutants(req);
      if (!canEdit(u.role, m)) {
        fail(res, 403, 'Forbidden', 'FORBIDDEN');
        return;
      }
      const v = validate(req.body, m);
      if (Object.keys(v.fields).length > 0) {
        fail(res, 422, 'Validation failed', 'VALIDATION_ERROR', v.fields);
        return;
      }
      if (v.dup) {
        fail(res, 409, 'A customer with this email already exists', 'DUPLICATE_EMAIL', { email: 'This email is already used' });
        return;
      }
      const c: Customer = { id: nextId++, ...v.values, createdAt: new Date().toISOString(), testData: true };
      customers.push(c);
      res.status(201).setHeader('Location', `/api/crm/customers/${c.id}`);
      res.json(c);
    });

    app.put('/api/crm/customers/:id', (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      const m = ctx.mutants(req);
      if (!canEdit(u.role, m)) {
        fail(res, 403, 'Forbidden', 'FORBIDDEN');
        return;
      }
      const c = findById(req.params.id);
      if (!c) {
        fail(res, 404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
        return;
      }
      const v = validate(req.body, m, c.id);
      if (Object.keys(v.fields).length > 0) {
        fail(res, 422, 'Validation failed', 'VALIDATION_ERROR', v.fields);
        return;
      }
      if (v.dup) {
        fail(res, 409, 'A customer with this email already exists', 'DUPLICATE_EMAIL', { email: 'This email is already used' });
        return;
      }
      Object.assign(c, v.values);
      res.json(c);
    });

    app.delete('/api/crm/customers/:id', (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      const m = ctx.mutants(req);
      if (u.role !== 'manager' && !(m.has('crm-delete-no-confirm-role') && u.role === 'sales')) {
        fail(res, 403, 'Only a manager can delete customers', 'FORBIDDEN');
        return;
      }
      const c = findById(req.params.id);
      if (!c) {
        fail(res, 404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
        return;
      }
      if (req.query.confirm !== 'true' && !m.has('crm-delete-confirm-ignored')) {
        fail(res, 400, 'Add confirm=true to delete a customer', 'CONFIRM_REQUIRED');
        return;
      }
      customers = customers.filter((x) => x.id !== c.id);
      res.status(204).end();
    });

    app.post('/api/crm/cleanup', (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      const m = ctx.mutants(req);
      if (u.role === 'viewer') {
        fail(res, 403, 'Forbidden', 'FORBIDDEN');
        return;
      }
      let created = customers.filter((c) => c.id > SEED_COUNT);
      if (m.has('crm-cleanup-leaves-data') && created.length > 0) {
        const keep = Math.max(...created.map((c) => c.id));
        created = created.filter((c) => c.id !== keep);
      }
      const gone = new Set(created.map((c) => c.id));
      customers = customers.filter((c) => !gone.has(c.id));
      res.json({ deleted: gone.size });
    });

    // JSON problems on CRM routes get the same error shape as the rest of the API
    app.use('/api/crm', (err: unknown, _req: Request, res: Response, next: (e?: unknown) => void) => {
      if (err && typeof err === 'object' && 'type' in err && (err as { type: string }).type === 'entity.parse.failed') {
        fail(res, 400, 'Body is not valid JSON', 'INVALID_JSON');
        return;
      }
      next(err);
    });
  },
};
