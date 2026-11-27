> **Mission:** By the end you can explain WCAG in plain words, say what automatic checks can and cannot find, and write basic accessibility checks with Playwright.

**Time:** about 25 minutes. **Needs:** `s21-a11y-semantics-keyboard`. **Practice page:** the Accessibility lab at `/lab/a11y-form.html`.

## Hook

A team runs an automatic accessibility tool. It reports "0 problems". They ship. A week later a blind user says the checkout cannot be used. The tool was not lying. It can only check some things. This lesson shows which things, and what a tester must check by hand.

## Code you will see

| Code | Plain meaning |
|---|---|
| `toHaveAttribute('alt', 'Academy logo')` | check that an attribute has this value |
| `toHaveAccessibleName('Create account')` | check the name a screen reader would say |
| `toHaveAccessibleDescription('At least 8 characters')` | check the extra hint a screen reader would say |
| `toBeFocused()` | check that the element has keyboard focus |
| `getByRole('banner')` | find a landmark or control by its role |

## Concept 1: WCAG in plain words

**WCAG** stands for Web Content Accessibility Guidelines. It is a public list of rules that make web pages usable for more people. Governments and companies use it in contracts and laws.

WCAG groups its rules under four ideas. Each idea starts with a question about the user:

| Idea | Question | Example |
|---|---|---|
| **Perceivable** | Can the user see, hear or read it? | Images have alt text |
| **Operable** | Can the user use it with a keyboard? | Every button is reachable with Tab |
| **Understandable** | Does it make sense? | Errors say what to fix |
| **Robust** | Does it work with assistive tools? | Controls have a role and a name |

In plain English: the four ideas are see it, use it, understand it, and works with tools.

Each rule has a **level**. Level **A** is the minimum. Level **AA** is the usual goal for most teams and laws. Level **AAA** is the highest. Many sites do not reach AAA, because some AAA rules cannot apply to every page.

What you will see in the lab: the missing alt text bug breaks "Perceivable". The `div` button breaks "Operable" and "Robust". The Tab order bug breaks "Operable".

> **Analogy:** WCAG is like building rules for a public building. Ramps, signs and wide doors. A floor plan can pass the rules and still have a locked door, so a person must walk through it too.

> **Common mistake:** saying "we are WCAG compliant" after one tool run. Compliance needs a level (for example AA) and checks by a person.

{{check:s21-a11y-wcag-tooling-quiz:q1}}


## Concept 2: What automation can and cannot find

An automatic tool reads the page and checks rules. It can find a missing `alt`, a box with no label, a button with no name, or text with too little colour contrast. These are facts in the HTML.

It cannot judge meaning. Look at this:

```html
<img src="chart.png" alt="image">
```

The tool sees an `alt`. The rule passes. But a user hears "image" and learns nothing. Only a person can say if the text is useful. Likewise a tool cannot tell if the Tab order makes sense, if a dialog gives focus back, or if the page works with a screen reader.

Teams often say that automatic tools find about a third to a half of the problems. Treat this as a rough guide, not an exact number. The rest needs people:

- Use only the keyboard. Check Tab order, focus, Escape and focus return.
- Use a screen reader and listen to the page.
- Zoom the page to 200% and check it still works.
- Read the error messages. Do they say what to fix?

```diagram
 Problems on a page
 +--------------------------+----------------------------+
 | Tools can find (some)    | People must check          |
 | - missing alt            | - is the alt text useful?  |
 | - no label               | - is the Tab order logical |
 | - low colour contrast    | - does focus return?       |
 | - no button name         | - does it work by ear?     |
 +--------------------------+----------------------------+
```

> **Analogy:** An automatic check is a spell checker. It finds `teh`. It cannot tell if the story makes sense.

> **Common mistake:** "The tool shows 0 problems, so the page is accessible." Zero findings means zero findings for the rules the tool knows.

{{check:s21-a11y-wcag-tooling-quiz:q2}}

In plain English: tools check facts in the HTML. People check meaning and real use.

## Concept 3: Basic checks with Playwright

You do not need extra tools to write useful accessibility checks. Playwright can check roles, names, descriptions, attributes and focus. These assertions exist in the Playwright version the academy uses (1.63.0).

