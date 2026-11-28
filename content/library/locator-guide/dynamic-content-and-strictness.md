---
title: Dynamic content and strictness errors
tags: strict mode violation, auto-waiting, dynamic, loading, count, first
---
Purpose: understand two things that cause many failing locators.

## Strictness
A locator that is used for an action or a single-element check must match exactly one element. If it matches two or more, Playwright stops with an error.

```text
Error: strict mode violation: getByRole('button', { name: 'Delete' }) resolved to 3 elements
```

| Fix | When |
|---|---|
| Add `name`, `exact: true` or a label | The page has a clear name for the element. |
| Chain from a parent: `row.getByRole(...)` | The element is inside a repeated block. |
| `.filter({ hasText })` | You can tell the block by its text. |
| `.first()` or `.nth(i)` | Any match is fine, or order is fixed. |

## Dynamic content
Locators are lazy. They look at the page each time you use them, so one locator keeps working after the page changes.

| Situation | What to do |
|---|---|
| Spinner, then content | Check with `expect(locator).toBeVisible()`. It retries. |
| List fills in later | `await expect(items).toHaveCount(3)` |
| Text changes | `await expect(locator).toHaveText('Done')` |
| Element must disappear | `await expect(spinner).toBeHidden()` |

Common mistake: `const n = await items.count()` straight after a click. It reads once and does not wait.

In plain English: never read once and hope. Use a check that looks again.

See lesson s07-strictness-dynamic and lesson s08-advanced-dynamic-content.
