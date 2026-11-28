---
title: Fragile locators and fixes
tags: fragile, brittle, CSS, XPath, nth, flaky, refactor locators
---
Purpose: find locators that break often, and replace them.

| Fragile locator | Why it breaks | Better |
|---|---|---|
| `locator('div > div:nth-child(3) > button')` | Any layout change moves the element. | `getByRole('button', { name: 'Save' })` |
| `locator('.btn.btn-primary.mt-2')` | Style class names change. | `getByRole('button', { name: 'Save' })` |
| `locator('//div[3]/span')` | Position in the tree. | `getByTestId('order-total')` |
| `getByText('Submit')` for a button | Also matches other text. | `getByRole('button', { name: 'Submit' })` |
| `locator('#id-4821')` | Generated id changes on each build. | Label, role or test id |
| `.nth(0)` on a list | The order can change. | `.filter({ hasText })` |
| `getByText('Welcome, Ana')` | Breaks when the name changes. | `getByRole('heading', { name: /welcome/i })` |

Quick check before you commit a locator:
1. Does a user see this word or label? Use it.
2. Is there a role? Use `getByRole`.
3. Does the element have no meaning for users? Ask for a `data-testid`.
4. Do you still need CSS? Keep it short and use an attribute, such as `[name="email"]`.

In plain English: a good locator describes what the element is. A fragile locator describes where the element sits.

Common mistake: copying the "Copy selector" result from DevTools. It is usually a long path.

See lesson s07-locator-best-practices, lesson s07-css-xpath-locators and lesson s04-locator-detective.
