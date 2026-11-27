# Lab contract: Mini CRM (Project 7)

Owner: practice-app agent. Code: `src/practice-app/labs/crm-lab.ts`. Tests: `tests/practice-app/lab-crm.test.ts`.
All data is synthetic and in memory. `POST /__reset` restores the seed and logs everyone out. Servers bind `127.0.0.1` only (dev: `http://127.0.0.1:4320`).
The CRM has its own login. It does not use `/api/login`.
Mutants are switched on per request with header `x-mutant: <id>` (or cookie `mutant=<id>`). Comma-separated ids are allowed.

## Accounts

| Email | Password | Role | Can do |
|---|---|---|---|
| sales@example.test | Crm12345! | sales | read, create, edit, cleanup |
| manager@example.test | Crm12345! | manager | everything, including delete |
| viewer@example.test | Crm12345! | viewer | read only |

## Seed data

35 customers, ids 1 to 35, always the same. Fields: `id`, `name`, `email`, `phone`, `status` (lead, active, inactive), `country` (US, GB, DE, IN, AU), `createdAt`, `testData` (false for the seed, true for customers made later).
Example: id 1 is `Ava Alder`, `ava.alder1@example.test`, `+1-555-0101`, active, US. Counts: status active 12, lead 12, inactive 11; each country 7; the search text `ava` finds 4 customers (any letter case).
New customers get ids 36, 37, ... (reset restarts at 36). Read the id from the response.

## Pages

Every page has the banner `getByTestId('test-data-banner')` ("Test data only. Every customer in this app is made up.") and a link "Back to labs". Pages other than login redirect to the login page when you are signed out.

| URL | What |
|---|---|
| `/crm/login.html` | Sign in. `getByLabel('Email')`, `getByLabel('Password')`, `getByRole('button', { name: 'Sign in' })`. Failure: `getByTestId('login-error')` = "Invalid email or password". Success goes to the list. |
| `/crm/customers.html` | Customer list (below) |
| `/crm/customer.html` | New customer form. `?id=<n>` opens the edit form. |

Header on signed-in pages: `getByTestId('who')` = "Signed in as manager@example.test (manager)"; `getByRole('button', { name: 'Sign out' })`.

### List page

| Element | How to find it |
|---|---|
| Search | `getByLabel('Search customers')` (also `getByTestId('search-input')`). Matches name or email, any letter case. |
| Filters | `getByLabel('Status')` (All, Lead, Active, Inactive), `getByLabel('Country')`, `getByLabel('Sort by')`, `getByLabel('Order')` |
| Apply, clear | `getByRole('button', { name: 'Apply filters' })`, `getByRole('button', { name: 'Clear filters' })` |
| Count | `getByTestId('result-count')`: "35 customers found" |
| Table | `getByTestId('customer-list')` (tbody); rows `getByTestId('customer-row-<id>')`; 10 rows per page |
| Test badge | `getByTestId('test-badge-<id>')` "Test data" on customers made after the seed |
| Paging | `getByRole('button', { name: 'Previous' })`, `getByRole('button', { name: 'Next' })`, `getByTestId('page-info')`: "Page 1 of 4" |
| Open | link `Edit <name>` (sales, manager) or `View <name>` (viewer) |
| Delete | manager only: `getByRole('button', { name: 'Delete <name>' })` opens `getByRole('dialog', { name: 'Confirm delete' })` with "Delete customer <name>?" and buttons "Confirm delete" and "Cancel". Message `getByTestId('list-message')`: "Customer <name> was deleted." |
| Cleanup | `getByRole('button', { name: 'Remove test data' })` (hidden for viewer). Message `getByTestId('cleanup-message')`: "2 test customers removed." |

### Form page

Fields: `getByLabel('Name')`, `getByLabel('Email')`, `getByLabel('Phone')` (optional), `getByLabel('Status')`, `getByLabel('Country')`. Button `getByRole('button', { name: 'Save customer' })`.
Field errors: `getByTestId('error-name' | 'error-email' | 'error-phone' | 'error-status' | 'error-country')`. Result: `getByTestId('form-message')`: "Customer 36 was created." or "Customer 36 was saved." or "Please fix the errors and try again.".
Viewer: all fields disabled, no Save button, `getByTestId('readonly-note')` visible.

