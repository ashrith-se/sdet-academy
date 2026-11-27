# Lab contract: Practice Insurance (Project 8)

Owner: practice-app agent. Code: `src/practice-app/labs/insurance-lab.ts` (helpers: `project-common.ts`). Tests: `tests/practice-app/lab-insurance.test.ts`.
Synthetic data and FAKE money only. State is in memory. `POST /__reset` restores everything below (and logs everyone out). Servers bind `127.0.0.1` only (dev: `http://127.0.0.1:4320`). No external network.
The upload is a DUMMY: the browser sends only the file name and size as JSON. The file content is never sent and never stored.

## Conventions

- Money is whole cents (`premiumCents`, `coverCents`, `amountCents`). Pages show dollars.
- Base path of the API: `/api/insurance`. Error body: `{ "error": string, "code": string }` plus optional `fields`. Codes: 401 not logged in, 403 wrong role or somebody else's data, 404 not found, 409 state conflict, 422 bad input, 400 bad query or broken JSON.
- Mutants: header `x-mutant: <id>` or cookie `mutant=<id>`.
- Clock: a counter. The first timestamp after a reset is `2026-03-02T09:00:00.000Z`, then +1 second per stamp. "Today" for the age rule is fixed at `2026-03-02`. Seeded entries have fixed times.
- Id counters after reset: policies `POL-3001...`, documents `DOC-1002...`, claims `CLM-3001...`.

## Accounts for login

| Email | Password | Role |
|---|---|---|
| pat@example.test | Policy123! | customer (Pat Policyholder) |
| lee@example.test | Policy123! | customer (Lee Second) |
| adjuster@example.test | Adjust123! | adjuster |

Login: `POST /api/insurance/login` `{ email, password }` -> `200 { token, email, name, role }` and cookie `ins_session`. Wrong data: 401 `INVALID_CREDENTIALS`. Use `Authorization: Bearer <token>` or the cookie. `POST /logout`, `GET /me`.

## Seed data

| Item | Value |
|---|---|
| POL-1001 | pat, home, active, premium 12000, cover 5000000, 2026-01-01 to 2027-01-01 |
| POL-2001 | lee, auto, active, premium 8000, cover 2000000, 2026-01-15 to 2027-01-15 |
| DOC-1001 | pat, `window-photo.png`, 20480 bytes |
| CLM-1001 | pat, POL-1001, damage, 25000, status `submitted`, document DOC-1001 |
| CLM-2001 | lee, POL-2001, theft, 90000, status `in-review` |
| Audit | 5 seeded entries (2 `policy.created`, 2 `claim.submitted`, 1 `claim.status_changed` of CLM-2001 by the adjuster) |

Products: `home` premium 12000 cover 5000000; `auto` 8000 / 2000000; `travel` 1500 / 500000. People aged 50 or more pay a 25 percent loading (home 15000).

## Rules

