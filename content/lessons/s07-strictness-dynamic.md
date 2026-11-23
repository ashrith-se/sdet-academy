> **Mission:** By the end you can explain strict mode, fix an error that says a locator matched many elements, and reuse one locator on a page that changes.

**Time:** about 20 minutes. **Needs:** `s07-chaining-filtering`.

## Hook

Dev writes `page.getByRole('button', { name: 'Add' }).click()`. Playwright refuses and prints a long error. The error says the locator matched 12 elements.

This is not a bug in Playwright. This is a safety feature. It stopped Dev from clicking a random button.

## Code you will see

| You will see | It means |
|---|---|
| `toHaveCount(2)` | check that exactly 2 elements match |
| `expect.soft(...)` | a check that does not stop the test when it fails. The test still fails at the end |
| `const predictions = { ... }` | your guesses, kept in an object |
| `.filter({ hasText: '...' })` | keep only matches with this text |

## Concept 1: strictness and multiple matches

**Strict mode** means this: when you act on a locator (click, fill, and so on), it must match exactly one element. If it matches zero, Playwright waits. If it matches two or more, Playwright stops with a **strict mode violation**.

The error looks like this, shortened:

```text
Error: strict mode violation: getByRole('button', { name: 'Add' }) resolved to 12 elements:
    1) <button type="button" class="btn" aria-label="Add Test Pyramid Poster to cart">...
    2) <button type="button" class="btn" aria-label="Add Locator Cookbook to cart">...
    ...
```

The list shows each element that matched. It is a useful list. It tells you how to make the locator narrower.

Ways to fix it:

1. Narrow the locator with a name, for example the product name.
2. Start from a container: a table, a row or a list.
3. Use `filter` with text.
4. Only if you do not care which one: `.first()`. Do it on purpose, never just to silence the error.

> **Analogy:** a waiter asks "which pizza?" when you say "the pizza". The waiter does not guess. That saves you from eating the wrong one.

In plain English: if a locator can mean many things, Playwright asks you to be clear.

{{check:s07-strictness-dynamic-quiz:q1}}

{{check:s07-strictness-dynamic-quiz:q2}}

{{exercise:s07-strictness-dynamic-predict}}

## Concept 2: duplicate elements

Many pages show the same thing twice. The shop shows each product in a table row and in a card. Both contain the product name. So `page.getByText('Locator Cookbook')` finds two elements.

Count carefully before you write a locator. Two tools help:

- `await expect(locator).toHaveCount(n)` shows how many there are.
- The failed output of a strict error lists every match.

Then pick the right container:

```js
page.getByRole('table').getByText('Locator Cookbook')   // the table copy
page.getByRole('list', { name: 'Product cards' }).getByText('Locator Cookbook') // the card copy
```

Another case is the `status` role. The shop page has two paragraphs with that role, one for sign-in and one for the order. `getByRole('status')` finds both. Add `filter` to pick the one you need.

In plain English: when the page repeats something, say which copy you mean.

{{check:s07-strictness-dynamic-quiz:q5}}

## Debug mission

Two tests fail with the strict error. Make each locator match exactly one element.

{{exercise:s07-strictness-dynamic-debug}}

## Concept 3: re-evaluation and dynamic elements

A **locator is not an element**. A locator is a recipe for finding an element. Playwright runs the recipe again every time you use it. This is called **re-evaluation**.

```js
const firstName = page.locator('#rows tr').first().getByRole('cell').first();

await expect(firstName).toHaveText('Test Pyramid Poster');
await page.getByRole('button', { name: 'Next' }).click();      // the table is rebuilt
await expect(firstName).toHaveText('Async Hourglass');         // same locator, new element
```

The shop rebuilds its table after each click on Next. The old row is gone. The same locator finds the new row. So you make the locator once and use it many times.

This is why a check such as `toHaveText` is so helpful on dynamic pages. It keeps looking until the page has changed.

> **Common mistake:** reading a value once, such as `const n = await rows.count();`, and then using it later. The page may change after you read it. Use a check that retries.

In plain English: a locator looks again every time, so it still works after the page changes.

{{check:s07-strictness-dynamic-quiz:q3}}

{{check:s07-strictness-dynamic-quiz:q4}}

{{check:s07-strictness-dynamic-quiz:q6}}

## Mini boss

Page through the shop with one reused locator. Then show that a search changes the page count.

{{exercise:s07-strictness-dynamic-boss}}

> **Interview connection:** "What is a strict mode violation and how do you fix it?" A good answer: a locator matched more than one element. Narrow it with a container, a name or `filter`. Say why `.first()` can hide a real bug.

## What you just unlocked

You can read strict errors, handle repeated elements, and reuse locators on pages that change. Next you will learn the best practices and automate a form and a table.
