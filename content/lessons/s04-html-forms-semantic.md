> **Mission:** By the end you can build and read forms, buttons, links, lists and tables, and you can say why choosing the *right* element makes pages easier to test.

**Hook:** The test engineer says "I can't find the Email field." The developer says "But it's right there!" Both are correct. The field is visible, but nothing connects it to its label. And the "button" is really a painted box. Today you learn the elements that testers touch every day, and the tiny details that make them findable.

## Concept 1: Forms, labels, buttons and links

A **form** (`<form>`) groups fields the user fills in and sends. Inside it live:

| Element | What it is | Example |
|---|---|---|
| `<input>` | a one-line field; the `type` attribute changes it | `<input type="email">` |
| `<label>` | the visible name of a field | `<label for="email">Email</label>` |
| `<button>` | something to press | `<button type="submit">Sign in</button>` |
| `<a href>` | a link to another page | `<a href="/forgot">Forgot password?</a>` |
| `<select>`, `<textarea>` | a dropdown, a multi-line field | |

Common `type` values: `text`, `email`, `password` (hides characters), `number`, `checkbox`, `radio`, `date`, `submit`. The `required` boolean attribute asks the browser to refuse an empty value.

> **Analogy:** A label is the name tag on a door. If the tag is not stuck to the right door (`for` matches `id`), visitors, and your tests, knock on the wrong door or none at all.

```diagram
 <label for="email">Email</label>      <input id="email" type="email">
            \_______ same word ________/
   clicking the label focuses the input;
   getByLabel('Email') finds the input
```

**Link or button?** A link (`<a href>`) takes you somewhere (navigation). A button *does* something (submit, open a dialog). Using the right one gives you keyboard support and the correct *role* for free.

> **Common mistake:** Making a button out of a `<div>` with a click handler. It looks the same, but it cannot be tabbed to, Enter does nothing, and `getByRole('button')` cannot find it.

{{exercise:s04-html-forms-login-form}}

{{check:s04-html-forms-semantic-quiz:q1}}

## Concept 2: Lists and tables

- `<ul>` unordered list (bullets), `<ol>` ordered list (numbers), each item an `<li>`.
- `<table>` shows data in rows and columns: `<thead>` (header rows), `<tbody>` (body rows), `<tr>` (a row), `<th>` (header cell), `<td>` (data cell).

```diagram
 <table>
   <thead>  <tr> <th>Name</th> <th>Qty</th> </tr>  </thead>
   <tbody>  <tr> <td>Tea </td> <td>2  </td> </tr>
            <tr> <td>Cake</td> <td>1  </td> </tr>  </tbody>
 </table>

   Name | Qty        <- th cells (column headers)
   Tea  | 2          <- td cells
   Cake | 1
```

Why testers care: a shopping cart is a table; a menu is a list. Tests often say "the second row" or "the Qty cell of the Tea row", which is a walk through this tree.

> **Common mistake:** Using tables to lay out a page (a sidebar next to content). Tables are for *data*. Layout is CSS's job. Tests that find "the cell in column 2" then break whenever the design shifts.

When you generate HTML from text, always **escape** `&`, `<` and `>` as `&amp;`, `&lt;`, `&gt;`. Otherwise a name like `<b>Tom</b>` becomes real tags, which is how cross-site scripting (XSS) bugs are born.

{{check:s04-html-forms-semantic-quiz:q5}}

## Concept 3: Semantic HTML

**Semantic** means "the element name tells you its meaning". Compare:

```html
<div class="top"><div class="menu">...</div></div>
<div class="content">...</div>
```
with
```html
<header><nav>...</nav></header>
<main>...</main>
```

Useful semantic elements:
- `header`, `footer`, `section`, `article`, `aside`.
- `nav` (navigation) and `main` (the one main content area).
- Headings `h1` to `h6` (an outline, not just size).
- `button`, `a`, `ul`/`ol`, `table`, `label`, `form`.

> **Analogy:** Semantic HTML is a building with signs on the doors: "Reception", "Exit", "Stairs". A `div` is an unmarked door. People and robots can use both, but only one is easy.

Why it matters for you: browsers and screen readers read these meanings, and Playwright's best locators (`getByRole`, `getByLabel`) are built on them. Better HTML means shorter, steadier tests. You will see this connection in detail in the accessibility lesson.

{{check:s04-html-forms-semantic-quiz:q3}}

## Debug mission

Look at the page the way a test would. Your eyes see a form; a tool sees something else.

{{exercise:s04-html-forms-label-debug}}

> **Common mistake:** Checking only "does it look right?". A form can look perfect while the label link, the button role or the password type is wrong.

## Boss challenge

Generate lists and tables as safe HTML.

{{exercise:s04-html-forms-tables-boss}}

## Check yourself

{{check:s04-html-forms-semantic-quiz:q6}}

Then finish the quiz below.

> **Interview connection:** "Why prefer `<button>` over a clickable `<div>`?" A good answer: a button can get focus and works with the keyboard. It has the button role for screen readers. You can find it with `getByRole('button')`. A div needs extra work for all of that.

Another common question: "What is the difference between a link and a button?"

## What you just unlocked

You know the everyday elements. You know how labels connect to fields. You know how tables and lists are built. You know why semantic elements matter. Next: **CSS selectors**, the address labels that let you point at any element.
