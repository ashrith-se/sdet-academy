---
title: Lists and tables
tags: table, row, cell, list, listitem, count, allTextContents, filter
---
Purpose: find a row or an item, and read many values at once.

```ts
// Find one row by its text, then act inside it
const row = page.getByRole('row').filter({ hasText: 'Ana Test' });
await row.getByRole('button', { name: 'Edit' }).click();

// Read a column cell by position inside the row
await expect(row.getByRole('cell').nth(2)).toHaveText('Active');

// Check the whole list at once
await expect(page.getByRole('listitem')).toHaveText(['Tea', 'Milk', 'Rice']);
await expect(page.getByRole('row')).toHaveCount(4);   // header row counts too
```

| Task | Use |
|---|---|
| Count items | `await expect(list).toHaveCount(n)` |
| Check all texts, in order | `await expect(items).toHaveText([...])` |
| Read all texts to use in code | `await items.allTextContents()` |
| Loop over each item | `for (const item of await items.all())` |
| Find a row by content | `getByRole('row').filter({ hasText })` |

In plain English: find the row first, then look inside that row.

Common mistake: `getByRole('button', { name: 'Edit' })` on a table with many Edit buttons. It matches many elements and gives a strictness error. Filter the row first.

Common mistake: calling `allTextContents()` before the rows load. It does not wait. Check `toHaveCount` first.

See lesson s08-tables-grids and lesson s07-chaining-filtering.
