> **Mission:** By the end you can read the real HTML of a practice page. You can answer questions about its title, headings, fields and structure from what you read.

## Hook: the notes that were out of date

Sam wrote notes about the login page last month: "the button says Sign in". Today a test fails because the button text is different. The notes were from memory. The page itself never lies. In this lesson you read the **real** HTML of a real page, and you answer questions from it.

**How this lesson is practised:** the exercise code downloads a page from the local practice app. It prints the HTML in the Output panel when you press **Run**. You read it there. Your answers are checked against the same live page.

## Code you will see

| What it looks like | What it means |
|---|---|
| `<h1>Sign in</h1>` | A heading. The tag name is between `<` and `>` |
| `id="email"` | An attribute: a name and a value inside a tag |
| `'Sign in'` (quotes) | Text |
| `3` (no quotes) | A number |

## Concept 1: get the HTML as text

When you open a page, the server first sends **HTML**: plain text with tags. The browser turns that text into the page. You can ask for the same text with code. The exercises already contain this code:

```js
const response = await fetch(new URL('/login.html', process.env.PRACTICE_URL));
const html = await response.text();
console.log(html);
```

`fetch` asks the server for a page. `response.text()` gives the HTML as text. `console.log` prints it. You will see this in the Output panel:

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Sign in</title> ...
<h1>Sign in</h1>
<form id="login-form" novalidate>
...
```

> **Try it on your computer:** open `http://127.0.0.1:4320/login.html` in your browser. Right-click and choose **View page source**. You see the same text.

**In plain English:** the HTML is text that the server sends. You can read it, tag by tag.

{{check:s04-read-real-page-html-quiz:q1}}

## Concept 2: read titles, headings and fields

Read the printed HTML from top to bottom. Look for these parts:

- `<title>...</title>` is the text on the browser tab.
- `<h1>...</h1>` is the main heading on the page. These two can differ.
- Each `<input ...>` is one field. Count them.
- `<label for="email">` belongs to the field with `id="email"`. The `for` value must equal the `id`.
- `<button ...>Text</button>` is a button. The text between the tags is what people see.

```diagram
  <form id="login-form">
     |-- <label for="email">Email</label>
     |-- <input id="email" type="email">
     |-- <label for="password">Password</label>
     |-- <input id="password" type="password">
     `-- <button type="submit">...</button>
```

> **Common mistake:** answering from memory or from a guess. Read the printed HTML. Titles, headings and button texts are often different words.

In this debug mission, your teammate's notes are wrong in three places. Read the real page and fix them.

{{exercise:s04-read-real-page-html-debug}}

**In plain English:** find each fact in the HTML text. Copy it exactly.

{{check:s04-read-real-page-html-quiz:q2}}

## Concept 3: structure and the first HTML

Tags sit inside other tags. The outer tag is the **parent**. The tags inside are its **children**. Tags that share a parent are **siblings**. In the diagram above, the form is the parent of the label, the input and the button.

One more idea matters. The HTML you download is the **first** HTML. A page can fill parts of itself later with JavaScript. On the shop page, the product table starts **empty**. The rows appear only after the script runs in a browser. So the first HTML has no product rows.

```diagram
  first HTML (what you download)     live page (what you see)
  <tbody id="rows"></tbody>    --->  <tbody id="rows"> product rows </tbody>
                          JavaScript fills it
```

> **Analogy:** The first HTML is the empty plate. JavaScript is the waiter who adds the food.

The lesson on DevTools showed this difference: **View page source** shows the first HTML. The **Elements** tab shows the live page.

Now answer six questions about the shop page.

{{exercise:s04-read-real-page-html-boss}}

**In plain English:** the downloaded HTML is the starting point. JavaScript may add more later.

{{check:s04-read-real-page-html-quiz:q3}}

> **Interview connection:** "Why can a test not find a table row that you see on the page?" A good answer: the row is added later by JavaScript. The test must wait until the row exists. The first HTML does not have it.

## What you just unlocked

You can read real HTML and answer questions from it. Next you will learn **CSS selectors**, which are the addresses your tests use to find those tags.
