> **Mission:** By the end you can choose the sturdiest locator, avoid common anti-patterns, and automate a sign-up form and a data table.

**Time:** about 20 minutes. **Needs:** `s07-strictness-dynamic`.

## Hook

A team has 200 tests. A designer changes the page layout, with no change in what the page does. 140 tests fail. The tests all used long CSS paths.

Another team has 200 tests with role and label locators. After the same redesign, 3 tests fail. This lesson shows how the second team writes locators.

## Code you will see

| You will see | It means |
|---|---|
| `page.getByRole('radio', { name: 'Pro' })` | a radio button called Pro |
| `.check()` | tick a checkbox or select a radio button |
| `.selectOption('ca')` | choose an item in a drop-down list |
| `.nth(2)` | the third match (counting starts at 0) |
| `'A'` / `'B'` / `'C'` | a letter inside quotes: your choice |

## Concept 1: the order of choice

Choose the first one in this list that works.

```diagram
 1. getByRole('button', { name: 'Login' })   what the element IS and says
 2. getByLabel('Email')                      form fields
 3. getByText('Welcome')                     visible text
 4. getByTestId('sales-chart')               an agreed hook for tests
 5. CSS by id or attribute                   short and meaningful
 6. long CSS chain, nth, absolute XPath      avoid
```

Why? The top of the list copies how a user sees the page. A user does not care about a `div`. A user cares about a button called Login. The bottom of the list copies the page layout, which changes often.

**Stable** locators keep working after a redesign. **Brittle** (easy to break) locators do not.

In plain English: describe the element like a user would. Use layout only as a last resort.

{{check:s07-locator-best-practices-quiz:q1}}

{{exercise:s07-locator-best-practices-rank}}

## Concept 2: anti-patterns

An **anti-pattern** is a habit that looks fine and causes trouble later.

| Anti-pattern | Why it is a problem | Better |
|---|---|---|
| `div > div:nth-child(7) > span` | breaks when the layout changes | role, label or test id |
| `.css-1x2y3z` (made by a build tool) | the name changes at every build | role or text |
| `.first()` to silence an error | may hide a real problem | narrow with a container or `filter` |
| `await page.waitForTimeout(3000)` | too slow or too short | an `expect` that waits for what you need |
| `locator('td').nth(14)` | depends on how many rows come before | find the row by name, then the cell |

> **Common mistake:** copying the "selector" from the browser's developer tools and pasting it into the test. It works today and breaks soon.

In plain English: if a locator copies the layout, look for one that copies the meaning.

{{check:s07-locator-best-practices-quiz:q2}}

{{check:s07-locator-best-practices-quiz:q5}}

{{check:s07-locator-best-practices-quiz:q6}}

## Debug mission

An empty sign-up form shows three alerts. A locator matches all three. Narrow it to the one you want.

{{exercise:s07-locator-best-practices-debug}}

{{check:s07-locator-best-practices-quiz:q4}}

## Concept 3: a form and a data table together

A complete flow uses many of the ideas you know.

**The sign-up form** (`/signup.html`) has these controls:

| Control | Locator | Action |
|---|---|---|
| Full name | `getByLabel('Full name')` | `.fill('Ada Tester')` |
| Country | `getByLabel('Country')` | `.selectOption('ca')` |
| Plan: Pro | `getByRole('radio', { name: 'Pro' })` | `.check()` |
| Terms | `getByRole('checkbox', { name: 'I accept the terms' })` | `.check()` |
| Create account | `getByRole('button', { name: 'Create account' })` | `.click()` |

You will learn each action in detail in the next lessons. Here they are only examples.

**The data table** (`/shop.html`) has columns: Name, Category, Price and Action. To read one price, find the row by the product name. Then pick the cell by its column position:

```js
const row = page.getByRole('row', { name: 'Mock Server Kit' });
await expect(row.getByRole('cell').nth(2)).toHaveText('$54.00'); // columns: 0 name, 1 category, 2 price
```

A column position inside one row is fine. The column order of a table is part of its design. The row, however, is found by its name.

In plain English: find the row by name, then the cell by column. For forms, use labels and roles.

{{check:s07-locator-best-practices-quiz:q3}}

## Mini boss

Finish three tests: a complete sign-up, a sign-up with errors, and one price in the table.

{{exercise:s07-locator-best-practices-boss}}

> **Interview connection:** "How do you keep locators from breaking?" A good answer: use role, label and text first. Add test ids where needed. Scope to a container, avoid positions and long CSS paths. Ask developers for test ids on hard-to-reach elements.

## What you just unlocked

You can pick sturdy locators, avoid anti-patterns, and automate a form and a table. Stage 7 continues with actions and assertions.
