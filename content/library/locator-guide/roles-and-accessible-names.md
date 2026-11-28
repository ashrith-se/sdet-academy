---
title: Roles and accessible names table
tags: getByRole, role, accessible name, aria, heading, button, link, textbox
---
Purpose: know which role an HTML element has, and where its name comes from.

| HTML | Role | Name comes from |
|---|---|---|
| `<button>Save</button>` | `button` | The text inside |
| `<a href="/cart">Cart</a>` | `link` | The text inside |
| `<h1>Orders</h1>` | `heading` | The text inside (use `level: 1`) |
| `<input type="text">` with `<label>` | `textbox` | The label text |
| `<input type="checkbox">` | `checkbox` | The label text |
| `<input type="radio">` | `radio` | The label text |
| `<select>` | `combobox` | The label text |
| `<img alt="Logo">` | `img` | The `alt` text |
| `<ul>` and `<li>` | `list` and `listitem` | Not named by default |
| `<table>` | `table`, with `row` and `cell` | `<caption>` or `aria-label` |
| `<nav>` | `navigation` | `aria-label` if given |

```ts
page.getByRole('heading', { name: 'Orders', level: 1 });
page.getByRole('checkbox', { name: 'Remember me', checked: false });
page.getByRole('button', { name: 'Save', exact: true });
```

Options of `getByRole`: `name`, `exact`, `level`, `checked`, `disabled`, `expanded`, `pressed`, `selected`, `includeHidden`.

By default `name` matches a part of the name and ignores case. Add `exact: true` for a full, case-sensitive match.

In plain English: the accessible name is the word a screen reader says for the element.

Common mistake: using `getByRole('button')` for a `div` that only looks like a button. A `div` has no button role. Ask for a real `<button>`, or use another locator.

See lesson s04-accessibility-roles-names and lesson s07-locator-best-practices.
