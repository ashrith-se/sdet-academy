> **Mission:** Project 1, the Locator Detective: inspect a realistic page, rank candidate selectors by robustness, and write locators that still catch their suspect after the page is redesigned.

**Hook:** Friday, 17:30. The designers push a "small visual refresh". On Monday your whole test suite is red, but nothing is actually broken: only the *addresses* changed. Today you play detective: collect clues, rank the suspects, and choose the locator that outlives the refresh. This lesson uses everything from Stage 4: HTML structure, selectors, roles and names, and attributes.

## Concept 1: Collect clues before you choose

Open the page you must test and look at the element with developer tools (F12, then the Elements tab, or right-click, Inspect). Read its HTML like a detective reads a crime scene:

```diagram
  <button class="btn buy css-1x9fz2" aria-label="Add Cake to cart" data-testid="add-cake">Add</button>
           \_______ styling _______/  \__ meant for people __/  \__ meant for tests __/
              may change                    stable                   stable
```

Clues by reliability (most robust first):

| Tier | Clue | Why |
|---|---|---|
| 1 | role + accessible name, `data-testid` | built for users and tests; survive redesigns |
| 2 | `name`, `type`, `aria-label`, `href`, `for`/label text | part of the page's contract |
| 3 | stable `#id` of a container (not generated) | stable only if humans chose it |
| 4 | visible text | stable until copy or translation changes |
| 5 | classes | styling; change often, may be generated |
| 6 | position (`:nth-child`), tag depth, copied XPath | break on any layout change |

> **Analogy:** Evidence quality. A fingerprint (test id, role+name) is better than "the person in a blue coat" (class), which is better than "the third person from the left" (position).

Penalties for generated-looking tokens (`css-1x9fz2`, `ember1234`) and long chains apply too. You will teach the computer your rubric in the first exercise.

{{exercise:s04-locator-detective-rank}}

{{check:s04-locator-detective-quiz:q1}}

## Concept 2: Narrow until there is exactly one

A selector is only good when it matches **exactly the element you mean**, no more, no fewer.

- Too many matches? Add a stable clue (`name`, `aria-label`) or scope to a stable ancestor (`#checkout input[name="email"]`).
- Zero matches? You may have used a changed class, a wrong attribute value, or the element sits in an iframe or shadow root.
- Look-alikes (the footer's Subscribe button, the newsletter email box) are the detective's decoys.

> **Common mistake:** Reaching for `.first()` or `.nth(2)` to silence "found 3 elements". It hides the real clue you were missing and breaks when the order changes.

{{check:s04-locator-detective-quiz:q2}}

## Debug mission: the redesign

{{exercise:s04-locator-detective-fragile-debug}}

> **Common mistake:** Fixing the broken selector by adjusting the position (`nth-child(3)` instead of `(2)`). It will break again on the next redesign.

## Concept 3: When there is no perfect clue

Sometimes an element has no id, label or test id (like a price in a card). Then you describe it by its **relationship** to something stable: "the price paragraph next to the heading that says Jam". That can be written with XPath (`//h3[normalize-space()='Jam']/following-sibling::p[1]`) or Playwright text selectors (`article:has-text("Jam") .price`, but beware classes). Also consider asking developers for a `data-testid`: a one-line change that makes every future test cheaper. Good testers *request testability*.

## Boss challenge: the case files

Seven suspects, two versions of the page. This is Project 1 of the academy: a small web fundamentals playground where you apply selectors, roles, names and structure.

{{exercise:s04-locator-detective-case-files}}

## Check yourself

{{check:s04-locator-detective-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "Tell me about a time a locator broke, or how do you pick locators?" A good answer: I prefer role and name or test ids because they describe purpose, I scope to a stable container, I avoid positions and generated classes, I check that the locator matches exactly one element, and I ask developers for test ids when the page lacks good hooks.

## What you just unlocked

You can inspect a page, rank candidate locators, write ones that survive a redesign and justify your choice. That completes Stage 4 foundations. Stage 5 starts with **Git**, the safety net for every change you make from now on.
