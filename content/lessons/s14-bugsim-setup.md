> **Mission:** By the end you can find and fix four setup defects. They are a wrong timeout, a wrong fixture scope, shared data and a wrong API request.

**Time:** about 20 minutes. **Needs:** `s14-bugsim-code`.

## Hook

In part 1 the defects lived inside single lines of test code. Part 2 defects live in the setup around the tests: the time limits, the data and the API calls.

These defects are harder to see. Each test looks fine alone. The problem appears when tests run together, or on a slow day, or after someone changes the server.

```diagram
   Part 1 (done)                  Part 2 (this lesson)
   1. missing await               5. wrong timeout
   2. incorrect locator           6. wrong fixture scope
   3. weak assertion              7. shared data in parallel
   4. fixed sleep                 8. wrong API endpoint or payload
```

## Code you will see

| You will see | It means |
|---|---|
| `const TIMEOUT_MS = 4000;` | a number of milliseconds (1000 ms is 1 second) |
| `'test'` and `'worker'` | two words for how long a fixture lives |
| `[await login(base), await login(base)]` | a list made of two separate logins |
| `JSON.stringify({ productId: 1, qty: 1 })` | turns an object into text for a request |

## Defect 5: wrong timeout

**Clue:** a test fails with "timeout exceeded" only on slow machines, or a broken test takes ten minutes to fail.

**Cause:** the timeout does not fit the real time. A **timeout** is the longest time a test waits before it gives up.

- Too short: the test fails although nothing is wrong.
- Too long: a broken test wastes minutes before it reports a problem.

Playwright has several timeouts. The test timeout limits the whole test. The `expect` timeout limits one check. The `actionTimeout` limits one click or fill. In this academy the test limit is 20 seconds and the check limit is 5 seconds.

**Fix:** measure the normal time. Then choose a limit that is a few times larger. If the real time is too slow for the requirement, that is a product problem. Do not hide it with a huge timeout.

In plain English: choose a timeout from facts, not from hope.

{{check:s14-bugsim-setup-quiz:q1}}

{{exercise:s14-bugsim-setup-wrong-timeout}}

## Defect 6: wrong fixture scope

**Clue:** the first test passes. A later test fails because there is data from an earlier test.

**Cause:** a **fixture** is something a test needs before it starts, such as a logged-in session. Its **scope** says how long it lives. With scope `worker`, one fixture serves many tests. With scope `test`, each test gets a new one.

```diagram
  scope: 'worker'     setup -----------------------------> shared by test 1, test 2
  scope: 'test'       setup -> test 1      setup -> test 2     (fresh each time)
```

A shared fixture is faster, but whatever test 1 changed is still there for test 2.

**Fix:** if the fixture holds data that tests change (a cart, a user record), use scope `test`. Use scope `worker` only for things that tests do not change, such as a read-only configuration.

> **Analogy:** a shared pen is fine. A shared notebook that everyone writes in gets messy.

In plain English: fixtures that tests change must be new for each test.

{{check:s14-bugsim-setup-quiz:q2}}

## Debug mission

Two tests each add one item. The second test sees a count of 2. The starter is a small model of Playwright fixture scope, with real shop calls.

{{exercise:s14-bugsim-setup-fixture-scope}}

Root cause: scope `worker` made one session for both tests. Both tests used the same cart. Scope `test` gives each test its own session and its own empty cart.

## Defect 7: shared data in parallel tests

**Clue:** tests pass when run one at a time. They fail when run together, and which test fails changes from run to run.

**Cause:** **parallel** tests run at the same time. If two tests use the same user, the same cart or the same record, they change each other's data. The result depends on who is faster.

Run `npx playwright test --workers=1`. If the failures disappear, shared data is the likely cause.

**Fix:** give each test its own data: its own user, its own cart, its own record. Make the data inside the test or fixture, and clean it up after.

In plain English: tests that run at the same time must not share anything that changes.

{{check:s14-bugsim-setup-quiz:q3}}

{{exercise:s14-bugsim-setup-shared-data}}

Root cause: one login was given to both workers. The shop keeps one cart for each login, so both added to the same cart. Two logins give two carts.

## Defect 8: wrong API endpoint or payload

**Clue:** a status `404` (not found), `400` (bad request) or `401` (not allowed), or a body that does not have the field you expect.

**Cause:** the test calls an address that does not exist, or sends a body with the wrong names. The practice shop cart wants `POST /api/cart` with `{ productId, qty }`. A test that sends `POST /api/carts` with `{ id, quantity }` gets a 404.

| Status | Usual meaning |
|---|---|
| 404 | the address is wrong |
| 400 | the body is wrong |
| 401 | you are not logged in |
| 403 | you are logged in but not allowed |

**Fix:** read the real API description or watch the real request in the Network tab. Copy the address, the method and the field names exactly.

In plain English: the status code tells you which part of the request is wrong.

{{check:s14-bugsim-setup-quiz:q4}}

## Boss challenge

A robot gets status 404 when it adds an item to the cart. Fix the request.

{{exercise:s14-bugsim-setup-wrong-api}}

## Check yourself

{{check:s14-bugsim-setup-quiz:q5}}

> **Interview connection:** "Tests pass alone but fail in parallel. Why?" A strong answer: "They share data. I run with one worker to confirm. Then I give each test its own user and data, or use a fixture with test scope. I also check fixture scopes and cleanup." Add that you never fix this with a sleep or a retry.

## What you just unlocked

You now know eight defects and the clue for each one. You can find the cause of most flaky and broken tests. Next you learn about reporters: the files and pages where test results are stored.
