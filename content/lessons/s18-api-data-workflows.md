> **Mission:** By the end you can chain API calls with returned ids, keep tests independent, and clean up the data your tests make.

**Time:** about 20 minutes. **Needs:** `s18-api-auth-authz`.

## Hook

Two tests create a ticket called `Weekly report`. Alone, each test passes. Together, the second one fails with 409. Nobody changed the code. The first test left its ticket behind. Tests that leave data behind are like people who leave dishes in a shared kitchen. Soon nobody can cook. This lesson shows how to keep the kitchen clean.

## Code you will see

| Code | Plain meaning |
|---|---|
| `const { id } = await res.json();` | take the `id` field out of the answer |
| `` `/api/v1/tickets/${id}` `` | build an address with the id inside |
| `test.beforeEach(async ({ request }) => { ... })` | code that runs before every test |
| `test.afterEach(async ({ request }) => { ... })` | code that runs after every test, even a failed one |

## Concept 1: A CRUD workflow and chaining ids

**CRUD** stands for Create, Read, Update, Delete. A **workflow** test follows one resource through all of them. Each call uses the id from an earlier answer. That is **chaining**.

```diagram
  POST /tickets        -> 201, id = 3001
  GET  /tickets/3001   -> 200
  PATCH /tickets/3001  -> 200  (only status changes)
  PUT  /tickets/3001   -> 200  (whole ticket replaced)
  DELETE /tickets/3001 -> 204  (no body)
  GET  /tickets/3001   -> 404  (it is gone)
```

The id is never typed by hand. You write `const { id } = await created.json();` and use `id` after that.

Why check each step? The two update methods differ:

- `PATCH` changes only the fields you send. Others must stay.
- `PUT` replaces the whole ticket. You must send `title`, `status`, `priority` and `tags`.

The last step is the most important one. A DELETE that answers 204 but keeps the ticket is a real bug. Only a GET after the delete shows it. A deleted ticket answers `404`. This API never uses `410`, and deleting twice also gives 404.

> **Analogy:** A CRUD test is a library book trip. You borrow the book (create) and read it. You write a note in the margin (patch) and swap it for a new copy (put). You return it (delete), and then you check the shelf is empty.

{{check:s18-api-data-workflows-quiz:q1}}

{{exercise:s18-api-data-workflows-chain}}

In plain English: take the id from the first answer and use it in every next call. After a delete, read again.

## Concept 2: Setup, cleanup, unique data and independence

Each test must work **alone** and in **any order**. Three habits help:

1. **Fresh start.** Call `POST /__reset` before a group of tests. It brings the practice API back to its first state.
2. **Unique data.** Give every test its own title, like `Test ${Date.now()}`. Two tests can then never meet in the same title.
3. **Cleanup.** Remove what you made. Use `afterEach`, because it runs after a failed test as well. The API has a helper:

```js
test.afterEach(async ({ request }) => {
  await request.post('/api/v1/test-support/reset-my-tickets'); // answers { "deleted": 1 }
});
```

The helper deletes only the tickets you created through the API. The seeded tickets (1001 to 2003) stay.

In a real project a cleanup helper like this may not exist. Then you delete each ticket by id at the end of the test. Save the id when you create it.

> **Common mistake:** A test that only passes when another test ran first. If you run it alone or in a different order, it fails. Never let one test prepare data for another.

{{check:s18-api-data-workflows-quiz:q2}}

## Debug mission

Two tests create the same ticket. The second one fails with 409. Fill in the cleanup.

{{exercise:s18-api-data-workflows-cleanup}}

Why it failed: the first test left a ticket called `Weekly report`. Titles must be unique for one owner. A cleanup in `afterEach` removes it.

## Concept 3: Fixtures, environment config, files and mocks

Many tests need the same setup: a login. Instead of copying the lines, put them in a **fixture**. A fixture is a ready-made tool that you give to tests.

```js
import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  loggedIn: async ({ request }, use) => {
    await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    await use(request);                                              // the test runs here
    await request.post('/api/v1/test-support/reset-my-tickets');     // cleanup runs after
  },
});
```

A test then asks for `loggedIn` and gets a request that is already logged in, with cleanup built in.

**Environment config** means that the address and the accounts are not typed in tests. They come from `playwright.config` (`use: { baseURL }`) or from environment variables. The same test then runs against a test server or a local one.

Two things in the subtopic list this API does not offer:

- **Upload and download.** The ticket API has no file endpoint and no multipart body. A test cannot upload or download a file through it. A form or multipart body gets status `415`. The practice app keeps files out of this API on purpose. Files are practised in the browser, in the lesson `s08-file-operations`, on the Files lab page.
- **Mocking an API.** Mocking replaces a real answer with a made-up one. That is the topic of the Network lab, a later stage. Mocking is for the browser side, where you control what the page receives. The lesson `s19-routing-core` teaches `page.route` and `route.fulfill`. A test of the real API does not mock. It talks to the real API.

So this lesson practises these two ideas only by explaining them. The exercises run on the real ticket API.

{{check:s18-api-data-workflows-quiz:q3}}

{{check:s18-api-data-workflows-quiz:q-gap1}}

{{check:s18-api-data-workflows-quiz:q-gap2}}

In plain English: a fixture shares setup and cleanup. Config keeps addresses out of tests.

## Concept 4: Duplicate submissions and rate limits

A user can click "Pay" twice. A program can retry a request after a timeout. Both send the **same request twice**. The API must not create two things.

Two ways to protect:

- **A rule on the data.** The same owner cannot create the same title twice. The second POST answers `409 DUPLICATE_TITLE`.
- **An idempotency key.** The client sends `Idempotency-Key: pay-42`. The first call creates the ticket and answers `201`. A replay with the same key answers `200` with the same ticket and the header `Idempotent-Replayed: true`. Nothing new is created.

A **rate limit** protects the server from too many calls. This API allows 5 calls in 30 seconds on one route. The 6th call answers `429 Too Many Requests`, with a `Retry-After` header that says how many seconds to wait. Call `POST /api/v1/rate-limited/reset` before the test so that it starts at zero.

> **Common mistake:** A rate limit test that does not reset the counter. It then passes or fails depending on what ran before.

{{check:s18-api-data-workflows-quiz:q4}}

## Boss challenge

Test a double submission and the rate limit. Fill in the four status codes.

{{exercise:s18-api-data-workflows-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you keep API tests independent?" A good answer says: each test creates its own data with unique values, uses ids from responses, cleans up in `afterEach`, and never depends on test order. Add that you reset the environment when the system offers a reset.

## What you just unlocked

You can run a full CRUD chain, clean up after yourself, share a login fixture, and test duplicates and rate limits. Next you will mix the API and the browser in one test.