Validation messages: "Name is required"; "Enter a valid email address"; "Phone must have 7 to 20 digits, spaces or dashes" (when given); "Choose lead, active or inactive"; "Choose a country"; duplicate email (case-insensitive) "This email is already used".

## REST API

Base `/api/crm`. JSON bodies. Error body: `{ "error": string, "code": string, "fields"?: { name: message } }`.
Auth: `POST /api/crm/login` `{ email, password }` gives `200 { token, role }` and a `crm_session` cookie. Send `Authorization: Bearer <token>` (cookie also works). Wrong login: 401 `INVALID_CREDENTIALS`. `POST /api/crm/logout` ends the token. `GET /api/crm/me` gives `{ email, role }`.

| Method, path | Who | Success | Failures (checked in this order) |
|---|---|---|---|
| GET `/customers` | any signed-in | 200 `{ items, total, page, pageSize }` | 401; 400 `INVALID_QUERY` with `fields` |
| GET `/customers/:id` | any signed-in | 200 customer | 401; 404 `CUSTOMER_NOT_FOUND` |
| POST `/customers` | sales, manager | 201 customer, header `Location: /api/crm/customers/<id>`, `testData: true` | 401; 403; 422 `VALIDATION_ERROR`; 409 `DUPLICATE_EMAIL` |
| PUT `/customers/:id` | sales, manager | 200 customer (full replace of name, email, phone, status, country) | 401; 403; 404; 422; 409 (another customer has the email) |
| DELETE `/customers/:id?confirm=true` | manager | 204 no body | 401; 403 (sales, viewer); 404; 400 `CONFIRM_REQUIRED` when `confirm=true` is missing |
| POST `/cleanup` | sales, manager | 200 `{ deleted: n }`; removes customers with id above 35 | 401; 403 (viewer) |

List query: `q` (text), `status`, `country`, `page` (1 or more, default 1), `pageSize` (1 to 50, default 10), `sort` (id, name, email, status, country, createdAt; default id), `order` (asc, desc). Ties are ordered by id. `total` is the number of matches before paging. A page past the end gives `items: []`.
Broken JSON on a CRM route gives 400 `INVALID_JSON`.

## Mutants

| Id | Symptom | Assertion that catches it |
|---|---|---|
| crm-search-case-sensitive | `q=AVA` finds nothing | `q=AVA` total is 4 (same as `q=ava`) |
| crm-pagination-off-by-one | every page skips its first customer | page 1 starts with id 1 and has 10 items |
| crm-duplicate-email-allowed | same email accepted twice | second POST with the same email gives 409 |
| crm-viewer-can-edit | viewer can POST and PUT | POST as viewer gives 403 |
| crm-delete-no-confirm-role | sales can delete | DELETE as sales gives 403 |
| crm-delete-confirm-ignored | DELETE without `confirm=true` works | DELETE without confirm gives 400 and the customer remains |
| crm-filter-ignores-country | `country=GB` returns everyone | every item has country GB and total is 7 |
| crm-count-wrong | total is one too high | total is 35; UI text "35 customers found" |
| crm-cleanup-leaves-data | newest test customer stays | after cleanup total is 35 |
| crm-phone-no-validation | `phone: "abc"` accepted | POST with a bad phone gives 422 |

## Playwright snippets (healthy: pass; each mutant: the named line fails)

