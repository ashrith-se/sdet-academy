> **Mission:** By the end you can wait for an address, a server reply or a page event. You can name the load states. You can follow a short checklist to find why a test is flaky.

**Time:** about 20 minutes. **Needs:** the lesson "Waiting: what Playwright waits for, timeouts, and why fixed pauses fail".

## Hook

A test for "Log out" passes on Monday and fails on Tuesday. Nothing changed. The test checks the page address right after the click. On Monday the page moved fast. On Tuesday it moved a little slower. The test is **flaky**: it sometimes passes and sometimes fails with the same code.

Flaky tests teach teams to ignore red. You will learn the explicit waits that stop this, and a checklist to find the cause.

## Code you will see

| You see | It means |
|---|---|
| `'**/login.html'` | An address pattern. `**` means "any start". |
| `const [response] = ...` | Take the first item out of a list and call it `response`. |
| `Promise.all([a, b])` | Start `a` and `b` together and wait for both. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: wait for an element or an address

Most of the time `expect` is the best wait. Two more tools help when you need to wait **between steps**.

**Wait for an element** with `locator.waitFor`. Pick the state you want:

```js
const spinner = page.getByRole('progressbar');
await spinner.waitFor({ state: 'visible' });   // it shows
await spinner.waitFor({ state: 'hidden' });    // it is gone
```

The states are `visible`, `hidden`, `attached` (in the page) and `detached` (removed from the page).

**Wait for an address** after a click that moves to another page:

```js
await page.getByRole('button', { name: 'Log out' }).click();
await page.waitForURL('**/login.html');
```

Or use the check version, which also reads well: `await expect(page).toHaveURL(/login\.html/)`.

The wrong way is to read the address once:

```js
await page.getByRole('button', { name: 'Log out' }).click();
expect(page.url()).toContain('/login.html');   // too early: reads once
```

```diagram
   click Log out -> request to server -> server answers -> page moves
   t=0                                                      t=40 ms
   expect(page.url())  reads here (t=1 ms)  -> old address -> FAIL
   waitForURL(...)     waits until t=40 ms  -> new address -> PASS
```

> **Analogy:** You ring the bell and look through the window at once. You see nobody. Waiting for the door to open is the better plan.

In plain English: wait for the state you need, then go on.

{{check:s07-sync-explicit-waits-quiz:q1}}

### Quick win

Match four explicit waits to their Playwright words.

{{exercise:s07-sync-explicit-waits-quickwin}}

## Concept 2: wait for a server reply or an event

Sometimes the best sign that the page is ready is a **server reply**. The report page asks the server for data when you press the button. You can wait for exactly that reply:

```js
const [response] = await Promise.all([
  page.waitForResponse('**/api/report*'),
  page.getByRole('button', { name: 'Load report' }).click(),
]);
expect(response.status()).toBe(200);
```

Start waiting **before** you click. The reply can arrive right after the click. If you listen later, you miss it.

Pages also send **events**. A confirm window is one. On the Actions lab, press **Delete item**. A window asks "Delete this item?". Playwright dismisses it unless you say what to do:

```js
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: 'Delete item' }).click();
await expect(page.getByTestId('dialog-msg')).toHaveText('Item deleted');
```

`page.once('dialog', ...)` means "the next time a dialog opens, run this". You set it **before** the click.

> **Common mistake:** Setting up the wait after the action that causes the event.

In plain English: get ready first, then do the thing that causes the reply or event.

{{check:s07-sync-explicit-waits-quiz:q2}}

{{check:s07-sync-explicit-waits-quiz:q3}}

## Concept 3: load states, and finding flaky waits

A page loads in steps. These steps are called **load states**:

| State | It means |
|---|---|
| `domcontentloaded` | The HTML is read and the page structure exists. |
| `load` | Images and styles are also loaded. `page.goto` waits for this. |
| `networkidle` | No network requests for half a second. Avoid it. |

```js
await page.goto('/shop.html');                       // waits for "load"
await page.waitForLoadState('domcontentloaded');     // rarely needed
```

Avoid `networkidle`. Many pages never become quiet, and it says nothing about the thing you need. Wait for an element instead.

**A checklist for a flaky test.** Work down the list:

1. Read the failure message. What was it waiting for?
2. Look for `waitForTimeout`. Replace each one with a wait for a real thing.
3. Look for values read once, such as `await locator.count()` inside `expect`. Use a web-first check.
4. Look for a wait that starts after the click. Start it before.
5. Run the test many times. Use `npx playwright test --repeat-each=10`. A flaky test shows its failure sooner.

```diagram
   flaky test
      |
      +--> fixed pause?          -> wait for the thing
      +--> value read once?      -> web-first check
      +--> listener set late?    -> listen first
      +--> still flaky?          -> look at the trace (a later lesson)
```

In plain English: flaky means "depends on luck". Remove the luck by waiting for the real thing.

{{check:s07-sync-explicit-waits-quiz:q4}}

## Debug mission

The Log out test checks the address too early. Fix it so it waits for the address.

{{exercise:s07-sync-explicit-waits-debug}}

The reason: the click returns before the logout request finishes. The page moves a moment later.

## Mini boss

Wait for the server reply to the report request while you click, and check its status.

{{exercise:s07-sync-explicit-waits-boss}}

## Check yourself

{{check:s07-sync-explicit-waits-quiz:q5}}

> **Interview connection:** "A test is flaky. How do you find the cause?" A good answer: read the failure, look for fixed pauses and one-time reads, check that waits start before the action, and repeat the run many times. Then fix the wait, never just add a retry. A retry can hide the problem.

## What you just unlocked

You now know every kind of wait in Stage 7: automatic, checks that retry, and explicit. Next come the tools that keep state between tests, such as login and storage, and then the debugging tools for flaky tests.
