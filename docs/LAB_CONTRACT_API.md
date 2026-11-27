# Lab contract: Synthetic REST API (Stage 18)

Owner: practice-app agent. Code: `src/practice-app/labs/api-lab.ts`. Tests: `tests/practice-app/lab-api.test.ts`.
All data is synthetic and lives in memory. `POST /__reset` restores everything below. Servers bind `127.0.0.1` only (dev: `http://127.0.0.1:4320`).

## Conventions

- Base path: `/api/v1`. Bodies are JSON. Success and error responses have `content-type: application/json; charset=utf-8` (204 and 304 have no body).
- Every `/api/v1` response has an `X-Request-Id` header. If the request sends `X-Request-Id` (up to 64 letters, digits, `.`, `_`, `-`), the same value is echoed. Otherwise a UUID is made.
- Write requests (POST/PUT/PATCH) must send `Content-Type: application/json`. Other types give 415. A missing or non-object body gives 400 `INVALID_BODY`. Broken JSON gives 400 `INVALID_JSON`. Form and multipart bodies are not supported, and there is no upload or download endpoint in this API (use the file lab pages for that).
- Error body (always): `{ "error": string, "code": string }`, plus optional `fields` (object, field name to message) and `retryAfterSeconds` (429 only).
- Unknown path under `/api/v1`: 404 `{ "error": "Not found", "code": "NOT_FOUND" }`.
- Mutants are switched on per request with the header `x-mutant: <id>` (or the cookie `mutant=<id>`). Comma-separated ids are allowed.

## Authentication

Log in with the existing `POST /api/login` body `{ "email", "password" }` -> `200 { "token": string }` and a `session` cookie.

| Account | Password | Role |
|---|---|---|
| user@example.test | Password123! | user |
| admin@example.test | Admin123! | admin |

Send `Authorization: Bearer <token>`. The `session` cookie also works (so `APIRequestContext` can log in once and reuse the cookie). Tokens do not expire by time. They stop working after `POST /api/logout` or `POST /__reset`.

Missing, unknown or logged-out token on any ticket endpoint: `401 { "error": "Unauthorized", "code": "UNAUTHORIZED" }` with header `WWW-Authenticate: Bearer`.
Logged in but not allowed: `403 { "error": "Forbidden", "code": "FORBIDDEN" }`.
Decision: reading, changing or deleting another user's ticket is **403** (not 404). A ticket id that does not exist is **404** (checked first).
Admin can list (all owners), read, change and delete every ticket.

## Ticket shape (the JSON schema lessons can assert)

```json
{
  "type": "object",
  "required": ["id", "title", "status", "priority", "ownerEmail", "createdAt", "tags"],
  "additionalProperties": false,
  "properties": {
    "id": { "type": "integer" },
    "title": { "type": "string", "minLength": 3, "maxLength": 80 },
    "status": { "enum": ["open", "in_progress", "closed"] },
    "priority": { "enum": ["low", "medium", "high"] },
    "ownerEmail": { "type": "string" },
    "createdAt": { "type": "string", "format": "date-time (ISO 8601, UTC)" },
    "tags": { "type": "array", "items": { "type": "string", "minLength": 1, "maxLength": 20 }, "maxItems": 5 }
  }
}
```

List shape: `{ "items": Ticket[], "total": integer, "page": integer, "pageSize": integer }`.
Validation error shape: `{ "error": "Validation failed", "code": "VALIDATION_ERROR", "fields": { "<field>": "<message>" } }`.

## Seeded data (after startup and after every `POST /__reset`)

| id | owner | title | status | priority | tags | createdAt |
|---|---|---|---|---|---|---|
| 1001 | user | Cannot reset password | open | high | account, login | 2026-01-05T09:00:00.000Z |
| 1002 | user | Invoice shows wrong total | in_progress | medium | billing | 2026-01-06T09:00:00.000Z |
| 1003 | user | Update shipping address | closed | low | account | 2026-01-07T09:00:00.000Z |
| 1004 | user | Browser crashes on checkout | open | high | bug, checkout | 2026-01-08T09:00:00.000Z |
| 1005 | user | Request dark mode | open | low | feature | 2026-01-09T09:00:00.000Z |
| 1006 | user | Slow search results | in_progress | medium | performance | 2026-01-10T09:00:00.000Z |
| 2001 | admin | Quarterly access review | open | medium | audit | 2026-01-11T09:00:00.000Z |
| 2002 | admin | Rotate API keys | in_progress | high | security | 2026-01-12T09:00:00.000Z |
| 2003 | admin | Close old tickets | closed | low | housekeeping | 2026-01-13T09:00:00.000Z |

