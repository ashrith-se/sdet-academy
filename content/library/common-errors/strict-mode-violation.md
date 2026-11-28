---
title: strict mode violation (locator resolved to 2 elements)
tags: error, locator, strict mode, click, getByRole
---
Purpose: explain the most common locator error and how to fix it.

Real message (Playwright 1.63.0, two buttons named Save):

```text
Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Save' }) resolved to 2 elements:
    1) <button>Save</button> aka getByRole('button', { name: 'Save' }).first()
    2) <button>Save</button> aka getByRole('button', { name: 'Save' }).nth(1)
```

Cause: an action such as `click()` or `fill()` needs exactly one element. The locator matched more than one. Playwright stops instead of guessing.

Fix, best first:
1. Make the locator more exact: add a name, a label, or a test id.
2. Search inside a part of the page: `page.getByRole('dialog').getByRole('button', { name: 'Save' })`.
3. Narrow with `filter({ hasText: '...' })`.
4. Use `.first()` or `.nth(1)` only when the order is part of what you test.

Do not try to switch the check off. It protects you from clicking the wrong element.

In plain English: you pointed at "a Save button", but the page has two. Say which one you mean.

Lessons: s07-strictness-dynamic, s07-chaining-filtering, s07-locator-best-practices.
