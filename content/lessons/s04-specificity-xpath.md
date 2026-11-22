> **Mission:** By the end you can predict which CSS rule wins a conflict (specificity), and write basic XPath expressions, while knowing when XPath is the wrong tool.

**Hook:** A designer swears the Save button must be red. The browser shows blue. Nobody changed anything. The truth is that two rules fought, and one of them was stronger in a way that has nothing to do with order or length. As a tester you meet the same fight when two selectors could match the same element. Let's learn the scoring system.

## Concept 1: Specificity, the scoreboard for selectors

When several CSS rules target the same element, the browser needs a winner. It gives each selector a score of three numbers. It compares them from left to right.

```diagram
   [ ids , classes , tags ]
      |       |         |
      #x    .x  [a]   p  li  ::before
            :hover
   compare left to right; first difference decides
```

- **Ids** (`#save`): the strongest score.
- **Classes, attributes and pseudo-classes** (`.btn`, `[type="email"]`, `:hover`): the middle score.
- **Tags and pseudo-elements** (`button`, `li`, `::before`): the weakest score.
- `*` and combinators score 0.

Examples: `#save` = [1,0,0]. `.toolbar .actions .btn` = [0,3,0]. The id wins even though the other selector has more pieces.

> **Analogy:** Think of a sports league table where gold medals always outrank any number of silver medals, and silver outranks any number of bronze. Counting total medals is the wrong way to rank.

If the scores tie exactly, the **later** rule wins (this is the "cascading").

> **Common mistake:** Adding the three numbers into one total. One id is not "worth 100 classes", but it is worth MORE than any number of classes.

Why testers care: a selector like `#app .page .row div button` is tied to the page structure, so it breaks often. Also, when a style does not apply, specificity is usually the reason.

{{exercise:s04-specificity-xpath-calculator}}

{{check:s04-specificity-xpath-quiz:q2}}

## Debug mission

{{exercise:s04-specificity-xpath-winner-debug}}

> **Common mistake:** Fighting specificity with `!important` or by adding more ids. It starts an arms race; lowering the other rule's specificity or reordering is cleaner.

{{check:s04-specificity-xpath-quiz:q1}}

## Concept 2: XPath, a second addressing system

**XPath** is another way to point at elements, written as a path through the DOM tree. It reads like directions:

| XPath | Reads as |
|---|---|
| `//button` | any button anywhere |
| `//form/input` | an input that is a direct child of a form |
| `//input[@name='coupon']` | an input whose name attribute is coupon (`@` = attribute) |
| `//a[normalize-space()='Docs']` | an a whose trimmed text is exactly Docs |
| `//a[contains(., 'Docs')]` | an a whose text contains Docs |
| `//tr[td='Cake']//button` | the button inside the row that has a td saying Cake |
| `//input[@name='coupon']/ancestor::form` | climb UP to the form around it |
| `(//tbody/tr)[last()]` | the last row |

```diagram
 //tr[td='Cake']//button

 tbody
  |-- tr  (td: Tea)
  |-- tr  (td: Cake)  <-- has a td with text Cake  (the predicate)
  |        +-- td
  |             +-- button   <-- //button below that row
  +-- tr  (td: Jam)
```

In Playwright a string that starts with `//` is treated as XPath automatically (or write `xpath=//...`).

> **Analogy:** CSS is "the green house on Maple Street". XPath can also say "the person whose name tag says Cake, then walk up to the house they live in". It can read text and walk in any direction.

**When NOT to overuse it:**
- XPath copied from developer tools, like `/html/body/div[2]/div[1]/button`, is the most fragile locator there is.
- Position conditions (`tr[1]`, `div[3]`) break when content moves.
- If a role, label, test id or short CSS selector can do the job, use that: it is shorter and closer to what the user sees.
- Good uses: pick a row by its text, climb to a parent, match on text when no attribute helps.

{{check:s04-specificity-xpath-quiz:q4}}

## Boss challenge

{{exercise:s04-specificity-xpath-boss}}

## Check yourself

{{check:s04-specificity-xpath-quiz:q6}}

Then finish the quiz below.

> **Interview connection:** "CSS or XPath for locators?" A good answer: CSS is faster to read and write, so it is the default. XPath can walk upward and match by text, so use it when you need that. Avoid absolute and positional XPath. Prefer role, label or test-id locators when the framework offers them.

## What you just unlocked

You can score selectors, explain which style rule wins, and write XPath that survives a layout change. Next: the **DOM** itself, how the page changes while you use it, and how clicks travel through it.