User sees 6 tickets (3 open, 2 in_progress, 1 closed; 2 high). Admin sees 9. Created tickets get ids 3001, 3002, ... (reset restarts at 3001). Learner tests should read the id from the response, not hard-code it. `createdAt` of new tickets is the server time.

## Endpoints

### Public and auth demos (no login)

| Method, path | Auth | Success | Failure |
|---|---|---|---|
| GET `/api/v1/public/status` | none | 200 `{ "status": "ok", "version": "1.0" }` | none |
| GET `/api/v1/auth-demo/api-key` | header `X-API-Key: academy-demo-key` | 200 `{ "ok": true, "method": "api-key" }` | 401 `INVALID_API_KEY` |
| GET `/api/v1/auth-demo/basic` | header `Authorization: Basic base64("demo:demo-pass")` (Playwright: `httpCredentials` or manual header) | 200 `{ "ok": true, "method": "basic", "user": "demo" }` | 401 `INVALID_CREDENTIALS`, header `WWW-Authenticate: Basic realm="academy"` |
| GET `/api/v1/rate-limited` | none | 200 `{ "ok": true, "call": n, "remaining": 5-n }` for calls 1 to 5 in a 30 second window; headers `X-RateLimit-Limit: 5`, `X-RateLimit-Remaining` | 6th call and later: 429 `{ "error": "Too many requests", "code": "RATE_LIMITED", "retryAfterSeconds": n }` with header `Retry-After: <seconds, at least 1>` and `X-RateLimit-Remaining: 0` |
| POST `/api/v1/rate-limited/reset` | none | 200 `{ "ok": true }` (counter back to 0). `POST /__reset` does this too | none |

The counter is global (not per user). It starts at the first call and a new window starts 30 seconds later. Call the reset first so tests do not depend on each other.

### Tickets (all need a token; see Authentication)

**GET `/api/v1/tickets`** -> 200 list shape. Users see only their own tickets. Admin sees all.
Query parameters (all optional):

| Param | Values | Default |
|---|---|---|
| page | whole number 1 or more | 1 |
| pageSize | whole number 1 to 50 | 10 |
| status | open, in_progress, closed | all |
| priority | low, medium, high | all |
| q | text; case-insensitive match in title or a tag | none |
| sort | createdAt, priority (low < medium < high) | createdAt |
| order | asc, desc | asc |

Ties are ordered by id ascending. `total` is the number of tickets that match the filters (before paging). A page past the end gives `items: []` and the real `total`. Headers: `X-Total-Count` (same as `total`) and `Link` with `rel="first"`, `"prev"` (when page > 1), `"next"` (when more pages), `"last"`, as paths like `</api/v1/tickets?page=2&pageSize=2>; rel="next"`. A bad parameter gives 400 `{ "error": "Invalid query", "code": "INVALID_QUERY", "fields": {...} }`.

**POST `/api/v1/tickets`** body `{ title (required), status?, priority?, tags? }`. Defaults: status `open`, priority `medium`, tags `[]`. Extra fields (such as `id`, `ownerEmail`) are ignored. The title is trimmed.
- 201 with the Ticket and header `Location: /api/v1/tickets/<id>`. The owner is the caller.
- 422 `VALIDATION_ERROR` with `fields` (title 3 to 80 characters after trimming; status and priority from the lists; tags at most 5 texts of 1 to 20 characters).
- 409 `DUPLICATE_TITLE` when the same owner already has a ticket with this title (case-insensitive). Different owners may share a title.
- 400 / 415 for body problems (see Conventions). 401 without token.
- Header `Idempotency-Key: <text>`: the first call creates (201). A replay with the same key by the same user returns **200** with the same ticket, adds header `Idempotent-Replayed: true`, and creates nothing. Without the header, repeating the same POST gives 409 (same title).

