> **Mission:** By the end you can write CSS selectors (tag, class, id, attribute and combinators) that point at exactly the element you mean, and you can explain why one selector is sturdy and another is fragile.

**Hook:** A tester writes `div:nth-child(3) > div > button` for the Buy button. It works on Monday. On Tuesday a designer adds a banner and the test points at nothing. The button never moved on screen, but its *address* did. Today you learn to write addresses that stay valid after the furniture moves.

## Concept 1: A selector is an address label

A **CSS selector** (CSS = Cascading Style Sheets) is a short pattern that says "the elements that look like this". Designers use selectors to say what to paint; testers use the same selectors to say what to click.

> **Analogy:** A selector is an address label. `button` is "any building of type button". `#login` is "the building with the unique number login". `.card` is "all buildings painted with the card colour".

| Selector | Meaning | Example match |
|---|---|---|
| `button` | tag (type) | every `<button>` |
| `.card` | class | every element with `class="card"` |
| `#login` | id (unique name) | the one element with `id="login"` |
| `[type="email"]` | attribute equals | `<input type="email">` |
| `[href^="/docs"]` | attribute starts with | links to /docs... |
| `button.primary` | tag AND class together (no space) | `<button class="primary">` |

```diagram
 <button id="buy" class="btn primary" type="submit">
          |        \_____________/       |
        #buy        .btn  .primary   [type="submit"]
 all of these select the same element
```

Other attribute forms: `[a^="x"]` starts with, `[a$="x"]` ends with, `[a*="x"]` contains.

{{exercise:s04-css-selectors-classify}}

> **Common mistake:** Putting a space inside a compound selector. `button.primary` means "a button that has class primary". `button .primary` (with a space) means "anything with class primary somewhere INSIDE a button".

## Concept 2: Combinators describe relationships

**Combinators** connect selectors using the family tree from the HTML lesson:

| Combinator | Reads as | Example |
|---|---|---|
| space | descendant (any depth) | `form input` |
| `>` | direct child only | `ul > li` |
| `+` | the sibling right after | `h2 + p` |
| `~` | any later sibling | `h2 ~ p` |
| `,` | OR (a group) | `h1, h2` |

```diagram
 <div>              div p   -> A and B   (anywhere inside)
   <p>A</p>         div > p -> A         (direct child only)
   <section>
     <p>B</p>
   </section>
 </div>
```

> **Analogy:** `form input` is "any input in this house, any room". `form > input` is "an input standing right in the front hall".

{{check:s04-css-selectors-quiz:q2}}

## Concept 3: Choose the stable parts of an address

Which parts of an element change often, and which are promises?

- **Often change:** class names (styling), wrapper divs, element order (`:nth-child`), long chains of tags.
- **Usually stable:** `id` of key containers, `name`, `type`, `data-` attributes made for testing (`data-testid`), `aria-label`.

So prefer `#checkout input[name="coupon"]` over `.row:nth-child(2) .field`. Notice that scoping with a stable container (`#checkout`) also solves ambiguity: two inputs both named `email` (checkout and newsletter) become distinguishable.

> **Common mistake:** Making a selector as long as the HTML path copied from developer tools. Long paths are exact addresses of today's layout, and break at the first renovation.

{{check:s04-css-selectors-quiz:q3}}

## Debug mission

Four selectors point at the wrong door. Count how many elements each one really hits.

{{exercise:s04-css-selectors-debug}}

> **Common mistake:** Trusting a selector because it matches *something*. A good selector matches exactly what you mean: one element (or the intended set).

## Boss challenge

Write selectors for a checkout page, then watch them face a redesign.

{{exercise:s04-css-selectors-boss}}

## Check yourself

{{check:s04-css-selectors-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "How do you choose a selector so the test does not break when the UI changes?" A good answer: prefer stable, meaningful attributes (data-testid, name, role/label) over styling classes and positions; keep selectors short; scope to a stable container; check that it matches exactly one element.

## What you just unlocked

You can read and write selectors and judge their robustness. Next: **specificity** (which CSS rule wins) and **XPath**, a second addressing system.
