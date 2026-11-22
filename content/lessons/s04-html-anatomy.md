> **Mission:** By the end you can read any piece of HTML, name its tags, attributes and text, and draw its family tree (parent, child, sibling) without guessing.

**Hook:** Your teammate pushes a "tiny" change and suddenly the whole footer on the shop page is one giant blue link. No error message, no crash, just a page that looks wrong. The bug is one missing slash in the HTML. Testers who can read HTML spot this in seconds; everyone else stares at the screen. Let's make you the first kind.

## Concept 1: HTML is the skeleton of the page

**HTML** (HyperText Markup Language) is the text a server sends to the browser to say *what is on the page*: headings, paragraphs, buttons, lists. It does not say how things look (that is CSS, Cascading Style Sheets) or how they behave (that is JavaScript).

> **Analogy:** HTML is the skeleton of a building: walls, doors, floors, rooms. CSS is the paint and furniture. JavaScript is the electricity and the lifts. If the skeleton is wrong, no amount of paint fixes it.

Everything in HTML is an **element**. An element usually has three parts:

```diagram
  opening tag        text          closing tag
 +-----------------+ +--------+ +------+
 <a href="/docs" class="nav">Docs</a>
    |   \_________________/
  tag      attributes
  name   (name="value" pairs)
```

- The **tag name** (`a`, `p`, `button`) says what kind of thing it is.
- **Attributes** are extra facts about the element, written as `name="value"` inside the opening tag. Examples: `href` (where a link goes), `id` (a unique name), `class` (a group label), `alt` (a text description of an image).
- **Text** sits between the opening and closing tag.
- Some elements are **void**: they contain nothing, so they have no closing tag: `<img src="logo.png" alt="Logo">`, `<input>`, `<br>`.
- A **boolean attribute** has no value: `<button disabled>` means "this button is switched off".

Expected output of a tiny page, so you can see what the browser does with it:

```html
<h1>Shop</h1>
<p>Open <b>daily</b>.</p>
```

The browser shows a big heading "Shop" and a line "Open **daily**." with the word daily in bold.

> **Try this:** In any browser press F12 (developer tools), open the **Elements** tab on a page you like and hover over lines. The page highlights the element each line describes.

{{exercise:s04-html-anatomy-tag-builder}}

> **Common mistake:** Forgetting quotes around attribute values (`href=/docs`). It often works for simple values and then breaks as soon as a value contains a space.

## Concept 2: Elements nest, and nesting makes a family tree

Elements sit *inside* other elements. That nesting makes a tree, and testers describe elements with family words:

- **Parent**: the element directly containing another.
- **Child**: an element directly inside another.
- **Sibling**: elements sharing the same parent.
- Further away: **ancestor** (parent, grandparent...) and **descendant** (child, grandchild...).

```diagram
<main>
 |-- <h1>  "Shop"
 |-- <ul>
 |     |-- <li> "Tea"
 |     |-- <li> "Coffee"
 |     +-- <li> "Cake"
 +-- <p>   "Open " + <b> "daily"
```

Here `main` is the parent of `h1`, `ul` and `p`. The three `li` are siblings. `b` is a child of `p` and a grandchild of `main`.

> **Analogy:** The DOM family tree works like a real one. Your parent's other children are your siblings. Your grandmother is your ancestor, even though she is not your *direct* parent.

Why testers care: later you will write selectors like "the button inside the form inside the checkout section". That sentence is a path through the family tree.

{{check:s04-html-anatomy-quiz:q2}}

{{exercise:s04-html-anatomy-family}}

## Concept 3: A whole page has a standard skeleton

Every full page follows the same outline:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Shop</title>
  </head>
  <body>
    <h1>Shop</h1>
  </body>
</html>
```

- `<!DOCTYPE html>` tells the browser "this is modern HTML".
- `<html>` is the root, the ancestor of everything. `lang` says the page language (screen readers use it).
- `<head>` holds information *about* the page that is not shown: the title in the browser tab, character encoding, links to CSS.
- `<body>` holds everything visible.

> **Common mistake:** Putting visible content in `<head>`. The browser quietly moves it, and your tests then look for it in a surprising place.

{{check:s04-html-anatomy-quiz:q1}}

## Debug mission

A broken tag can make the browser guess. Browsers are forgiving, they do not show errors for bad HTML, they just do their best, and that is why such bugs hide.

{{exercise:s04-html-anatomy-link-debug}}

> **Common mistake:** Trusting that "it looks fine" means "the HTML is fine". A browser repairs broken HTML silently; the repaired tree may differ from what you wrote.

## Boss challenge

You have read tags, attributes and nesting. Now teach a program to do it.

{{exercise:s04-html-anatomy-inspector}}

## Check yourself

{{check:s04-html-anatomy-quiz:q4}}

Then finish the quiz below.

> **Interview connection:** "What is the difference between HTML, CSS and JavaScript?" A good answer: HTML is structure and content, CSS is presentation, JavaScript is behaviour; as an SDET you test the structure (is the element there?), the behaviour (does it react?) and sometimes presentation (is it visible?). Bonus: mention that the browser builds a tree from the HTML (the DOM).

## What you just unlocked

You can read an element (tag, attributes, text), describe its place in the tree, and recognise a malformed tag. Next: forms, tables, lists and semantic HTML, the elements your tests will touch most.
