> **Mission:** By the end you can write a short Playwright test against a real page in a timed round. You can also say why your checks would catch a defect.

**Time:** about 40 minutes. **Needs:** `s07-assertions-core` and `s07-locator-best-practices`.

## Hook

The interviewer shares a link to a small web page and says: "Write a test for the sign-up form. You have 25 minutes." Nobody gave you a template. You must open the page, find the controls, check the result and explain your choices. This lesson is a safe copy of that round. It uses the practice pages of the academy, with made-up data.

## The round format

This is a **timed round**. You write a Playwright test file against a page that is already running.

- **Give yourself about 30 minutes** for the whole round. The tasks below have their own timers: 10, 10 and 12 minutes.
- The exercises here are slow because they start a real browser. Each one takes about 1 to 2 minutes to run. In a real round, run your test after each small step, not only at the end.
- You can write JavaScript or TypeScript.

**What interviewers look at**

- Do you find controls the way a user does: by role, label and visible text?
- Does each test check a result a user would care about?
- Would your test fail if the page had a defect?
- Do you use `await` and the built-in waiting, and no fixed sleeps?
- Do you say what each test must prove?

```diagram
  open page -> pick one behaviour -> write the steps -> write the check
       ^                                                      |
       +------ run, read the failure, fix ---------------------+
```

This academy cannot judge how well you speak. It runs your test on the healthy page and on pages with planted defects. A test that does not fail on a defect is not validated.

In plain English: a good test passes on a good page and fails on a broken page. You must show both.

## How to think aloud

- Before you type, say the behaviour: "A visitor fills the form and sees a confirmation."
- While you type a locator, say why: "I use the label, because a user sees the label."
- When a test fails, read the first line of the error out loud. Say what it tells you.
- When the test is green, ask: "What defect would still pass?"

> **Analogy:** A test is a smoke alarm. An alarm that never rings is no help. You test the alarm by making a little smoke.

## Code you will see

| You will see | It means |
|---|---|
| `page.getByLabel('Full name')` | the field with the label "Full name" |
| `page.getByRole('button', { name: 'Create account' })` | a real button with that name |
| `page.getByTestId('add-to-cart')` | an element with the attribute `data-testid="add-to-cart"` |
| `await expect(locator).toHaveText('...')` | wait until the text is right, or fail |
| `toBeFocused()` | the element has the keyboard focus |
| `// 👉 YOUR TURN` | the place you change |

## Task 1: the sign-up page (10 minutes)

The page `/lab/a11y-form.html` has four fields and a button. After a good sign-up, a message appears. Its text is `Account created for` and then the email.

```diagram
  Full name       [ Sam Test           ]
  Email address   [ sam@example.test   ]
  Password        [ ************       ]
  [x] I accept the terms
  [ Create account ]     status: Account created for sam@example.test
```

Look at how the test finds each control. It uses the **label**. If a developer removes the labels, `getByLabel` finds nothing and the test fails. That is good news: the page is no longer accessible.

> **Common mistake:** falling back to `getByPlaceholder` or a CSS class when a label locator fails. The failure is a real finding. Report it, do not hide it.

{{check:iv-round-playwright-coding-quiz:q1}}

{{exercise:iv-round-playwright-coding-signup}}

In plain English: find things the way a user finds them.

## Task 2: tests that cannot fail (10 minutes)

Here is a test that looks fine:

```js
await expect(page.getByTestId('add-to-cart')).toBeVisible();
```

It runs on the German page. It passes when the button says `In den Warenkorb`. It also passes when the button says `Add to cart`. The check is **weak**: it accepts a defect.

A weak check has a recognisable shape: it checks that something exists, but not what it says or does. To find the weakness, ask: "What wrong page would still pass?"

{{check:iv-round-playwright-coding-quiz:q2}}

Another cause of a test that cannot fail is a missing `await`. Without it, the check may not finish before the test ends.

{{check:iv-round-playwright-coding-quiz:q3}}

Your debug mission is to make two weak tests strong.

{{exercise:iv-round-playwright-coding-language}}

In plain English: a check must name the exact thing it expects.

## Task 3: the help dialog with the keyboard (12 minutes)

This is the boss task. A dialog is a small window on top of the page. A keyboard user must be able to use it without a mouse. Three rules make it work:

1. When it opens, focus moves into the dialog, to the `Close` button.
2. The Escape key closes it.
3. After it closes, focus returns to the button that opened it.

```diagram
  [Open help]  --Enter-->  +--------------+
       ^                   | Help         |
       |                   | [Contact]    |
       +----Escape/Close---| [Close]  <-- focus here
                           +--------------+
```

Say the three rules before you type. Then write one line for each rule.

> **Common mistake:** testing only that the dialog opens. The planted defect here still opens the dialog. It ignores Escape and loses the focus. You find it only when you test all three rules.

{{check:iv-round-playwright-coding-quiz:q4}}

{{exercise:iv-round-playwright-coding-dialog}}

## Review your round

- [ ] Does each test have one clear behaviour in its name?
- [ ] Are all locators based on role, label or visible text, with test ids only when needed?
- [ ] Does every `expect` have `await`?
- [ ] Is there no fixed sleep?
- [ ] For each test, can I name a defect that would make it fail?
- [ ] Did I read each failure message before I changed anything?

{{check:iv-round-playwright-coding-quiz:q5}}

## Check yourself

The end quiz has five questions about locators, weak checks, `await` and focus.

> **Interview connection:** "How do you choose a locator?" A good answer prefers role and label, because users see them. It uses test ids when no good role exists. It avoids long CSS and XPath paths because they break when the layout changes.

## What you just unlocked

You practised three Playwright tasks in a timed format. You also practised the question "what defect would still pass?". Next, practise the API round: `iv-round-api-coding`.
