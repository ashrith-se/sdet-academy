> **Mission:** By the end you can repair a red suite with a flaky wait, a wrong locator and a weak check. You can write a config for parallel and cross-browser runs, and you can read a report and give honest numbers.

**Time:** about 28 minutes. **Needs:** `s14-flaky-diagnosis` and `s10-parallel-retries-timeouts`. It is part 3 of the capstone, and you can do it before or after part 2.

## Hook

On Thursday your teammate leaves for a holiday. The suite is red, and the release is on Friday. The note says: "Three things are wrong. I did not have time." You open the report. Where do you start? You start with the failure message. It tells you which line failed and what the test expected.

## Code you will see

| You will see | It means |
|---|---|
| `page.waitForTimeout(500)` | wait a fixed 500 milliseconds |
| `toHaveCount(4)` | a check that keeps trying until there are 4 items |
| `toHaveText('$12.50')` | the whole text must be exactly this |
| `toContainText('$12')` | the text only needs to contain this |
| `isCI ? 4 : 1` | 4 when isCI is true, otherwise 1 |

## Concept 1: deliberate debugging

A **failure scenario** is a planted problem that you must find. There are three common kinds. The suite in this lesson has one of each.

```diagram
 Problem          Symptom                        Fix
 flaky wait       passes some days, fails others  wait for the thing, not for time
 wrong locator    timeout: element not found      use the right test id
 weak assertion   green, but the bug gets through  check the whole value
```

**A flaky wait.** The test waits a fixed 500 ms and counts the items once. The server needs 3 seconds. A fixed wait is a guess. Instead use a check that keeps trying: `await expect(locator).toHaveCount(4)`. It stops as soon as the count is right, and it fails with a clear message when the time ends.

**A wrong locator.** The test looks for the test id `product-title`. The page has `product-name`. Playwright waits 5 seconds and then fails with a timeout. The message names the locator. Compare it to the page, and you find the typo.

**A weak assertion.** This one is the hardest because the test is green. The check `toContainText('$12')` accepts `$12.50`. It also accepts `$12`, which is the wrong price. A test that stays green when the product is broken protects nothing. This is why the academy also runs your suite against a shop with the planted defect "the price shows $12". A good repair fails there.

> **Analogy:** a smoke alarm that never rings is worse than no alarm, because you feel safe. A weak test does the same.

> **Common mistake:** raising a timeout or adding a retry to make a test green. That hides the cause. Find the cause first.

In plain English: wait for the thing, use the right locator, and check the whole value.

{{check:p10-capstone-debug-run-quiz:q1}}

{{exercise:p10-capstone-debug-run-repair}}

{{check:p10-capstone-debug-run-quiz:q2}}

## Concept 2: parallel and cross-browser configuration

A **config** is a plain object that tells the test runner how to run. Four settings matter here.

| Setting | What it does | Example |
|---|---|---|
| `projects` | runs the same tests once for each entry, for example one for each browser | chromium, firefox, webkit |
| `workers` | how many test files run at the same time | 4 |
| `fullyParallel` | when true, tests inside one file also run at the same time | true |
| `retries` | how often a failed test runs again | 2 |

Example. Three browsers and 20 tests make 60 test runs. With 4 workers, four of them run at once. The total time is shorter.

The team plan is simple. On the CI server, use 4 workers and 2 retries, so the run is fast and one flaky test does not stop the team. On your own computer, use 1 worker and no retries. You want to see every failure.

```js
workers: isCI ? 4 : 1,
retries: isCI ? 2 : 0,
```

Parallel runs have one big rule. Tests must not share state. If two tests change the same cart at the same time, they break each other. That is why part 2 gave each test its own data and a clean-up.

**What the academy really runs.** The academy runner uses one Chromium browser, one worker and no retries. It does not read your config. It does not run Firefox or WebKit. It does not run a CI server. So this exercise builds the config object and checks it as data. To see a real cross-browser parallel run, you need your own machine or a CI server.

> **Common mistake:** claiming "the suite passes in three browsers" when you only ran one. Say what you ran.

In plain English: projects choose the browsers, workers choose the speed, and retries choose how forgiving the run is.

{{check:p10-capstone-debug-run-quiz:q3}}

{{exercise:p10-capstone-debug-run-config}}

{{check:p10-capstone-debug-run-quiz:q5}}

## Concept 3: honest numbers from a report

After a run, the runner writes a report. The Playwright JSON report gives each test one of four statuses:

| Status | Meaning |
|---|---|
| `expected` | the test passed on the first try |
| `unexpected` | the test failed, also after all retries |
| `flaky` | the test failed first and then passed on a retry |
| `skipped` | the test did not run |

Look at one example. A test that failed once and then passed on the retry is `flaky`. It is not a clean pass. If you count it as a pass, the run looks better than it is.

The honest pass rate is **clean passes divided by the tests that ran**. Skipped tests did not run, so they are not in the divisor. Example: 14 tests, 8 clean passes, 2 flaky, 2 failed, 2 skipped. 8 divided by 12 is 66 percent. The flattering number, 83 percent, counts flaky tests as passes.

```diagram
  14 tests = 8 passed + 2 flaky + 2 failed + 2 skipped
  honest rate:      8 / 12 = 66 %
  flattering rate: 10 / 12 = 83 %   <- do not report this
```

A run is **red** when any test failed after all retries. A flaky test does not make the run red, but you still write it down and find the cause.

> **Common mistake:** hiding flaky tests in the "passed" number. The next person trusts a number that is not true.

In plain English: count each group, never mix them, and say the verdict out loud.

{{check:p10-capstone-debug-run-quiz:q4}}

{{exercise:p10-capstone-debug-run-numbers}}

## Review checklist for this part

- [ ] Did you read the failure message before you changed anything?
- [ ] Does the fix wait for the thing and not for time?
- [ ] Does the repaired test fail when the product is broken?
- [ ] Does the config say clearly what runs on CI and what runs locally?
- [ ] Do the tests share no state, so they can run in parallel?
- [ ] Do the report numbers add up to the total?
- [ ] Is a flaky test written down as flaky, not as a pass?

## Check yourself

The end quiz has five questions. All five are also placed in the lesson above.

> **Interview connection:** "Tell me about a flaky test you fixed." A good answer names the cause (a fixed wait). It says how you found it (the failure message and a slow server). It names the fix (a waiting assertion). It also says how you know the fix holds.

## What you just unlocked

You can repair the three common failures, write a run config and report honest numbers. The last part is the report, the limits and the final assessment: `p10-capstone-report-explain`.
