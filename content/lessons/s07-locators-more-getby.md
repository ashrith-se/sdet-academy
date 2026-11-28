> **Mission:** By the end you can find a box by its placeholder, a picture by its alt text and a button by its title. You can match text exactly or with a pattern. You can set up test ids.

**Time:** about 18 minutes. **Needs:** the lesson on strictness and dynamic pages.

## Hook

A teammate writes `page.getByText('Pay')`. It worked last week. Today the shop adds a button called "Payment methods". The test now stops with a long error about strict mode.

Another teammate cannot find the search box. It has no label. It only shows grey hint text.

This lesson gives you the rest of the `getBy` family. You will pick the right one each time.

## Code you will see

| You see | It means |
|---|---|
| `getByPlaceholder('Search')` | Find a box by the grey hint text inside it. |
| `{ exact: true }` | An option. It makes the text match the whole text only. |
| `/order #\d+/i` | A pattern. It is called a regular expression. `\d+` means one or more digits. `i` means ignore capital letters. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: placeholder, alt text and title

Here is a small page.

```html
<input placeholder="Search products">
<img alt="Shop logo" src="logo.png">
<button title="Close dialog">x</button>
```

A **placeholder** is the grey hint inside an empty box. **Alt text** is the words that describe a picture. A **title** is the small note that appears when you hold the mouse over something.

Each one has its own locator:

```js
await page.getByPlaceholder('Search products').fill('mug');
await expect(page.getByAltText('Shop logo')).toBeVisible();
await page.getByTitle('Close dialog').click();
```

The text match is not exact. It ignores capital letters and finds part of the text. So `getByPlaceholder('search')` also finds this box.

```diagram
   <input placeholder="Search products">  <- getByPlaceholder
   <img alt="Shop logo">                  <- getByAltText
   <button title="Close dialog">          <- getByTitle
   <label>Email</label><input>            <- getByLabel (best)
```

Use a label first when the box has one. A real label helps all users. Use a placeholder when there is no label. Use the title only when no better choice exists, because many pages do not set it.

> **Analogy:** A placeholder is the grey "Name" written on a form line before you write on it. A label is the word printed beside the line.

> **Common mistake:** Using `getByPlaceholder` for a box that has a label. If the team changes the hint text, the test breaks. The label is more stable.

In plain English: use `getByPlaceholder` for hint text, `getByAltText` for pictures and `getByTitle` for title notes.

{{check:s07-locators-more-getby-quiz:q1}}

### Quick win

Finish three locators with the exact texts from the page.

{{exercise:s07-locators-more-getby-quickwin}}

## Concept 2: getByText, substring or exact

`getByText` finds an element by the words a user can read. The page below has two buttons.

```html
<button>Pay now</button>
<button>Payment methods</button>
```

`page.getByText('Pay')` matches both buttons. The text `Pay` is part of each one. This is called a **substring** match. It also ignores capital letters.

Playwright then stops with this message when you click:

```
Error: strict mode violation: getByText('Pay') resolved to 2 elements:
    1) <button>Pay now</button> aka getByRole('button', { name: 'Pay now' })
    2) <button>Payment methods</button> aka getByRole('button', { name: 'Payment methods' })
```

This is good news. The error names both elements. You have three ways to fix it.

| Fix | Code | What it does |
|---|---|---|
| Exact text | `getByText('Pay now', { exact: true })` | Matches the whole text. Capital letters must match. |
| Pattern | `getByText(/^pay now$/i)` | Matches the whole text, any case. |
| Better locator | `getByRole('button', { name: 'Pay now', exact: true })` | Uses the role. Best for buttons. |

Here is how the three text styles behave on `<p>Hello World</p>`:

| Locator | Finds it? |
|---|---|
| `getByText('hello')` | Yes. Part of the text, any case. |
| `getByText('hello', { exact: true })` | No. Not the whole text. |
| `getByText('Hello World', { exact: true })` | Yes. |
| `getByText(/^hello/i)` | Yes. The pattern starts with hello. |

> **Analogy:** A substring match is like searching a book for the word "pay". You find every page that has it. An exact match only finds a page that has nothing else.

> **Common mistake:** Adding `.first()` to hide the error. The test then clicks whichever button comes first. That may be the wrong one after the page changes.

In plain English: plain text matches a part of the words and ignores capitals. Add `exact: true` or a pattern when you need more control.

{{check:s07-locators-more-getby-quiz:q2}}

### Debug mission

The helper cannot click the Pay button. Read the error and fix the locator.

{{exercise:s07-locators-more-getby-debug}}

## Concept 3: test ids

Sometimes a page has no good label, no good role and text that changes every day. Then the team adds a **test id**. This is an attribute on the element that exists only for tests.

```html
<span data-testid="order-total">$42.00</span>
```

Now the locator is short and stable:

```js
await expect(page.getByTestId('order-total')).toHaveText('$42.00');
```

`getByTestId` reads the attribute `data-testid`. It must match exactly, with capital letters. Some teams use another name, for example `data-qa`. Then you tell Playwright in `playwright.config`:

```js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: { testIdAttribute: 'data-qa' },
});
```

After that, `getByTestId('order-total')` reads `data-qa="order-total"`. If you forget the setting, the locator finds nothing and the test waits until the timeout.

You can also set it for one file with `test.use({ testIdAttribute: 'data-qa' })`. The exercise below does this for you.

Why not use test ids everywhere? A real user never sees them. They do not prove that a button has a name or a role. Use roles and labels first. Use a test id when nothing else is stable.

> **Common mistake:** Putting the same `data-testid` on many rows. Then `getByTestId` finds many elements and you see a strict mode error again.

In plain English: a test id is a name for tests only. `getByTestId` reads `data-testid` unless you change `testIdAttribute`.

{{check:s07-locators-more-getby-quiz:q3}}

## Concept 4: patterns with getByText

A pattern helps when only part of the text is stable. The page says `ORDER #1234 confirmed`. Next time the number is different.

```js
page.getByText(/order #\d+/i)
```

This matches `ORDER #1234 confirmed` and `Order #9 confirmed`. It does not match `Order # pending`, because no digits follow the `#`.

You can use a pattern with `getByRole` names and `getByLabel` too.

In plain English: use a pattern when part of the text changes, such as a number.

{{check:s07-locators-more-getby-quiz:q4}}

## Mini boss

Set up a shop that uses `data-qa` and find an order line with a pattern.

{{exercise:s07-locators-more-getby-boss}}

## Check yourself

Use the questions above as your review. Read any concept again if an answer surprised you.

> **Interview connection:** "What do you do when a locator matches many elements?" A good answer: read the strict mode error and make the locator more exact. Use a role, `exact: true`, a pattern or a parent element. Do not hide the problem with `.first()`.

## What you just unlocked

You know every user-facing locator in Playwright. You know when each one is the right choice. Next you can learn to chain and filter locators.
