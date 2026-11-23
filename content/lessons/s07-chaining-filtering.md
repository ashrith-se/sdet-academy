> **Mission:** By the end you can find an element inside a row or a card, filter a group of elements, and explain why positions are risky.

**Time:** about 20 minutes. **Needs:** `s07-css-xpath-locators`.

## Hook

A shop table lists 24 products. Each row has an "Add to cart" button. A test must add one product, "Locator Cookbook". How do you click the right button, and not the one next to it?

You do not count buttons. You find the row first. Then you look for the button inside that row.

## Code you will see

| You will see | It means |
|---|---|
| `a.getByRole(...)` | look inside `a` for this element |
| `.filter({ hasText: 'Mug' })` | keep only elements that contain the text `Mug` |
| `.nth(2)` | the third match (counting starts at 0) |
| `await expect(x).toHaveCount(6)` | check there are exactly 6 matches |

## Concept 1: chaining

A **chain** puts one locator after another. Each step looks inside the result of the step before.

```js
const row = page.getByRole('row', { name: 'Locator Cookbook' });
await row.getByRole('button', { name: 'Add' }).click();
```

The first line finds the row. The second line finds the button inside that row only.

```diagram
 table
  +-- row  Test Pyramid Poster   [Add]
  +-- row  Locator Cookbook      [Add]   <-- row found first
  +-- row  Flaky Test Plush      [Add]       then THIS button
```

This is also called **nesting**. It makes locators short and clear. It also makes them steady, because the product name stays with its own button.

> **Analogy:** finding a seat at a cinema. You do not say "the 47th seat". You say "row G, seat 4". First the row, then the seat inside it.

In plain English: find the container first, then find the thing inside it.

{{check:s07-chaining-filtering-quiz:q1}}

{{exercise:s07-chaining-filtering-guided}}

## Concept 2: filter, has and hasText

Sometimes the container has no good name. Use `filter` to keep only some elements.

```js
// rows that contain the text "Mug"
page.getByRole('row').filter({ hasText: 'Mug' });

// rows that contain a certain button (has takes a locator)
page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Add Locator Cookbook to cart' }) });

// rows that do NOT contain the text
page.getByRole('row').filter({ hasNotText: 'Mug' });
```

| Option | Keeps elements that ... |
|---|---|
| `hasText` | contain this text |
| `hasNotText` | do not contain this text |
| `has` | contain an element that matches this locator |
| `hasNot` | do not contain such an element |

Two more tools join locators:

- `a.and(b)` matches elements that match both `a` and `b`.
- `a.or(b)` matches elements that match either one. It may match two elements, so be careful.

```js
// a row that is also the row with test id row-2
page.getByRole('row').and(page.getByTestId('row-2'));
```

In plain English: `filter` narrows a group. `and` needs both. `or` accepts either.

{{check:s07-chaining-filtering-quiz:q2}}

{{check:s07-chaining-filtering-quiz:q3}}

{{check:s07-chaining-filtering-quiz:q4}}

## Concept 3: first, last, nth and count

When many elements match, you can choose by position.

```js
page.locator('#rows tr').first();   // the first row
page.locator('#rows tr').last();    // the last row
page.locator('#rows tr').nth(2);    // the third row (counting starts at 0)
await page.locator('#rows tr').count(); // how many, read right now
```

These are useful, but they have a risk. A position means "whatever is in that place today". If the order changes, you get a different element. The test may even pass for the wrong reason.

| Better | Why |
|---|---|
| `getByRole('row', { name: 'Mug' })` | the name stays with the product |
| `await expect(rows).toHaveCount(6)` | it waits until the number is right |

The `count()` method reads the number once. If the table is still loading, the number is wrong. A `toHaveCount` check retries.

> **Common mistake:** `.nth(3)` to click "the fourth product". Then a new product is added at the top, and the test adds the wrong one.

In plain English: use positions only when the order is the point of the test.

{{check:s07-chaining-filtering-quiz:q5}}

{{check:s07-chaining-filtering-quiz:q6}}

## Debug mission

A test wants to add "Flaky Test Plush", but the cart shows another product. A position is to blame. Fix it with a row.

{{exercise:s07-chaining-filtering-debug}}

{{check:s07-chaining-filtering-quiz:q7}}

## Mini boss

Add one product from a card and one from a row. Use `filter`, then check the count and the total.

{{exercise:s07-chaining-filtering-boss}}

> **Interview connection:** "How do you click a button in a specific table row?" A good answer: find the row by its text or name, then look for the button inside it. Do not use the row number. Mention `filter({ hasText })` and why positions break.

## What you just unlocked

You can chain, nest and filter locators and you know the risk of positions. Next you will meet strict mode and dynamic pages.