```ts
const base = 'http://127.0.0.1:4320';
async function token(request, who = 'sales') {
  const r = await request.post(`${base}/api/crm/login`, { data: { email: `${who}@example.test`, password: 'Crm12345!' } });
  return (await r.json()).token;
}
const headers = (t) => ({ authorization: `Bearer ${t}` });

test.beforeEach(async ({ request }) => { await request.post(`${base}/__reset`); });

test('search ignores letter case', async ({ request }) => {          // crm-search-case-sensitive
  const t = await token(request);
  const r = await request.get(`${base}/api/crm/customers?q=AVA`, { headers: headers(t) });
  expect((await r.json()).total).toBe(4);
});
test('page 1 starts at id 1', async ({ request }) => {               // crm-pagination-off-by-one
  const r = await request.get(`${base}/api/crm/customers`, { headers: headers(await token(request)) });
  expect((await r.json()).items[0].id).toBe(1);
});
test('count and country filter', async ({ request }) => {            // crm-count-wrong, crm-filter-ignores-country
  const t = await token(request);
  expect((await (await request.get(`${base}/api/crm/customers`, { headers: headers(t) })).json()).total).toBe(35);
  const gb = await (await request.get(`${base}/api/crm/customers?country=GB`, { headers: headers(t) })).json();
  expect(gb.total).toBe(7);
});
test('duplicate email gives 409', async ({ request }) => {           // crm-duplicate-email-allowed
  const t = await token(request);
  const body = { name: 'Dup Test', email: 'dup.test@example.test', status: 'lead', country: 'US' };
  expect((await request.post(`${base}/api/crm/customers`, { headers: headers(t), data: body })).status()).toBe(201);
  expect((await request.post(`${base}/api/crm/customers`, { headers: headers(t), data: body })).status()).toBe(409);
});
test('viewer cannot create', async ({ request }) => {               // crm-viewer-can-edit
  const r = await request.post(`${base}/api/crm/customers`, { headers: headers(await token(request, 'viewer')), data: { name: 'No', email: 'no@example.test', status: 'lead', country: 'US' } });
  expect(r.status()).toBe(403);
});
test('only a manager deletes, and only with confirm', async ({ request }) => {  // crm-delete-no-confirm-role, crm-delete-confirm-ignored
  expect((await request.delete(`${base}/api/crm/customers/3?confirm=true`, { headers: headers(await token(request, 'sales')) })).status()).toBe(403);
  const m = headers(await token(request, 'manager'));
  expect((await request.delete(`${base}/api/crm/customers/3`, { headers: m })).status()).toBe(400);
  expect((await request.delete(`${base}/api/crm/customers/3?confirm=true`, { headers: m })).status()).toBe(204);
});
test('cleanup removes created customers', async ({ request }) => {   // crm-cleanup-leaves-data
  const t = await token(request);
  await request.post(`${base}/api/crm/customers`, { headers: headers(t), data: { name: 'Temp One', email: 'temp.one@example.test', status: 'lead', country: 'US' } });
  expect((await (await request.post(`${base}/api/crm/cleanup`, { headers: headers(t) })).json()).deleted).toBe(1);
  expect((await (await request.get(`${base}/api/crm/customers`, { headers: headers(t) })).json()).total).toBe(35);
});
test('bad phone gives 422', async ({ request }) => {                 // crm-phone-no-validation
  const r = await request.post(`${base}/api/crm/customers`, { headers: headers(await token(request)), data: { name: 'Ph', email: 'ph@example.test', phone: 'abc', status: 'lead', country: 'US' } });
  expect(r.status()).toBe(422);
});

test('UI: manager deletes after confirm', async ({ page }) => {
  await page.goto(`${base}/crm/login.html`);
  await page.getByLabel('Email').fill('manager@example.test');
  await page.getByLabel('Password').fill('Crm12345!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('35 customers found');
  await page.getByRole('button', { name: 'Delete Ava Alder' }).click();
  await page.getByRole('button', { name: 'Confirm delete' }).click();
  await expect(page.getByTestId('list-message')).toHaveText('Customer Ava Alder was deleted.');
  await expect(page.getByTestId('result-count')).toHaveText('34 customers found');
});
```

## Limits

- State is in memory and shared by all tests on one server. Reset first.
- Tokens never expire by time. The UI uses the `crm_session` cookie.
- The UI hides actions the role cannot use; role checks that mutants break are on the API only (`crm-viewer-can-edit`, `crm-delete-no-confirm-role`, `crm-delete-confirm-ignored`).
- No import, export, bulk actions, notes or file upload.
