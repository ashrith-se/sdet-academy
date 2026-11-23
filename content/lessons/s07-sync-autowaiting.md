> **Mission:** By the end you can explain what Playwright waits for before an action and name the three kinds of timeout. You can also replace a fixed pause with a check that waits for the real thing.

**Time:** about 18 minutes. **Needs:** the lesson "Assertions 2: checks that retry, soft checks and clear messages".

## Hook

A test has the line `await page.waitForTimeout(3000)` in six places. Each one was added after a red run, "just to be safe". Now the suite is slow. It still fails at random on busy days. Nobody knows which pause matters.

Playwright already waits for you. This lesson shows what it waits for, and how to wait for the right thing.

## Code you will see

| You see | It means |
|---|---|
| `waitForTimeout(500)` | Pause for 500 milliseconds. A fixed pause. |
| `{ timeout: 8000 }` | A time limit for one call. 8000 milliseconds is 8 seconds. |
| `toBeVisible()`, `toBeHidden()` | Checks that wait until the element shows or goes away. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: auto-waiting and actionability

Open `/report.html`. Press **Load report**. The button works at once. But think about a button that appears after one second. When your test says `click()`, Playwright does not click blindly. It waits until the element is ready.

This waiting is called **auto-waiting**. The checks it makes are called **actionability** checks. For a click, Playwright waits until the element is:

- **attached**: it is in the page,
- **visible**: it has a size and is not hidden,
- **stable**: it stopped moving,
- **enabled**: it is not disabled,
- **receiving events**: nothing covers it.

```diagram
   click() called
      |
      v
   attached? -> visible? -> stable? -> enabled? -> not covered?
      no          no          no         no           no
      +-----------+-----------+----------+------------+----> wait, check again
                                  all yes
                                    |
                                    v
                               the click happens
```

For `fill`, the element must also be **editable**. If the checks never pass, the action fails when the time limit ends. The error says what Playwright was waiting for.

> **Analogy:** A taxi driver does not drive off when you say "go". First you must be in the car with the door shut. Then the driver goes.

In plain English: actions wait until the element is ready. You do not add pauses before them.

{{check:s07-sync-autowaiting-quiz:q1}}

### Quick win

Answer four questions in code. One answer is the fixed pause.

{{exercise:s07-sync-autowaiting-quickwin}}

## Concept 2: timeouts

A **timeout** is a time limit. Playwright has three that matter to you:

| Timeout | What it limits | Value in this academy |
|---|---|---|
| test timeout | the whole test | 20 seconds |
| expect timeout | one `expect(...)` check | 5 seconds |
| action timeout | one click or fill | no own limit; the test timeout applies |

You can change them. For one check: `await expect(locator).toBeVisible({ timeout: 10000 })`. For one test: `test.setTimeout(60000)`. For a test that is known to be slow: `test.slow()`, which triples the test timeout.

The report page needs 1.2 seconds. That fits in the 5 seconds of a check. A copy of the page that needs 6 seconds does not fit. The check fails. **That is correct.** The page is slower than we agreed.

```diagram
   report time   1.2 s  ......  5 s limit  ......  6 s (slow copy)
                  PASS             |                 FAIL: slower than allowed
```

> **Common mistake:** Raising the timeout until the red test turns green. A longer timeout can hide a real slowness bug.

In plain English: a timeout is a promise about speed. Change it only with a reason.

{{check:s07-sync-autowaiting-quiz:q2}}

## Concept 3: why fixed pauses are fragile

A fixed pause looks like this:

```js
await page.getByRole('button', { name: 'Load report' }).click();
await page.waitForTimeout(500);                       // a guess
expect(await table.isVisible()).toBe(true);           // reads once
```

The report needs 1.2 seconds. After 0.5 seconds the table is not there. The test fails. A bigger pause such as 2000 would pass today. But on a slow server, it fails again. And on a fast server, it wastes time.

The fix: wait for the **thing**, not for the time.

```js
await page.getByRole('button', { name: 'Load report' }).click();
await expect(table).toBeVisible();                    // waits as long as needed, up to 5 s
```

```diagram
   fixed pause      too short -> test fails at random
                    too long  -> every run is slow
   waiting for X    ends the moment X happens (fast), gives up at the limit (safe)
```

> **Analogy:** Waiting for a bus. "I will wait 10 minutes" is a guess. "I will wait until the bus arrives, but at most 30 minutes" is a plan.

In plain English: wait for what you need to happen. Never wait for a number of seconds.

{{check:s07-sync-autowaiting-quiz:q3}}

{{check:s07-sync-autowaiting-quiz:q4}}

## Debug mission

A tester added a half-second pause after the click. The test is red on the healthy page. Fix it so that it waits for the real thing.

{{exercise:s07-sync-autowaiting-debug}}

The reason: the report needs 1.2 seconds. The pause was 0.5 seconds, and the last line reads the table only once.

## Mini boss

Write a test that follows the spinner from start to end. Use three checks and no pauses.

{{exercise:s07-sync-autowaiting-boss}}

## Check yourself

{{check:s07-sync-autowaiting-quiz:q5}}

> **Interview connection:** "How do you handle waiting in Playwright?" A good answer: rely on auto-waiting for actions and on web-first assertions for results. Never use fixed pauses. Wait for a condition, such as an element, an address or a response. Raise a timeout only with a reason, because a longer timeout can hide a slow-page bug.

## What you just unlocked

You know what Playwright waits for and how to wait for the right thing. The next lesson shows the explicit waits: for an address, a server reply or an event. It also shows how to find the cause of a flaky test.
