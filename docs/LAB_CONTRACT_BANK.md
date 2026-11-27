# Lab contract: Practice Bank (Project 6)

Owner: practice-app agent. Code: `src/practice-app/labs/bank-lab.ts` (helpers: `project-common.ts`). Tests: `tests/practice-app/lab-bank.test.ts`.
Synthetic data and FAKE money only. State is in memory. `POST /__reset` restores everything below (and logs everyone out). Servers bind `127.0.0.1` only (dev: `http://127.0.0.1:4320`). No external network.

## Conventions

- Money is whole cents internally and in the API (`amountCents`, `balanceCents`). Pages show dollars like `$8,000.00`.
- Base path of the API: `/api/bank`. Bodies are JSON. Error body: `{ "error": string, "code": string }` plus optional `fields` (field name to message) and extra detail.
- Status codes: 401 not logged in (header `WWW-Authenticate: Bearer`), 403 wrong role or somebody else's data, 404 not found, 409 state conflict (not enough money, daily limit, duplicate, already confirmed), 422 bad input, 400 bad query string or broken JSON.
- Mutants: header `x-mutant: <id>` or cookie `mutant=<id>` (comma-separated allowed).
- Clock: a counter. The first timestamp after a reset is `2026-03-02T09:00:00.000Z`, then +1 second per stamp. Seeded history uses fixed dates. Tests can assert exact times.
- Daily limit: **5000.00** (`500000` cents) of completed transfers per customer per day (the counter clock stays on 2026-03-02).

## Accounts for login

| Email | Password | Role | Name |
|---|---|---|---|
| cust@example.test | Bank123! | customer | Casey Customer |
| cust2@example.test | Bank123! | customer | Robin Second |
| audit@example.test | Bank123! | auditor | Alex Auditor |

Login: `POST /api/bank/login` `{ email, password }` -> `200 { token, email, name, role }` and cookie `bank_session`. Wrong data: `401 INVALID_CREDENTIALS`.
Send `Authorization: Bearer <token>` or reuse the cookie. `POST /api/bank/logout` ends the token. `GET /api/bank/me` -> `{ email, name, role }`.

## Seed data

| Account | Owner | Name | Type | Balance |
|---|---|---|---|---|
| ACC-1001 | cust | Everyday Checking | checking | 800000 ($8,000.00) |
| ACC-1002 | cust | Rainy Day Savings | savings | 1500000 ($15,000.00) |
| ACC-2001 | cust2 | Second Checking | checking | 300000 ($3,000.00) |

Beneficiaries of cust: `BEN-1` Sam Saver `ACC-2001` (a real account of cust2, so the money arrives), `BEN-2` Rent Landlord `ACC-9001` (outside the bank, nothing is credited). New beneficiaries get `BEN-3`, `BEN-4`, ...
ACC-1001 has 12 history rows from 2026-01-05 to 2026-02-28 (4 credits, 8 debits; last balance 800000). Transfers get ids `TRF-0001`, ... and transactions `TX-0001`, ...

## Pages

All pages show the banner "Practice app: synthetic data and fake money only." Pages with data set `body[data-lab-ready="true"]` when loaded. Not logged in: redirect to `/bank/login`. `/bank` redirects to `/bank/login`. The header has `nav[aria-label="Main"]`, `data-testid="current-user"` and a `Log out` button.

| URL | Role | What it has |
|---|---|---|
| `/bank/login` | all | h1 "Bank login". `getByLabel('Email')`, `getByLabel('Password')`, button `Sign in`. Error `data-testid="login-error"` = "Invalid email or password". Customer goes to `/bank/accounts`, auditor to `/bank/audit`. |
| `/bank/accounts` | customer | h1 "Your accounts". Table `Accounts`, rows `data-testid="account-row"`, cells `account-number`, `balance`, link `History for ACC-1001`. Auditor sees `data-testid="access-denied"`. |
| `/bank/beneficiaries` | customer | Form: `getByLabel('Name')`, `getByLabel('Account number')`, button `Add beneficiary`. Field errors `#err-name`, `#err-accountNumber` (role alert). Status `data-testid="beneficiary-status"` ("Beneficiary added", "Beneficiary removed"). Rows `beneficiary-row` with button `Remove <name>` (aria-label). |
| `/bank/transfer` | customer | `getByLabel('From account')`, `getByLabel('To', { exact: true })` (own accounts and beneficiaries), `getByLabel('Amount')` (text like `25.50`), `getByLabel('Note (optional)')`, button `Review transfer`. Review panel (heading "Confirm your transfer") with `data-testid="transfer-summary"` = "Send $25.50 from ACC-1001 to ACC-1002", buttons `Confirm transfer` and `Cancel`. Result `data-testid="transfer-result"` = "Transfer completed" (or "Transfer cancelled"). Error `data-testid="transfer-error"`. After a result the form lists are reloaded, so choose the selects again. |
| `/bank/history?account=ACC-1001` | customer | `getByLabel('Account')`, `Type` (All, Debit, Credit), `From date`, `To date`, `Search`, button `Apply filters`. `data-testid="tx-total"` ("12 transactions"), rows `tx-row` (5 per page), `page-info` ("Page 1 of 3"), buttons `Previous page` and `Next page`. |
| `/bank/audit` | auditor | Filter `getByLabel('Action')` + `Apply filter`. `audit-total`, rows `audit-row`, `page-info`, pager buttons. No edit controls. Customer sees `access-denied`. |