- Age rule: 18 to 70 years old, both ends included, counted on 2026-03-02. Born 2008-03-02 is exactly 18 (valid). Born 2008-03-03 is 17 (invalid). Born 1955-03-03 is exactly 70 (valid). Born 1955-03-02 is 71 (invalid).
- Upload: extension `.pdf` or `.png` (any letter case), size 1 to 102400 bytes, no `/` or `\` in the name.
- Claim: amount from 1 cent up to the policy cover. Description 10 to 500 characters. Type `damage`, `theft` or `medical`.
- Claim status flow: `submitted` -> `in-review` -> `approved` or `rejected`. Approved and rejected are final. Only the adjuster may change the status.

## Pages

Banner "Practice app: synthetic data and fake money only." Data pages set `body[data-lab-ready="true"]`. Not logged in: redirect to `/insurance/login`. `/insurance` redirects to the login. Header: `nav[aria-label="Main"]`, `data-testid="current-user"`, `Log out` button.

| URL | Role | What it has |
|---|---|---|
| `/insurance/login` | all | `getByLabel('Email')`, `getByLabel('Password')`, button `Sign in`, error `data-testid="login-error"`. Customer goes to `/insurance/policy`, adjuster to `/insurance/claims`. |
| `/insurance/apply` | customer | Onboarding form: `Full name`, `Date of birth` (date input, fill `1990-04-15`), `Email`, `Product` (select: home, auto, travel), button `Start policy`. Field messages are `p.field-error[role=alert]` with ids `err-fullName`, `err-dateOfBirth`, `err-email`, `err-product`, for example "You must be 18 to 70 years old". Success `data-testid="apply-status"` with `new-policy-number` and link `View policy`. |
| `/insurance/policy?id=POL-1001` | customer, adjuster | Policy picker `getByLabel('Policy')`. Details: `policy-number`, `policy-holder`, `policy-product`, `policy-status`, `policy-premium` ("$120.00"), `policy-cover`, `policy-start`, `policy-end` (all `data-testid`). |
| `/insurance/documents` | customer | `getByLabel('Choose a file')` (file input, `accept=".pdf,.png"`), button `Upload document`. `upload-status` ("Uploaded receipt.pdf (2048 bytes)"), `upload-error`, table `Documents` with rows `doc-row`. The page does not check the file type itself, the server does. |
| `/insurance/claims/new` | customer | `Policy`, `Claim type`, `Amount` (text like `250.00`), `Description`, `Linked document`, button `Submit claim`. Field errors `err-policyId`, `err-type`, `err-amountCents`, `err-description`, `err-documentId`. Result `claim-result` with `new-claim-id` and link `Track this claim`. |
| `/insurance/claims` | customer, adjuster | Table `Claims`, rows `claim-row` with link to the claim, `claim-status`. Customer sees own claims and a link "Submit a new claim". |
| `/insurance/claims/:id` | owner, adjuster | `claim-id`, `claim-amount`, `claim-status`, history table `Claim history` (rows `history-row`: time, actor, action, change, note). Adjuster only: section "Change status" with `getByLabel('New status')`, `getByLabel('Note')`, button `Update status`, error `status-error`. Other customer's claim: `claim-error` "Forbidden". |
| `/insurance/audit` | adjuster | `audit-total`, rows `audit-row`, `page-info`, buttons `Previous page` / `Next page`. Customer sees `access-denied`. |

## REST endpoints

| Method, path | Who | Success | Failure |
|---|---|---|---|
| POST `/policies` `{ fullName, dateOfBirth, email, product }` | customer | 201 `{ id, holderName, holderEmail, product, status: "active", premiumCents, coverCents, startDate, endDate }` (end = start + 1 year) | 403 adjuster; 422 `VALIDATION_ERROR` with `fields` (`fullName`, `email`, `dateOfBirth`, `product`) |
| GET `/policies` | any | 200 `{ items }` (own; adjuster all) | 401 |
| GET `/policies/:id` | owner, adjuster | 200 policy | 404 `POLICY_NOT_FOUND`; 403 |
| POST `/documents` `{ fileName, sizeBytes }` | customer | 201 `{ id, fileName, sizeBytes, uploadedAt }` | 422 `UNSUPPORTED_FILE_TYPE`, 422 `FILE_TOO_LARGE`, 422 `VALIDATION_ERROR`; 403 adjuster |
| GET `/documents` | customer | 200 `{ items }` (own) | 403 adjuster |
| POST `/claims` `{ policyId, type, amountCents, description, documentId? }` | customer | 201 claim `{ id, policyId, type, amountCents, description, documentId, status: "submitted", ownerEmail, createdAt, updatedAt }` | 422 `VALIDATION_ERROR`; 422 `CLAIM_OVER_COVER`; 422 unknown or foreign `documentId`; 404 unknown policy; 403 not your policy or adjuster; 409 `POLICY_NOT_ACTIVE` |
| GET `/claims?status=` | any | 200 `{ items, total }` (own; adjuster all) | 400 `INVALID_QUERY` |
| GET `/claims/:id` | owner, adjuster | 200 claim | 404 `CLAIM_NOT_FOUND`; 403 |
| GET `/claims/:id/history` | owner, adjuster | 200 `{ items: [{ id, at, actor, action, claimId, from, to, note }] }` oldest first | 404; 403 |
| PATCH `/claims/:id/status` `{ status, note? }` | adjuster | 200 claim | 403 customer; 404; 422 unknown status or note over 200 characters; 409 `INVALID_TRANSITION` (`allowed` lists what is possible) |
| GET `/audit?page=1&pageSize=10` | adjuster | 200 `{ items, total, page, pageSize }`, oldest first. Actions: `policy.created`, `document.uploaded`, `claim.submitted`, `claim.status_changed`. | 403 customer; 400 `INVALID_QUERY` |

## Mutants

| Id | Defect | Healthy behaviour to assert |
|---|---|---|
| `ins-age-rule-off-by-one` | Exactly 18 and exactly 70 are rejected | Born 2008-03-02 and 1955-03-03 are accepted (201) |
| `ins-upload-accepts-exe` | `.exe` accepted | `setup.exe` gives 422 `UNSUPPORTED_FILE_TYPE` |
| `ins-upload-accepts-large-file` | Files over 100 KB accepted | 102401 bytes gives 422 `FILE_TOO_LARGE` |
| `ins-claim-over-cover-accepted` | Claim above cover accepted | Over the cover gives 422 `CLAIM_OVER_COVER` |
| `ins-status-skips-review` | submitted -> approved allowed | 409 `INVALID_TRANSITION` |
| `ins-audit-missing-actor` | Status-change entries have `actor: null` | Actor is the adjuster email |
| `ins-customer-can-approve` | Customer can change a claim status | Customer gets 403 |
| `ins-policy-premium-wrong` | Age loading goes to people under 50, not 50 and over | Born 1996-01-01 pays 12000 (home); born 1966-01-01 pays 15000 |
| `ins-claim-visible-to-other-customer` | Customer lists and reads other customers' claims | pat sees only `CLM-1001`; `GET /claims/CLM-2001` gives 403 |

## Playwright snippets (healthy passes, the named mutant fails)

```ts
import { test, expect, request } from '@playwright/test';
const base = 'http://127.0.0.1:4320';