**GET `/api/v1/tickets/:id`** -> 200 Ticket with headers `ETag` (quoted text) and `Cache-Control: no-cache`. If `If-None-Match` equals the ETag: 304 with no body. The ETag changes when the ticket changes. 404 `TICKET_NOT_FOUND` (also for ids that are not numbers). 403 for another user's ticket (user role).

**PUT `/api/v1/tickets/:id`** full replace. Body must have `title`, `status`, `priority` and `tags`, or 422 lists the missing ones in `fields`. `id`, `ownerEmail` and `createdAt` stay. 200 with the Ticket. Sending the same PUT again gives 200 and the same result. 404, 403, 409, 400/415 as above.

**PATCH `/api/v1/tickets/:id`** partial update of any of `title`, `status`, `priority`, `tags`. Fields not sent stay as they are. An empty body `{}` gives 422 with `fields.body`. 200 with the Ticket. Same errors as PUT.

**DELETE `/api/v1/tickets/:id`** -> 204, no body. Deleting again gives **404** `TICKET_NOT_FOUND` (410 is not used). 403 for another user's ticket (user role). Admin may delete any ticket.

**POST `/api/v1/test-support/reset-my-tickets`** (cleanup helper, token needed, no body) -> 200 `{ "deleted": n }`. Deletes the tickets the caller created through the API (id 3001 and up). Seeded tickets stay. Other users' tickets stay. 401 without token.

## Demo page

`/lab-api-tickets.html` (linked from `/lab.html`). It uses the `session` cookie from the normal login page (`/login.html`) and calls the same API. It sends no token. If you are not signed in it says so and links to the sign in page. It shows up to 50 of your tickets.

| Element | How to find it |
|---|---|
| Signed-in text | `getByTestId('who')`: "Signed in as user@example.test" |
| Create form | `getByTestId('ticket-form')`; `getByLabel('Title')`; `getByLabel('Priority')` (options Low, Medium, High); `getByRole('button', { name: 'Create ticket' })` |
| Result message | `getByRole('status')` or `getByRole('alert')` inside the form section: "Ticket 3001 was created." or the field message (e.g. "Title must be 3 to 80 characters long") |
| Refresh | `getByRole('button', { name: 'Refresh list' })` |
| Count | `getByTestId('ticket-count')`: "6 tickets" |
| Table | `getByTestId('ticket-list')`, rows `getByTestId('ticket-row-<id>')` with cells id, title, status, priority |
| Delete | in a row: `getByRole('button', { name: 'Delete ticket <id>' })`; message "Ticket <id> was deleted." |

The count line also has `role="status"`; when you look for a message, use the section or test ids to avoid matching both.

## Mutants (planted defects)

Switch on with header `x-mutant: <id>`. Each is caught by a normal assertion on the healthy contract above.

| Id | Symptom | Assertion that catches it |
|---|---|---|
| api-list-ignores-page | `page=2` returns page 1 items | `items` ids for `pageSize=2&page=2` equal `[1003, 1004]` |
| api-create-returns-200 | POST answers 200 | `expect(status).toBe(201)` |
| api-create-missing-location | no `Location` header | header `location` equals `/api/v1/tickets/<id>` |
| api-validation-missing | empty title accepted (201) | POST `{ title: '' }` gives 422 |
| api-foreign-ticket-readable | user reads ticket 2001 (200) | GET 2001 as user gives 403 |
| api-delete-not-deleted | DELETE 204 but ticket remains | GET after DELETE gives 404 |
| api-delete-foreign-allowed | user deletes admin ticket 2003 (204) | DELETE 2003 as user gives 403 |
| api-patch-overwrites | PATCH `{status}` resets priority and tags | after PATCH, priority is still `high` and tags unchanged (ticket 1001) |
| api-unauth-allowed | no token is accepted as the user | GET without token gives 401 |
| api-wrong-total | `total` is one too high | `total` is 6 for the user |
| api-status-filter-ignored | `status=closed` returns every status | every returned item has status `closed` |
| api-error-shape-changed | errors use `message` not `error` | 404 body equals `{ error: 'Ticket not found', code: 'TICKET_NOT_FOUND' }` |
| api-slow | list takes 1.5 seconds | request time is under 1000 ms (or a test timeout) |
| api-rate-limit-missing | 6th call is not 429 | 6th call to `/rate-limited` gives 429 |