## REST endpoints

| Method, path | Who | Success | Failure |
|---|---|---|---|
| POST `/login` | none | 200 | 401 `INVALID_CREDENTIALS` |
| POST `/logout`, GET `/me` | any | 200 | 401 |
| GET `/accounts` | customer | 200 `{ items: [{ id, name, type, balanceCents }] }` (own accounts) | 401; 403 auditor |
| GET `/accounts/:id` | customer | 200 `{ id, name, type, balanceCents }` | 403 other customer's account; 404 `ACCOUNT_NOT_FOUND` |
| GET `/accounts/:id/transactions?type=debit\|credit&from=YYYY-MM-DD&to=YYYY-MM-DD&q=text&page=1&pageSize=5` | customer | 200 `{ items, total, page, pageSize }`, newest first. Item: `{ id, accountId, type, amountCents, balanceAfterCents, description, counterparty, at, transferId? }`. Defaults: page 1, pageSize 5 (max 50). `from` and `to` include the whole day. | 400 `INVALID_QUERY` (with `fields`); 403; 404 |
| GET `/beneficiaries` | customer | 200 `{ items: [{ id, name, accountNumber }] }` | 401; 403 auditor |
| POST `/beneficiaries` `{ name, accountNumber }` | customer | 201 `{ id, name, accountNumber }` (name 2-40 chars, number like `ACC-1234`, upper-cased) | 422 `VALIDATION_ERROR` + `fields` (also for your own account number); 409 `DUPLICATE_BENEFICIARY` |
| DELETE `/beneficiaries/:id` | customer | 204 | 404 `BENEFICIARY_NOT_FOUND`; 403 another customer's |
| POST `/transfers` `{ fromAccountId, toAccount, amountCents, note? }` | customer | 201 `{ id, fromAccountId, toAccount, amountCents, note, status: "pending", createdAt }`. No money moves yet. | 403 auditor, or `fromAccountId` is not yours; 404 unknown account; 422 `VALIDATION_ERROR` (amount must be a whole number above 0), 422 `SAME_ACCOUNT`, 422 `BENEFICIARY_NOT_FOUND` (receiver must be one of your own accounts or your beneficiaries); 409 `INSUFFICIENT_FUNDS` (`balanceCents`), 409 `DAILY_LIMIT_EXCEEDED` (`limitCents`, `usedTodayCents`) |
| POST `/transfers/:id/confirm` `{}` | owner customer | 200 transfer with `status: "completed"` and `balanceCents` (new balance of the sender). Debits the sender, credits the receiver if it is an account in this bank, writes two transactions. Checks balance and limit again. | 404 `TRANSFER_NOT_FOUND`; 403; 409 `ALREADY_CONFIRMED`, `INSUFFICIENT_FUNDS`, `DAILY_LIMIT_EXCEEDED` |
| GET `/transfers/:id` | owner customer | 200 transfer | 404; 403 |
| GET `/audit?action=<name>&page=1&pageSize=10` | auditor | 200 `{ items: [{ id, at, actor, action, detail }], total, page, pageSize }`, oldest first. Actions: `login`, `login.failed`, `logout`, `beneficiary.add`, `beneficiary.remove`, `transfer.create`, `transfer.confirm`. | 401; 403 customer; 400 `INVALID_QUERY` |
| POST, PUT, PATCH, DELETE `/audit` | any logged in | none: read only | 405 `METHOD_NOT_ALLOWED`, header `Allow: GET` |

## Mutants

| Id | Defect | Healthy behaviour to assert |
|---|---|---|
| `bank-transfer-ignores-limit` | Daily limit not checked | A 5000.01 transfer gives 409 `DAILY_LIMIT_EXCEEDED` |
| `bank-balance-not-debited` | Receiver is credited, sender is not debited | After confirm the sender balance drops by the amount |
| `bank-auditor-can-transfer` | Auditor can create transfers | Auditor gets 403 |
| `bank-history-wrong-order` | History is oldest first | First row is the newest (2026-02-28) |
| `bank-negative-amount-accepted` | Negative amount accepted | `amountCents: -500` gives 422 |
| `bank-other-customer-account-visible` | Accounts list shows other customers' accounts | cust sees exactly 2 accounts |
| `bank-same-account-allowed` | Same-account transfer accepted | 422 `SAME_ACCOUNT` |
| `bank-audit-missing-entry` | Confirmed transfers are not in the audit log | Audit has a `transfer.confirm` entry |
| `bank-confirm-skipped` | Creating a transfer moves the money at once (status `completed`) | Create gives `pending` and the balance is unchanged until confirm |

