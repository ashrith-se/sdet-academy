> **Mission:** By the end you can check text, visibility, counts, the page address, the title, values and states. You can also judge whether a check is weak or strong.

**Time:** about 18 minutes. **Needs:** the lesson "Actions 5: drag and drop, scrolling, window size and code inside the page".

## Hook

A test says "green". The team is happy. A week later a customer sees a login error that says "Banana". The test did check for an error. It only never checked **what the error said**.

A green test is only as good as its checks. This lesson shows what to check and how strongly.

## Code you will see

| You see | It means |
|---|---|
| `expect(...)` | Start a check. |
| `.toHaveText('Hi')` | The check: "the text must be Hi". |
| `await` | Wait until the check is done. Every `expect` on a locator needs it. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: checks on elements

An **assertion** is a check that fails the test when the result is wrong. In Playwright you write `expect(something)` and then the check.

Look at the login page after a good login. It shows `Welcome, user@example.test`. You can check that message in several ways:

```js
const status = page.getByRole('status');
await expect(status).toBeVisible();                                  // it is on screen
await expect(status).toHaveText('Welcome, user@example.test');       // the exact text
await expect(status).toContainText('Welcome');                       // part of the text
```

More element checks you will use all the time:

| You want to check | Assertion | Example |
|---|---|---|
| text | `toHaveText` | `toHaveText('3 products found')` |
| visible or hidden | `toBeVisible`, `toBeHidden` | the error banner |
| how many | `toHaveCount` | `toHaveCount(3)` table rows |
| typed value | `toHaveValue` | `toHaveValue('Ada')` |
| ticked | `toBeChecked` | the terms box |
| enabled or disabled | `toBeEnabled`, `toBeDisabled` | the Next button |
| an attribute | `toHaveAttribute` | `toHaveAttribute('href', '/shop.html')` |

Add `.not` to turn a check around: `await expect(box).not.toBeChecked()`.

> **Analogy:** A school test question. "Is there an answer?" is a weak question. "Is the answer 42?" is a strong one.

In plain English: pick the assertion that names exactly what you expect.

{{check:s07-assertions-core-quiz:q1}}

### Quick win

Match five checks to their `expect` names.

{{exercise:s07-assertions-core-quickwin}}

## Concept 2: checks on the page and on a response

Some checks are about the whole page, not one element. These are **page assertions**.

```js
await expect(page).toHaveURL(/shop\.html/);   // the address
await expect(page).toHaveTitle('Shop');       // the tab title
```

The address `/shop\.html/` is written between slashes. It is a **pattern**. The backslash before the dot means "a real dot". You can also write the whole address as text.

A **response assertion** checks what a server sent back. The `request` helper sends a request without a browser page:

```js
test('products reply is OK', async ({ request }) => {
  const res = await request.get('/api/products');
  await expect(res).toBeOK();            // status 200 to 299
  expect(res.status()).toBe(200);        // the exact number
});
```

```diagram
   locator assertions   expect(locator).toHaveText(...)   one element
   page assertions      expect(page).toHaveURL(...)        the page
   response assertions  expect(response).toBeOK()          a server reply
```

In plain English: three kinds of `expect`, one for each target.

{{check:s07-assertions-core-quiz:q2}}

{{check:s07-assertions-core-quiz:q3}}

## Concept 3: weak versus strong checks

A **weak** check passes even when the page is wrong. A **strong** check fails when the page is wrong.

```diagram
   Page says: "Banana" instead of "Invalid email or password"

   expect(alert).toBeVisible()                            -> PASS (weak!)
   expect(alert).toHaveText('Invalid email or password')  -> FAIL (strong, good)
```

The academy measures this for you. It runs your test on the healthy page and on **mutants**. A mutant is a copy of the page with one planted bug, such as a wrong error text. A good test fails on every mutant. If your test stays green, it missed the bug and it is not validated.

Signs of a weak check:

- It only checks that something is visible.
- It checks `count > 0` when you know the exact count.
- It checks something that is always true, such as `expect(true).toBe(true)`.

> **Common mistake:** Writing a check that cannot fail. A test that cannot fail tells you nothing.

In plain English: ask "what bug would this check miss?" and make it stronger.

{{check:s07-assertions-core-quiz:q4}}

## Debug mission

A test for a wrong password is green. But it misses a bug where the error text is wrong. Make the check stronger.

{{exercise:s07-assertions-core-debug}}

The reason: `toBeVisible()` only proves that an alert exists. `toHaveText(...)` proves what it says.

## Mini boss

Finish a test for the shop search with three strong checks.

{{exercise:s07-assertions-core-boss}}

## Check yourself

{{check:s07-assertions-core-quiz:q5}}

> **Interview connection:** "What makes a good assertion?" A good answer: it checks the exact thing the user cares about, it can fail when the product is wrong, and it retries until the page settles. Mention that you prove this by running the test against a broken copy, which is what mutation testing does.

## What you just unlocked

You can pick the right assertion and judge how strong it is. The next lesson covers checks that retry, checks that keep going after a failure, and custom messages.