async function token(api, email, password) {
  const r = await api.post('/api/insurance/login', { data: { email, password } });
  return { Authorization: `Bearer ${(await r.json()).token}` };
}

test('age rule includes 18 and 70', async () => {                        // fails on ins-age-rule-off-by-one
  const api = await request.newContext({ baseURL: base });
  const h = await token(api, 'pat@example.test', 'Policy123!');
  for (const dob of ['2008-03-02', '1955-03-03']) {
    const r = await api.post('/api/insurance/policies', { headers: h, data: { fullName: 'Test Person', dateOfBirth: dob, email: 't@example.test', product: 'home' } });
    expect(r.status()).toBe(201);
  }
});

test('premium: 12000 under 50, 15000 from 50', async () => {              // fails on ins-policy-premium-wrong
  const api = await request.newContext({ baseURL: base });
  const h = await token(api, 'pat@example.test', 'Policy123!');
  const mk = async (dob: string) => (await (await api.post('/api/insurance/policies', { headers: h, data: { fullName: 'Test Person', dateOfBirth: dob, email: 't@example.test', product: 'home' } })).json()).premiumCents;
  expect(await mk('1996-01-01')).toBe(12000);
  expect(await mk('1966-01-01')).toBe(15000);
});

test('upload rules and claim cover', async () => {                       // ins-upload-accepts-exe, ins-upload-accepts-large-file, ins-claim-over-cover-accepted
  const api = await request.newContext({ baseURL: base });
  const h = await token(api, 'pat@example.test', 'Policy123!');
  expect((await api.post('/api/insurance/documents', { headers: h, data: { fileName: 'setup.exe', sizeBytes: 100 } })).status()).toBe(422);
  expect((await api.post('/api/insurance/documents', { headers: h, data: { fileName: 'big.pdf', sizeBytes: 102401 } })).status()).toBe(422);
  const over = await api.post('/api/insurance/claims', { headers: h, data: { policyId: 'POL-1001', type: 'damage', amountCents: 5000001, description: 'Water damage in the kitchen' } });
  expect(over.status()).toBe(422);
});

test('workflow: review first, adjuster only, audit has the actor', async () => {  // ins-status-skips-review, ins-customer-can-approve, ins-audit-missing-actor
  const api = await request.newContext({ baseURL: base });
  const adj = await token(api, 'adjuster@example.test', 'Adjust123!');
  const cust = await token(api, 'pat@example.test', 'Policy123!');
  expect((await api.patch('/api/insurance/claims/CLM-1001/status', { headers: adj, data: { status: 'approved' } })).status()).toBe(409);
  expect((await api.patch('/api/insurance/claims/CLM-1001/status', { headers: cust, data: { status: 'in-review' } })).status()).toBe(403);
  await api.patch('/api/insurance/claims/CLM-1001/status', { headers: adj, data: { status: 'in-review' } });
  const h = await (await api.get('/api/insurance/claims/CLM-1001/history', { headers: adj })).json();
  expect(h.items.at(-1).actor).toBe('adjuster@example.test');
});

test('claims of other customers stay private', async () => {              // fails on ins-claim-visible-to-other-customer
  const api = await request.newContext({ baseURL: base });
  const h = await token(api, 'pat@example.test', 'Policy123!');
  expect((await (await api.get('/api/insurance/claims', { headers: h })).json()).items.map((c) => c.id)).toEqual(['CLM-1001']);
  expect((await api.get('/api/insurance/claims/CLM-2001', { headers: h })).status()).toBe(403);
});

test('UI: dummy upload rejects an exe', async ({ page }) => {             // fails on ins-upload-accepts-exe
  await page.goto(`${base}/insurance/login`);
  await page.getByLabel('Email').fill('pat@example.test');
  await page.getByLabel('Password').fill('Policy123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.goto(`${base}/insurance/documents`);
  await page.getByLabel('Choose a file').setInputFiles({ name: 'setup.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') });
  await page.getByRole('button', { name: 'Upload document' }).click();
  await expect(page.getByTestId('upload-error')).toHaveText('Only .pdf and .png files are accepted');
});
```

Run a snippet against a mutant by adding the header `x-mutant: <id>` (`extraHTTPHeaders`) and expect the assertion to fail.
