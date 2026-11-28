> **Mission:** By the end you can find a table row by its text, press a button inside that row, and check the data after you sort, filter or delete.

**Time:** about 20 minutes. **Needs:** `s07-chaining-filtering` and `s07-assertions-core`. **Practice page:** `/lab-tables.html` in the practice app.

## Hook

A teammate writes `page.locator('tr').nth(2)` to delete a person. It works on Monday. On Tuesday a new person joins and the rows move. The test now deletes the wrong person, and nobody notices for a week. A good test finds the row by what is **inside** it, not by its place in the list.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.getByRole('row', { name: /Grace/ })` | find the row that contains the text Grace |
| `row.getByRole('button', { name: 'Delete' })` | find the Delete button inside that row only |
| `await expect(x).toHaveCount(0)` | wait until nothing matches |
| `await expect(x).toHaveText('...')` | wait until the text is exactly this |
| `.check()` | tick a checkbox |

## Concept 1: Find a row by its text, then act inside it

A **table** shows data in rows and cells. A **static** table is written once in the page. A **dynamic** table is drawn by a script, often after a request to a server. The people table here is dynamic.

Each row has the person's cells and three buttons: Edit, Delete and Details. A row's name is its cell text. So you find a row like this:

```js
const grace = page.getByRole('row', { name: /Grace Hopper/ });
await grace.getByRole('button', { name: 'Delete' }).click();
```

The second line searches **inside** the row. It cannot press a Delete button of another person.

```diagram
  Row  | Name           | City   | Buttons
  -----+----------------+--------+---------------------
  1    | Ada Lovelace   | London | [Edit] [Delete] ...
  2    | Grace Hopper   | NYC    | [Edit] [Delete] ...   <- row found by text
  3    | Alan Turing    | London | [Edit] [Delete] ...
```

> **Analogy:** A table is a class register. You do not say "the third line". You say "the line with Grace's name". Then you tick the box on that line only.

After the click, check the **data**, not only that the click happened. Her row must be gone. The next row must still be there. The status line must name her: `Deleted Grace Hopper. 4 people on this page.`

> **Common mistake:** `page.getByRole('button', { name: 'Delete' })` matches five buttons. Playwright stops with a "strict mode" error. Always start from the row.

{{exercise:s08-tables-grids-row-actions}}

In plain English: find the row by its text. Press buttons inside that row. Then check the data.

## Concept 2: Sort, filter and pages

The table can **sort** by a column. It can **filter** by a word. It has **pages** of 5 people each. All three load data from the server. That takes a short moment. During it the status says `Loading people...`.

What you will see after you click **Name** once:

```
Header "Name"   aria-sort = ascending
First row       Ada Lovelace
```

A second click gives `descending`. The first row is then the last name in the alphabet.

Two rules make these tests reliable:

1. **Check the data order.** The `aria-sort` attribute only says what the header claims. Also read the first row.
2. **Wait for the result.** Wait for the status text, for example `Showing 4 of 4 people.`, before you count rows.

The filter `london` matches name, email, city and role. It shows 4 people and `Page 1 of 1`. The buttons `Previous page` and `Next page` are disabled at the ends.

> **Analogy:** You ask a clerk to sort the files. The clerk says "done" before the files move. You must look at the files, not trust the word.

{{check:s08-tables-grids-quiz:q2}}

In plain English: after a sort or a filter, wait for the new data. Then read the rows.

## Debug mission: the rows that were counted too early

A test types `london` and counts the rows at once. The count is wrong, but the screenshot looks right. Your job is to find out why and fix it.

{{exercise:s08-tables-grids-debug}}

The cause: `rows.count()` reads the number **one time**. The table was still reloading. The fix: wait for the status text, then use `toHaveCount`. It looks again and again until it matches.

## Concept 3: Select rows and use bulk actions

Each row has a checkbox called `Select <name>`. The header has one called `Select all rows`. A **bulk action** works on every selected row. Here it is the **Delete selected** button.

What you will see:

```
Select all rows   ->  5 selected
Delete selected   ->  Deleted 5 selected people.
Empty table       ->  No people match your filter.
```

A good test checks four things: the count text, the last row's checkbox, the status after the action, and the empty state. The last row matters. A planted bug in this lab forgets it.

> **Common mistake:** checking only the header checkbox. A header box can look ticked while one row is not selected.

{{check:s08-tables-grids-quiz:q3}}

In plain English: select, count, act, then check what is left.

## Concept 4: Nested tables, empty and loading states, grids and long lists

**Nested table.** Press **Details** in a row. A small table of orders opens under that row. It has its own name, for example `Orders for Ada Lovelace`. Find it with `getByRole('table', { name: 'Orders for Ada Lovelace' })`.

**Empty state.** When no row matches, the page shows `No people match your filter.` Test it on purpose. Fill the filter with `zzz`.

**Loading state.** While the server answers, the status says `Loading people...`. Tests should not rely on seeing it. They should wait for the final text.

**Div grid.** Some "tables" are made from `div` elements with `role="grid"`, `role="row"` and `role="gridcell"`. Use the same role locators. Clicking a cell sets `aria-selected` and the text `Selected cell: $180 (Monitor, Price)`.

**Virtualised list.** A list of 1000 items draws only the ones you can see. The text `Drawn N of 1000 items.` shows how many exist in the page. Item 500 is **not** in the page until you scroll to it. A test must scroll first, then look.

```diagram
  1000 items in the data      only about 12 in the page
  [ 1 ... 12 ] visible   ->   scroll   ->   [ 495 ... 506 ]
```

**Honest note:** this lesson's exercises practise rows, sorting, filtering, selecting and bulk delete. Nested tables, the div grid and the long list are taught here and checked by the quiz. You can try them on the practice page yourself.

{{check:s08-tables-grids-quiz:q4}}

In plain English: name the table you want, wait for data, and scroll before you look for items that are not drawn yet.

## Boss challenge: select everyone, delete, and prove it

Select all five rows, delete them with one button, and check the result. The starter gives you the delete step. You write the select step and its checks.

{{exercise:s08-tables-grids-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you test a data table?" A good answer: find rows by their content, not by position. Wait for the data to load. Check the data after sort, filter and delete. Check the empty state. Mention that long lists may not draw all rows, so you scroll.

## What you just unlocked

You can work with tables the way a careful tester does. Next you will test menus and common widgets such as tabs and tooltips.

> **Try this:** For more practice, open the lesson `s08-gaps-tables-download-frames`. It covers: Testing the pages of a table.