Mutants change only the `/api/v1` behaviour named above. The existing core endpoints (login, products and so on) are not changed by these ids. Reset (`POST /__reset`) before each test that counts calls or created tickets.

## Stage 18 subtopic -> endpoints to practise

| Topic | Subtopics | Practise on |
|---|---|---|
| s18-http-api-foundations | What an API is, REST resources, request/response lifecycle, methods, status codes, headers/path/query/body, JSON, Content-Type/Accept, cookies and tokens, authn vs authz, safe methods and idempotency, API docs and contract | `GET /public/status`, the whole `/tickets` resource (GET, POST, PUT, PATCH, DELETE), `Content-Type` and 415 on POST, `X-Request-Id`, `session` cookie from `/api/login`, repeat PUT/DELETE versus repeat POST, this document as the contract |
| s18-apirequestcontext | request fixture, `newContext`, five methods, baseURL, params, headers, auth, JSON body, form/multipart, status/headers/body, dispose, config and helpers | `/tickets` with `params: { status, pageSize }`, `data: {...}`, `extraHTTPHeaders`, `/api/login` then reuse cookie; `X-Request-Id` echo; form/multipart: send a form and see the 415 error (the API does not accept it, so the lesson shows what a rejected body looks like); upload/download not offered |
| s18-api-assertions-validation | status/response, fields/types/nested JSON, arrays, headers, content type, schema, created ids, error bodies, pagination/sorting/filtering, business rules, negative and boundary | Ticket schema above; `Location` and id from POST; `Link`, `X-Total-Count`, `total` with `page`/`pageSize`/`sort`/`order`/`status`/`priority`/`q`; 400 `INVALID_QUERY`; 422 and 409 on POST; title length 2/3/80/81; 304 with ETag; business rule: duplicate title per owner, users see only own tickets, 404 before 403 |
| s18-api-auth-authz | basic, bearer, API key, cookie; token reuse and expiry; invalid tokens; 401 vs 403; roles; synthetic credentials | Bearer from `/api/login`; `GET /auth-demo/basic`; `GET /auth-demo/api-key`; cookie session; token dead after `/api/logout`; garbage token gives 401; user on `/tickets/2001` gives 403; admin gives 200; user deleting 2003 gives 403; 401/403 matrix over GET/PATCH/DELETE for none, user, admin. There is no time-based expiry: use logout to show a dead token |
| s18-api-data-workflows | CRUD, chaining ids, setup/teardown, unique data, order independence, fixtures, duplicate submission, upload/download, mocking | POST then GET then PATCH then PUT then DELETE then GET 404; unique titles such as `Test <timestamp>`; `afterEach` DELETE or `POST /test-support/reset-my-tickets`; `POST /__reset`; `Idempotency-Key` replay and 409 on repeat title; rate limiting with `/rate-limited` and `/rate-limited/reset`. Upload/download: not offered here (see file lab). Mocking: see the Network lab |
| s18-api-ui-integration | create via API verify in UI, API login then browser state, verify UI via API, API preconditions and cleanup, when to test the UI, separation of duties | `/lab-api-tickets.html` (testids above): log in with `request`, copy cookies via `request.storageState()` into `browser.newContext({ storageState })`, create via `POST /tickets` then see `ticket-row-<id>` in the page; create in the form then `GET /tickets?q=...`; delete in the UI then expect 404 from API; cleanup with `reset-my-tickets` |
| s18-api-projects | registration/login, catalogue/search, cart/order, banking, CRM, insurance | Existing API (do not change): `POST /api/signup`, `/api/login`, `GET /api/products` (search), `/api/cart`, `/api/orders`. CRM-style CRUD: `/api/v1/tickets` serves as the CRUD project. Banking and insurance APIs do not exist: depth-mark them (no endpoint is offered) |

## Limits

- State is in memory and shared by all tests on one server. Run API tests one at a time against one app, or reset first.
- Tokens never expire by time. There is no refresh token.
- Basic auth and API key use fixed demo values (`demo:demo-pass`, `academy-demo-key`), not the user accounts.
- No upload, download, multipart or form-encoded endpoints. No banking or insurance API.