## Playwright snippets (healthy passes, the named mutant fails)

```ts
import { test, expect, request } from '@playwright/test';
const base = 'http://127.0.0.1:4320';

async function token(api, email) {
  const r = await api.post('/api/bank/login', { data: { email, password: 'Bank123!' } });
  return (await r.json()).token as string;
}

test('transfer over the daily limit is refused', async () => {            // fails on bank-transfer-ignores-limit
  const api = await request.newContext({ baseURL: base });
  const auth = { Authorization: `Bearer ${await token(api, 'cust@example.test')}` };
  const r = await api.post('/api/bank/transfers', { headers: auth, data: { fromAccountId: 'ACC-1002', toAccount: 'ACC-1001', amountCents: 500001 } });
  expect(r.status()).toBe(409);
});

test('confirm takes money from the sender', async () => {                 // fails on bank-balance-not-debited
  const api = await request.newContext({ baseURL: base });
  const auth = { Authorization: `Bearer ${await token(api, 'cust@example.test')}` };
  const t = await (await api.post('/api/bank/transfers', { headers: auth, data: { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000 } })).json();
  const done = await api.post(`/api/bank/transfers/${t.id}/confirm`, { headers: auth, data: {} });
  expect((await done.json()).balanceCents).toBe(795000);
});

test('auditor cannot transfer, negative and same-account are refused', async () => {  // bank-auditor-can-transfer, -negative-amount-accepted, -same-account-allowed
  const api = await request.newContext({ baseURL: base });
  const aud = { Authorization: `Bearer ${await token(api, 'audit@example.test')}` };
  expect((await api.post('/api/bank/transfers', { headers: aud, data: { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 100 } })).status()).toBe(403);
  const auth = { Authorization: `Bearer ${await token(api, 'cust@example.test')}` };
  expect((await api.post('/api/bank/transfers', { headers: auth, data: { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: -500 } })).status()).toBe(422);
  expect((await api.post('/api/bank/transfers', { headers: auth, data: { fromAccountId: 'ACC-1001', toAccount: 'ACC-1001', amountCents: 100 } })).status()).toBe(422);
});

test('customer sees only own accounts and newest history first', async () => {  // bank-other-customer-account-visible, bank-history-wrong-order
  const api = await request.newContext({ baseURL: base });
  const auth = { Authorization: `Bearer ${await token(api, 'cust@example.test')}` };
  expect((await (await api.get('/api/bank/accounts', { headers: auth })).json()).items).toHaveLength(2);
  const h = await (await api.get('/api/bank/accounts/ACC-1001/transactions', { headers: auth })).json();
  expect(h.items[0].at.slice(0, 10)).toBe('2026-02-28');
});

test('confirmed transfer is in the audit log', async () => {               // fails on bank-audit-missing-entry
  const api = await request.newContext({ baseURL: base });
  const auth = { Authorization: `Bearer ${await token(api, 'cust@example.test')}` };
  const t = await (await api.post('/api/bank/transfers', { headers: auth, data: { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 1000 } })).json();
  await api.post(`/api/bank/transfers/${t.id}/confirm`, { headers: auth, data: {} });
  const aud = { Authorization: `Bearer ${await token(api, 'audit@example.test')}` };
  const log = await (await api.get('/api/bank/audit?action=transfer.confirm', { headers: aud })).json();
  expect(log.total).toBe(1);
});

test('UI: review, confirm, result', async ({ page }) => {                // fails on bank-confirm-skipped (no summary panel)
  await page.goto(`${base}/bank/login`);
  await page.getByLabel('Email').fill('cust@example.test');
  await page.getByLabel('Password').fill('Bank123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Transfer', exact: true }).click();
  await page.getByLabel('To', { exact: true }).selectOption('ACC-1002');
  await page.getByLabel('Amount').fill('25.50');
  await page.getByRole('button', { name: 'Review transfer' }).click();
  await expect(page.getByTestId('transfer-summary')).toHaveText('Send $25.50 from ACC-1001 to ACC-1002');
  await page.getByRole('button', { name: 'Confirm transfer' }).click();
  await expect(page.getByTestId('transfer-result')).toHaveText('Transfer completed');
});
```

Run a snippet against a mutant by adding the header `x-mutant: <id>` (for `request.newContext({ extraHTTPHeaders })`, or the browser context) and expect the assertion to fail.
