> **Mission:** By the end you can explain how tests run side by side. You can make tests safe to run in any order. You can set retries and time limits with care.

**Time:** about 20 minutes. **Needs:** `s10-config-projects`.

## Hook

Your suite takes 20 minutes on one worker. A teammate turns on four workers. It now takes 6 minutes. But two tests start to fail, and only sometimes. Nothing in the tests changed. What did?

You will find out today.

## Code you will see

| You see | It means |
|---|---|
| `workers: 4` | up to four tests run at the same time |
| `fullyParallel: true` | even tests in one file may run at the same time |
| `retries: 2` | a failed test may run again, up to two more times |
| `{ timeout: 3000 }` | a time limit for one step, in milliseconds |

## Concept 1: workers run tests at the same time

A **worker** is a separate process that runs tests. Playwright starts several workers. Each one has its own browser. This is why a suite gets faster.

```diagram
 4 test files, 2 workers

 worker 1: login.spec.js ...... cart.spec.js
 worker 2: shop.spec.js ....... report.spec.js
            (at the same time)
```

By default, Playwright gives whole files to workers. Tests inside one file run one after the other. The default number of workers is half of your computer's cores. Set `fullyParallel: true` to let tests in one file run at the same time too.

The academy runs your spec with `workers: 1`. So here you can read about parallelism, and you can write tests that are safe for it. You cannot see tests run side by side.

> **Analogy:** a bank with several counters. Each customer is a test. More counters, shorter line. But if two counters change the same account at once, the numbers can go wrong.

In plain English: workers run tests side by side, and each worker is a separate process.

{{check:s10-parallel-retries-timeouts-quiz:q1}}

## Concept 2: shared data makes tests unsafe

Two tests can touch the same data. For example, both sign in as the same user and place an order. Then the order list has two orders. A test that says "the list has exactly 1 order" passes alone. It fails when the other test ran first, or at the same time.

The fix is to make each test look only at its own data. Find the order by its `id`. Or make a new user for each test.

Playwright also has **serial mode**:

```js
test.describe.configure({ mode: 'serial' });
```

In serial mode the tests of a group run in order, in one worker. If one fails, the rest are skipped. Use it only when steps truly depend on each other. Most of the time, it is a sign of tests that should be independent. Serial tests are slower and harder to fix, because one failure hides the others.

> **Common mistake:** test 2 uses data that test 1 made. It works until someone runs test 2 alone, or the order changes.

In plain English: every test makes its own data and looks only at its own data.

{{check:s10-parallel-retries-timeouts-quiz:q2}}

## Debug mission

Two order tests use the same user. The second one fails. Find out why, and make both tests safe.

{{exercise:s10-parallel-retries-timeouts-orders-debug}}

The cause: the test counted the whole list. The list held the orders of other tests. The fix: find your own order by `id`.

## Concept 3: retries must not hide defects

A **retry** runs a failed test again. If it passes the second time, Playwright marks it **flaky**. A flaky test passed after a failure.

```diagram
 attempt 1: FAIL
 attempt 2: PASS  -> report says "1 flaky", exit code 0
```

Retries are useful on a build server, where a slow machine can cause one bad run. But they can hide a real defect: a bug that shows up half of the time looks like "just flaky". So follow these rules:

- Use zero retries on your own computer, so you see every failure.
- Use a few retries (1 or 2) on CI, and read the flaky list every week.
- A test that is flaky needs a fix. Do not add more retries.

Inside a test, `testInfo.retry` tells you which attempt it is. The first attempt is 0.

In plain English: a retry gives a failed test another chance, but a flaky test is still a problem.

{{check:s10-parallel-retries-timeouts-quiz:q3}}

## Concept 4: test timeouts and expect timeouts

There are two clocks.

| Clock | Limit for | Default | Where to set |
|---|---|---|---|
| test timeout | the whole test | 30 seconds (20 in the academy) | `timeout` in config, `test.setTimeout(...)`, `test.slow()` |
| expect timeout | one `expect` that keeps trying | 5 seconds | `expect: { timeout }` in config, or `{ timeout: 3000 }` on one call |

A page that needs 1.2 seconds fits inside both. If a page needs 6 seconds, the default `expect` fails after 5 seconds. That failure is correct: the page is too slow.

Do not hide slowness with a very large limit. Pick a number a little above what a healthy page needs.

In plain English: give a step enough time to work, and not so much that a slow page looks fine.

{{check:s10-parallel-retries-timeouts-quiz:q4}}

{{exercise:s10-parallel-retries-timeouts-expect-timeout}}

## Mini boss

Make one config object that behaves differently on CI and on your computer.

{{exercise:s10-parallel-retries-timeouts-ci-config}}

## Check yourself

Finish the quiz that goes with this lesson.

> **Interview connection:** "Your test passes alone and fails in the suite. What do you check?" A good answer looks for shared data and test order. Say you make each test create and read its own data. Add that you would not fix it with retries.

## What you just unlocked

You can make tests safe for parallel runs, use retries and time limits with care, and set a config per place. Next: sharding, global setup, `testInfo` and exit codes.
