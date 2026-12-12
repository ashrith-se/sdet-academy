> **Mission:** By the end you can read an element's role and name, find it with `getByRole`, and fix a control that has no name.

**Hook:** A blind user opens the shop with a screen reader and hears "button, button, button, link, link". Nothing says what any of them do, because the buttons are icons with no names. The same page makes `getByRole('button', { name: 'Search' })` fail for your test. One missing label hurts the user and the test at once. That is why testers care about accessibility.

## Concept 1: Roles say what something IS

A **screen reader** is a tool that reads the page aloud. It needs to know what each element *is*: a button, a link, a heading or a checkbox. That is the element's **role**. Most roles come for free from semantic HTML:

| HTML | Implicit role |
|---|---|
| `<button>` | button |
| `<a href>` | link |
| `<h1>`...`<h6>` | heading |
| `<input type="checkbox">` | checkbox |
| `<input type="text">`, `email` | textbox |
| `<nav>`, `<main>` | navigation, main |
| `<ul>` / `<li>` | list / listitem |
| `<img alt="...">` | img |

**ARIA** (Accessible Rich Internet Applications) adds attributes such as `role="alert"` and `aria-label="..."` for cases HTML cannot express. First rule of ARIA: *use the native element if one exists*. `<div role="button">` needs extra work (keyboard, focus) that `<button>` includes for free.

> **Analogy:** Roles are the signs on doors: "Exit", "Toilets", "Lift". A building with signs can be used by anyone. A building without signs can be used only by people who already know it.

```diagram
 <button>Pay now</button>
    |          |
  role=button  name="Pay now"
          screen reader says: "Pay now, button"
          Playwright: getByRole('button', { name: 'Pay now' })
```

{{exercise:s04-accessibility-roles-names-implicit-role}}

> **Common mistake:** Building a "button" from a `div`. It looks right, but it has role `generic`, so a screen reader says nothing useful and `getByRole('button')` finds nothing.

{{check:s04-accessibility-roles-names-quiz:q2}}

## Concept 2: Accessible names say WHICH one it is

Two buttons both have role `button`. The **accessible name** tells them apart. Where it comes from (simplified, strongest first):

1. `aria-labelledby`: points at another element whose text is the name
2. `aria-label`: a text attribute
3. a connected `<label>` (form fields)
4. `alt` text (images)
5. the element's own text (buttons, links, headings)
6. `title`, then (inputs only) `placeholder` as weak fallbacks

```diagram
  <label for="em">Email</label>      name of the input  = "Email"
  <input id="em" type="email">       role = textbox

  <button aria-label="Close dialog">X</button>
        name = "Close dialog"   (not "X": aria-label wins)

  <img src="logo.png" alt="Organization logo">   role=img name="Organization logo"
```

Why testers care: if an element has no name, you cannot write a good role-based locator for it. A user cannot find it either. An empty name is a **finding** (a problem to report).

> **Common mistake:** Using a placeholder as the only label. It vanishes when you type and is only a weak fallback name.

{{exercise:s04-accessibility-roles-names-identify}}

{{check:s04-accessibility-roles-names-quiz:q4}}

## Concept 3: Why this drives getByRole

Playwright's `getByRole(role, { name })` asks the browser: "give me the element that is a *button* named *Pay now*". It ignores classes, ids and nesting. Role-based locators have three good points:
- They survive redesigns. Classes can change, but roles and names stay.
- They read like what a user does ("click the Pay now button").
- They fail loudly when the page is not accessible. That is a free accessibility check.

Use role locators first. If they do not work, try label, text, test id, and then CSS (your Stage 7 plan).

In plain English: find things the way a user would, by what they are and what they are called.

Honest note: this lesson uses a simple version of the naming rules. The real browser has more rules. The exercises that load a page use the real browser.

## Debug mission

{{exercise:s04-accessibility-roles-names-fix-debug}}

## Boss challenge

{{exercise:s04-accessibility-roles-names-name-boss}}

## Check yourself

{{check:s04-accessibility-roles-names-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "Why prefer getByRole over CSS selectors?" A good answer: roles and names match what users and screen readers see. They stay stable when the code changes. If you cannot find an element by role, the page often has a real accessibility problem.

## What you just unlocked

You can say which role and name an element has, fix elements that lack them, and explain why role locators are sturdy. Next up: the **Locator Detective** project, where you use everything from Stage 4.
