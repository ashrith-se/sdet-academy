> **Mission:** By the end you can write checks that wait for a slow page and use `expect.poll`. You can also keep going after a failure with soft checks and add a clear message.

**Time:** about 18 minutes. **Needs:** the lesson "Assertions 1: what to check, and how strong a check should be".

## Hook

A test passes on your laptop and fails on the build server. The page is the same. The only change: the server is a little slower. The test read a number once and did not wait for the page to finish.

Pages are not instant. A good check waits for the right answer, but only for a short time.

## Code you will see

| You see | It means |
|---|---|
| `await expect(locator).toHaveCount(3)` | A check that looks again and again until it is true, or time is up. |
| `expect(await x).toBe(3)` | A check that reads `x` one time. It does not look again. |
| `expect.soft(...)` | A check that does not stop the test when it fails. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: checks that retry

Open `/report.html` and press **Load report**. A spinner shows for about a second. Then a table with three rows appears. This is **eventual consistency**: the page becomes right after a short delay, not at once.

```diagram
   click ----> spinner ........ (1.2 s) ........ table with 3 rows
   t=0 s                                           t=1.2 s

   expect(await rows.count()).toBe(3)    reads at t=0   -> 0   FAIL
   await expect(rows).toHaveCount(3)     looks again    -> 3   PASS
```

An assertion on a locator or a page is called **web-first**. It looks at the page, and if the answer is wrong it looks again. It keeps trying until it passes or the time limit ends. The default limit is 5 seconds. Here is the good version:

```js
await expect(rows).toHaveCount(3);                    // waits up to 5 seconds
await expect(rows).toHaveCount(3, { timeout: 8000 }); // waits up to 8 seconds
```

The bad version reads once:

```js
expect(await rows.count()).toBe(3);   // count() runs one time, then expect compares
```

> **Analogy:** Checking whether a kettle has boiled. A web-first check looks at the kettle every moment. The bad version looks once and walks away.

> **Common mistake:** Reading a value with `await` first and then using `expect` on the plain value. The retry is lost.

In plain English: give `expect` the locator, not a value you already read.

{{check:s07-assertions-retry-soft-quiz:q1}}

{{check:s07-assertions-retry-soft-quiz:q2}}

### Quick win

Answer four questions in code. One answer is a number.

{{exercise:s07-assertions-retry-soft-quickwin}}

## Concept 2: poll and toPass

Sometimes the value does not come from a locator. It may come from a request to the server. For that, Playwright has two tools that add the retry.

**`expect.poll`** calls your function again and again until its result matches:

```js
await expect.poll(async () => {
  const res = await request.get('/api/products');
  return (await res.json()).total;
}).toBe(24);
```

**`toPass`** retries a whole block of steps and checks until none of them throws:

```js
await expect(async () => {
  const res = await request.get('/api/products');
  expect(res.status()).toBe(200);
}).toPass({ timeout: 8000 });
```

Use these tools for values outside the page, such as an API or a background job. For things you see on the page, a normal web-first check is simpler.

> **Analogy:** A delivery. You do not ask once "has it arrived?". You check the door every few minutes until it has, or until you give up.

In plain English: `poll` repeats a value. `toPass` repeats a block.

{{check:s07-assertions-retry-soft-quiz:q3}}

## Concept 3: soft checks and clear messages

A normal check **stops** the test at the first failure. A **soft** check records the failure and keeps going. At the end the test still fails, and it lists every problem.

```js
await expect.soft(errors.filter({ hasText: 'Name is required' })).toBeVisible();
await expect.soft(errors.filter({ hasText: 'Enter a valid email' })).toBeVisible();
```

Use soft checks when facts are **independent**. The three error messages of the sign-up form are a good example. Do not use them for a step that the next steps depend on. If the login failed, there is no point in going on.

You can add your own message in the second place. It shows in the failure report:

```js
await expect(page.getByRole('status'), 'Welcome message after login').toHaveText('Welcome, user@example.test');
```

Without the message the report says which assertion failed. With the message the report also says what the check was for. This helps the person who reads the report at midnight.

```diagram
   normal expect   fail -> stop here
   expect.soft     fail -> note it -> next check -> next check -> report all
```

> **Analogy:** A teacher who marks a whole exam. A normal check stops at the first wrong answer. A soft check marks all answers and gives you the full list.

In plain English: soft checks collect problems. Messages explain them.

{{check:s07-assertions-retry-soft-quiz:q4}}

{{check:s07-assertions-retry-soft-quiz:q5}}

## Debug mission

The test reads the number of report rows once and fails. The rows are on the page a moment later. Fix the check.

{{exercise:s07-assertions-retry-soft-debug}}

The reason: `rows.count()` ran once, while the report was still loading. A web-first check on the locator looks again until the rows are there.

## Mini boss

Send the sign-up form empty. Check all three errors with soft checks and clear messages.

{{exercise:s07-assertions-retry-soft-boss}}

## Check yourself

{{check:s07-assertions-retry-soft-quiz:q6}}

> **Interview connection:** "What is the difference between `expect(locator).toHaveText` and `expect(await locator.innerText()).toBe`?" A good answer: the first is web-first and retries until the timeout, so it handles slow pages. The second reads once, so it is a common cause of flaky tests.

## What you just unlocked

You can now write checks that cope with slow pages and report problems clearly. The next lesson looks at the waiting itself: what Playwright waits for before an action, and what to do about slow pages.
