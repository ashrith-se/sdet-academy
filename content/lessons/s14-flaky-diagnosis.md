> **Mission:** By the end you can say whether a failure is a product, test or environment problem, explain why a test is flaky, and decide which failure to fix first.

**Time:** about 20 minutes. **Needs:** `s14-console-network-diagnostics`.

## Hook

The team report says: "100 percent green". Then a developer notices that the checkout test ran three times last night. It failed twice and passed once. A retry hid the failures.

A test that sometimes passes and sometimes fails, with the same code and the same app, is **flaky**. Flaky tests are worse than failing tests. A failing test tells the truth. A flaky test makes people stop trusting the whole suite.

This lesson teaches the method. The next two lessons give you eight real defect types to fix, one by one.

## Code you will see

| You will see | It means |
|---|---|
| `['failed', 'passed']` | a list: the result of each try of one test |
| `'flaky'` | a word that names a result |
| `const order = ['A', 'B']` | a list of letters in a chosen order |
| `if (a) return 'x';` | if a is true, give back x and stop |

## Concept 1: reproduce and classify

First, make the failure happen again. A failure you cannot repeat is almost impossible to fix. Playwright can repeat tests for you.

```diagram
  npx playwright test cart.spec.ts --repeat-each=10
      run the same test 10 times: "does it fail sometimes?"

  npx playwright test cart.spec.ts --workers=1
      run one test at a time: "does it still fail alone?"

  npx playwright test cart.spec.ts --retries=2
      try a failed test again, up to 2 more times
```

If it fails 10 of 10 times, it is a normal failure. If it fails 2 of 10 times, it is flaky. If it fails only when other tests run at the same time, tests disturb each other.

Then **classify** the cause. Every failure belongs to one of three groups.

| Group | Meaning | Example |
|---|---|---|
| Product defect | the application is wrong | the server answers 500 |
| Test defect | the test code is wrong | the test clicks before the page is ready |
| Environment problem | the machine or network is wrong | the build server has no disk space |

The group decides who fixes it. A product defect goes to a developer. A test defect is yours. An environment problem goes to the owner of the machine.

> **Analogy:** a doctor first asks "does it happen every time?" Then the doctor asks "what is different when it happens?" You do the same.

In plain English: repeat the failure, then name the group.

{{check:s14-flaky-diagnosis-quiz:q1}}

{{exercise:s14-flaky-diagnosis-classify}}

## Concept 2: why tests become flaky

Most flaky tests have one of six causes.

| Cause | The clue | The fix |
|---|---|---|
| Missing `await` | passes sometimes, errors about a Promise | add `await` |
| Bad locator | works on one screen size, fails on another | use role, label or text |
| Race | the check runs before the page is ready | use a web-first check that waits |
| Shared data | fails only when tests run in parallel | each test makes its own data |
| Fixed sleep | passes on fast machines only | wait for a condition, not for time |
| Unstable dependency | fails when a service is slow or down | control it, for example with a mock |

A **race** is when two things run at the same time and the result depends on which one is first. The test races the page. Sometimes the page wins, sometimes the test wins.

A **fixed sleep** is code like `waitForTimeout(2000)`. It waits two seconds whatever happens. It is too long on a fast machine and too short on a slow one.

> **Common mistake:** adding a longer sleep when a test is flaky. This hides the race. The test becomes slower and still fails on a slow day.

In plain English: flaky tests almost always race against something.

{{check:s14-flaky-diagnosis-quiz:q2}}

### Example: an unstable dependency

A **dependency** is something your page needs from outside, such as a service that gives exchange rates. A real service can be slow, can be down, or can give a different answer each time. A test that calls it fails for reasons you do not control.

The fix is to control the service. In Playwright you can answer the call yourself with `page.route`:

```js
await page.route('**/api/rates', (route) =>
  route.fulfill({ json: { eur: 0.9 } }),    // always the same answer
);
await page.goto('https://shop.test/');
await expect(page.locator('#rate')).toHaveText('1 USD = 0.9 EUR');
```

We ran this on a small page. The test passed every time, because the answer never changes.

You can also test the bad day. Make the service fail on purpose:

```js
await page.route('**/api/rates', (route) =>
  route.fulfill({ status: 503, body: 'down' }),
);
// the page should show: Rates are down
```

We ran this too, and the page showed `Rates are down`.

Keep a few tests against the real service so you still know it works. Run those apart from your main suite. Mock it in all other tests.

> **Analogy:** A driving test on a real road depends on the weather. A driving test on a track has the same weather every time.

In plain English: if a test fails because a service outside your control is slow or down, answer the call yourself with a mock.

{{check:s14-flaky-diagnosis-quiz:q6}}

## Concept 3: retries and root cause

Playwright can run a failed test again. This is called a **retry**. Retries are set with `retries: 2` in the config.

If a test fails and then passes on a retry, Playwright marks it **flaky** in the report. The run is green, but the test is on a list of flaky tests. That list is useful. It tells you which tests to fix.

Retries are a tool to **measure** flakiness. They are not a cure. A suite with many retries is a suite you cannot trust.

To find the **root cause** (the real reason, not the first thing you see), follow these habits:

1. Keep the trace of the first failed try (`trace: 'on-first-retry'`).
2. Change one thing at a time, then repeat with `--repeat-each`.
3. Ask "why" until you reach something you can fix. "The button was not there yet" leads to "the page loads data after the click".

In plain English: use retries to find flaky tests, then fix the cause.

{{check:s14-flaky-diagnosis-quiz:q3}}

## Debug mission

A report says 100 percent green but some tests needed a retry. A helper names them wrongly. Fix it.

{{exercise:s14-flaky-diagnosis-retry-debug}}

Root cause: a test whose last try passed was always called `passed`. The helper did not look at the earlier tries. Playwright reports such a test as `flaky`, and a good report shows the number of flaky tests next to the passed ones.

## Concept 4: failure triage

**Triage** means deciding what to work on first. You cannot fix everything on one day. Use rules that you can explain.

```diagram
  1. Every time, on a main user flow  (login, shop, checkout)   -> first
  2. Every time, on another page                               -> next
  3. Flaky (sometimes passes)                                  -> then, with a ticket
  4. One time, caused by the environment, now gone             -> last, tell the owner
```

Never delete a flaky test and never ignore it. If you cannot fix it today, mark it with a clear note and a ticket, so someone does fix it.

In plain English: fix what hurts the most users first, and never hide a failure.

## Boss challenge

Four failures. Put them in the right order.

{{exercise:s14-flaky-diagnosis-triage-boss}}

## Check yourself

{{check:s14-flaky-diagnosis-quiz:q4}}

{{check:s14-flaky-diagnosis-quiz:q5}}

> **Interview connection:** "How do you handle a flaky test?" A strong answer: "First I repeat it with repeat-each to measure it. I keep the trace from the failed try. I classify the cause: product, test or environment. Typical test causes are races, fixed sleeps and shared data. I fix the cause and do not just add retries or sleeps."

## What you just unlocked

You have a method for any flaky failure. Next you practise it on eight defects that a real test suite often has.