```js
await expect(page.getByRole('main')).toBeVisible();
await expect(page.getByTestId('logo')).toHaveAttribute('alt', 'Academy logo');
await expect(page.getByRole('button', { name: 'Create account' })).toHaveAccessibleName('Create account');
await page.keyboard.press('Tab');
await expect(page.getByRole('link', { name: 'Back to labs' })).toBeFocused();
```

An **accessible description** is the extra hint a screen reader says after the name. It comes from `aria-describedby`, which points to another element:

```html
<label for="pw">Password</label>
<input id="pw" type="password" aria-describedby="pw-hint">
<p id="pw-hint">At least 8 characters</p>
```

A screen reader says: "Password, edit text, At least 8 characters". The test is `toHaveAccessibleDescription('At least 8 characters')`.

Use `getByRole` as your main way to find things. If the role or name is wrong, the locator finds nothing and the test fails. That is a free accessibility check. Keep `getByTestId` for things with no role, such as the logo here.

A test like this passes on the good page. It fails on the copy with a `div` button (no role) and on the copy with no `alt`.

> **Common mistake:** checking that an element exists, but not its name. A button with no name still exists. Check the name.

{{check:s21-a11y-wcag-tooling-quiz:q3}}

In plain English: use roles, names, attributes and focus checks. They find bugs without any extra tool.

## Concept 4: Approved tooling and reading an axe result

**axe** (from the axe-core project) is a popular tool that runs rules on a page and returns a list of problems. It can be called from a Playwright test.

**The academy does not run axe.** It is not installed. Adding a tool needs approval first. On a organization device, you only install what is approved. So this lesson teaches axe as an idea. You learn to read its results, because that skill is the same later.

An axe result is an object. These are the parts you need:

```js
const result = {
  violations: [                       // rules that FAILED
    {
      id: 'label',                    // the rule name
      impact: 'critical',             // minor, moderate, serious or critical
      help: 'Form elements must have labels',
      nodes: [                        // the broken elements
        { target: ['#email'] },
        { target: ['#password'] },
      ],
    },
  ],
  passes: [ /* rules that passed */ ],
  incomplete: [ /* a person must check these */ ],
};
```

Read it from the top. `violations` has one entry for each broken rule. Each entry has `nodes`, one for each broken element. The sample above has 1 rule and 2 elements. `incomplete` means "the tool could not decide".

Map each finding to a fix:

| Rule id | Meaning | Fix |
|---|---|---|
| `label` | A box has no label | Add a `<label for>` or `aria-label` |
| `image-alt` | An image has no alt | Add `alt="short meaning"` |
| `button-name` | A button has no name | Add text or `aria-label` |
| `color-contrast` | Text is hard to read | Use darker text or a lighter background |

Then write a Playwright check so the bug cannot return.

> **Interview connection:** "Would you use axe?" A good answer says: yes if approved, as one layer with fast, repeatable checks. It cannot replace keyboard tests, screen reader checks and a person's judgement. Say that you read violations, nodes and impact.

{{check:s21-a11y-wcag-tooling-quiz:q4}}

{{exercise:s21-a11y-wcag-tooling-fix-table}}

In plain English: axe returns violations, and each violation lists broken elements. Here you only read the result. The academy does not run axe.

## Debug mission

A team reads a sample result and reports "3 problems". The page really has 4 broken elements. Fix the code that counts them.

{{exercise:s21-a11y-wcag-tooling-axe-count-debug}}

The cause: the code added 1 for each rule. A rule can break many elements, so you add the `nodes` of each rule.

## Boss challenge

Write three checks: the logo `alt`, the button's accessible name and a password hint's accessible description. Your checks must fail on a copy with no alt and on a copy with a `div` button.

{{exercise:s21-a11y-wcag-tooling-basic-checks-boss}}

## Check yourself

The end quiz has six questions.

{{check:s21-a11y-wcag-tooling-quiz:q5}}

{{check:s21-a11y-wcag-tooling-quiz:q6}}

## What you just unlocked

You can explain WCAG, say what tools miss, and write basic accessibility checks. Next in this stage you will look at other browsers, screen sizes, languages and pictures.
