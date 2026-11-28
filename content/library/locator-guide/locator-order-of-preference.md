---
title: Locator order of preference
tags: locators, getByRole, getByLabel, getByText, getByPlaceholder, getByTestId, CSS, XPath
---
Purpose: pick the most stable locator first, and use CSS or XPath last.

| Order | Locator | Use it for |
|---|---|---|
| 1 | `getByRole('button', { name: 'Save' })` | Buttons, links, headings, checkboxes, and most controls. |
| 2 | `getByLabel('Email')` | Form fields that have a label. |
| 3 | `getByPlaceholder('Search')` | Fields with no label but with placeholder text. |
| 4 | `getByText('Order placed')` | Plain text that is not a control. |
| 5 | `getByAltText('organization logo')`, `getByTitle('Close')` | Images and elements with a title. |
| 6 | `getByTestId('cart-total')` | Elements with no good role or text. Needs a `data-testid` attribute. |
| 7 | `locator('css=...')` or `locator('xpath=...')` | Last choice, when nothing above works. |

```ts
await page.getByRole('textbox', { name: 'Email' }).fill('ana@example.test');
await page.getByRole('button', { name: 'Sign in' }).click();
await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
```

Why this order: the top locators follow what a user sees and what a screen reader hears. They break less when the page layout changes.

In plain English: ask "how would a person find this?" and write that.

Common mistake: starting with a long CSS path copied from DevTools. It breaks when the page layout changes.

Change the test id attribute in the config with `use: { testIdAttribute: 'data-qa' }`.

See lesson s07-locator-best-practices and lesson s07-css-xpath-locators.
