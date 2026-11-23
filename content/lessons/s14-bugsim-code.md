> **Mission:** By the end you can recognise and fix four common defects in test code: a missing `await`, a wrong locator, a weak check and a fixed sleep.

**Time:** about 20 minutes. **Needs:** `s14-flaky-diagnosis` and `s02-async-await`.

## Hook

This is the Bug Simulator. A real test suite grows these defects over time. Each defect looks small. Each one makes a test lie: it fails for no reason, or it passes when it should fail.

The Bug Simulator has eight defects in two lessons. Here are the first four. For each one you meet the **clue** (what you see), the **cause** and the **fix**. Then you fix a real broken test.

```diagram
   Part 1 (this lesson)           Part 2 (next lesson)
   1. missing await               5. wrong timeout
   2. incorrect locator           6. wrong fixture scope
   3. weak assertion              7. shared data in parallel
   4. fixed sleep                 8. wrong API endpoint or payload
```

## Code you will see

| You will see | It means |
|---|---|
| `await fetch(...)` | wait for the answer before the next line |
| `names.every((n) => n.includes('mug'))` | true when every name contains "mug" |
| `async function f() { ... }` | a function that can wait |
| `// 👉 YOUR TURN` | the one place you change |

## Defect 1: missing await

**Clue:** an error such as `add.json is not a function`, or a check that sometimes runs too early.

**Cause:** many calls give back a **Promise**. A Promise is an answer that arrives later. Without `await`, the code continues with the Promise itself and not with the answer.

```diagram
  broken:  const add = fetch(url);        // add is a Promise
           await add.json();              // error: not a function

  fixed:   const add = await fetch(url);  // add is the answer
           await add.json();              // works
```

In Playwright the same mistake looks like `page.click(...)` without `await`. The test moves on before the click happens. This is a classic cause of flaky tests, because the timing changes from run to run.

> **Common mistake:** `expect(page.getByText('Hi')).toBeVisible()` without `await`. The check is started and nobody waits for it. The test can pass even when the text is missing.

In plain English: every call that waits needs the word `await`.

{{check:s14-bugsim-code-quiz:q1}}

{{exercise:s14-bugsim-code-missing-await}}

## Defect 2: incorrect locator

**Clue:** the call log says `waiting for getByRole('button', { name: 'Sign in' })` and then a timeout.

**Cause:** the locator describes something the page does not have. Maybe the text changed, or the test author guessed the name.

**Fix:** open the page (or use the Inspector with Pick locator) and copy the real name. Prefer locators based on role, label and visible text.

> **Analogy:** a wrong locator is a wrong street address. The delivery driver waits at an empty house.

In plain English: look at the real page and copy the real name.

{{check:s14-bugsim-code-quiz:q2}}

## Debug mission

This login test fails. The page does have a button that logs the user in.

{{exercise:s14-bugsim-code-incorrect-locator}}

Root cause: the button is named `Login`. The test looked for `Sign in`. The call log showed the exact locator that waited. Copying names from the page prevents this.

## Defect 3: weak assertion

**Clue:** the test is green even when the app is broken. Nothing in the report warns you.

**Cause:** the check cannot fail. Examples: `items.length >= 0` (a list always has zero or more items), or `expect(x).toBeTruthy()` on a value that is always set.

**Fix:** a check must describe the exact result you expect, such as "at least one item, and every name contains mug". Then prove it can fail. This academy proves it by running your test on a broken copy of the app.

> **Common mistake:** a test that only checks "the page loaded". A page can load and still show wrong data.

In plain English: a check that can never fail protects nothing.

{{check:s14-bugsim-code-quiz:q3}}

{{exercise:s14-bugsim-code-weak-assertion}}

Root cause: `names.length >= 0` is always true. The fix says what a correct search returns. The shop with the broken search returned all products. Their names did not contain `mug`, so the new check fails there.

## Defect 4: fixed sleep

**Clue:** the test passes on a fast computer and fails on a slow one. It also wastes time when the page is quick.

**Cause:** `await page.waitForTimeout(1000)` or `sleep(1000)` waits for time, not for a condition.

**Fix:** wait for what you need. Playwright checks such as `expect(locator).toBeVisible()` already wait and try again. In plain code you can write a small helper like `waitUntil(() => report.done)`.

```diagram
  fixed sleep:    |--------- 1000 ms ---------| check     (fast page: waste)
                                                          (slow page: too early)
  wait for it:    |-- poll --|-- poll --|-- done! check   (as long as needed)
```

In plain English: wait for the thing, not for the clock.

{{check:s14-bugsim-code-quiz:q4}}

## Boss challenge

A report test sleeps for a fixed second. Fix it.

{{exercise:s14-bugsim-code-fixed-sleep}}

## Check yourself

{{check:s14-bugsim-code-quiz:q5}}

> **Interview connection:** "What makes tests flaky?" A strong answer names these defects with a fix for each. "Missing await: add it. Bad locator: use role and text from the real page. Weak assertion: say exactly what the result must be. Fixed sleep: wait for a condition." Mention that you check a test can fail, not only that it can pass.

## What you just unlocked

You can find four classic defects in test code. In the next lesson you meet four that live in setup, data and the API.
