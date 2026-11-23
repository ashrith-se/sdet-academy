> **Mission:** By the end you can write a CSS locator and an XPath locator, and explain when each one is a good choice.

**Time:** about 18 minutes. **Needs:** `locators-login` (user-facing locators) and `s04-css-selectors`.

## Hook

Maya finds a locator for a search box. It works for a month. Then a developer renames the id from `search` to `search-box`. The test fails, and nobody knows why.

Some locators are tied to details that change. Some are tied to things that users see. You will learn to use CSS and XPath carefully, and to know when something steadier exists.

## Code you will see

| You will see | It means |
|---|---|
| `page.locator('#search')` | a CSS locator: `#` means id |
| `page.locator('ul.cards li')` | a CSS locator: `.` means class, a space means "inside" |
| `page.locator('xpath=//p[@id="count"]')` | an XPath locator |
| `await expect(x).toHaveText('...')` | check the text of `x` |
| `await expect(x).toHaveCount(1)` | check that there is exactly 1 match |

## Concept 1: CSS locators

You already know user-facing locators such as `getByRole` and `getByLabel`. They are the first choice. Sometimes an element has no role, no label and no text. Then you can use **CSS**. CSS is the language that web pages use to choose elements for styling.

The shop page has this HTML:

```html
<input id="search" type="search" data-testid="search-input">
<ul class="cards" aria-label="Product cards"> ... </ul>
```

| CSS | Finds |
|---|---|
| `#search` | the element with id `search` |
| `.cards` | elements with class `cards` |
| `ul.cards li` | every `li` inside a `ul` with class `cards` |
| `input[type="search"]` | an `input` whose `type` is `search` |
| `[data-testid="search-input"]` | any element with that attribute |
| `#rows tr` | every `tr` inside the element with id `rows` |

In a test:

```js
await page.locator('#search').fill('Mug');
```

Playwright also adds some helpful CSS words. One is `:has-text("Mug")`, which keeps elements that contain the text.

> **Analogy:** CSS is a street address. "Third house on Oak Street" works until the council builds a new house. A name on the door ("the Smiths") lasts longer.

In plain English: CSS finds elements by id, class, tag and attributes. Prefer short, meaningful ones.

{{check:s07-css-xpath-locators-quiz:q1}}

{{check:s07-css-xpath-locators-quiz:q4}}

## Concept 2: XPath locators

**XPath** is another way to describe where an element is. It looks at the page like a tree of tags. It can do some things CSS cannot, such as moving up to a parent.

```js
page.locator('xpath=//p[@id="count"]')
```

Read it from left to right:

- `xpath=` tells Playwright to read the rest as XPath.
- `//p` means "a `p` tag, anywhere".
- `[@id="count"]` keeps only the one whose `id` is `count`.

More examples:

| XPath | Finds |
|---|---|
| `//tbody[@id="rows"]/tr/td[1]` | the first `td` (cell) of every row in that table body. XPath counts from 1 |
| `//tr[td[text()="Assertion Mug"]]` | the `tr` that has a cell with this text |
| `//td[text()="Assertion Mug"]/..` | the parent of that cell (the whole row) |

The path `/html/body/div[2]/div[7]` is an **absolute** path. It starts at the top of the page. Any change in the layout breaks it. Avoid absolute paths.

In plain English: XPath describes where an element is in the tag tree. Start from something steady, such as an id.

{{check:s07-css-xpath-locators-quiz:q2}}

{{check:s07-css-xpath-locators-quiz:q6}}

{{exercise:s07-css-xpath-locators-guided}}

## Concept 3: when to use which

Use this order of choice:

```diagram
 1. getByRole / getByLabel / getByText   what a user sees
 2. getByTestId                          an agreed test hook
 3. CSS with an id or attribute          short, meaningful
 4. XPath                                when you need to go UP
                                         to a parent, or match text
 5. long CSS chains and absolute XPath   avoid
```

Reasons to use CSS or XPath:

- The element has no role, no label and no good text.
- You need to describe a structure, such as "every row inside `#rows`".
- You must test an old page that you cannot change.

> **Common mistake:** copying a long CSS path from the browser's developer tools. It works today. It breaks on the next layout change.

In plain English: user-facing locators first. CSS and XPath are tools for the cases where those do not fit.

{{check:s07-css-xpath-locators-quiz:q3}}

{{check:s07-css-xpath-locators-quiz:q5}}

## Debug mission

A test used a CSS id from an old version of the page. Now it fails. Find a locator that still works.

{{exercise:s07-css-xpath-locators-debug}}

## Mini boss

Search for a product, and check three things with three different locators.

{{exercise:s07-css-xpath-locators-boss}}

> **Interview connection:** "When would you use XPath in Playwright?" A good answer: rarely. Playwright's own locators are better. XPath helps when you must go to a parent or match a structure that has no role or label. Say that you avoid absolute paths.

## What you just unlocked

You can write CSS and XPath locators and choose them with care. Next you will chain locators and filter them.
