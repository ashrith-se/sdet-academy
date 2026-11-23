> **Mission:** By the end you can tick and un-tick boxes, choose radio buttons, choose an item from a drop-down list, and fill a whole form.

**Time:** about 15 minutes. **Needs:** the lesson "Actions 1: click, double-click, right-click, fill and press".

## Hook

A sign-up test passes on Monday. On Tuesday it fails. The test clicked the "newsletter" box to tick it. But the box was already ticked, so the click un-ticked it. A test that depends on the starting state of a page is a weak test.

Playwright has better calls for boxes and lists. They check the state first. This lesson shows them.

## Code you will see

| You see | It means |
|---|---|
| `getByLabel('Country')` | Find the control by the text of its label. |
| `getByRole('radio', { name: 'Pro' })` | Find a radio button by its role and its name. |
| `'India'` | Text goes in quotes. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: check boxes and radio buttons

Open `/signup.html`. You see two boxes: **Send me the newsletter** and **I accept the terms**. You also see two radio buttons: **Free** and **Pro**. A **radio button** lets you choose one item out of a group.

You tick a box like this:

```js
await page.getByLabel('I accept the terms').check();
```

Now the box is ticked. Run the same line again. The box is still ticked. `check()` means "make sure this is ticked".

```diagram
  box state    click()      check()      uncheck()
  ---------    --------     --------     ---------
  un-ticked    ticked       ticked       un-ticked
  ticked       un-ticked    ticked       un-ticked
```

`click()` flips the box. `check()` and `uncheck()` set it to the state you want. That is why they are safer.

Radio buttons work with `check()` too:

```js
await page.getByRole('radio', { name: 'Pro' }).check();
```

> **Analogy:** `click` is a light switch that flips. `check` is a note that says "lights must be on". If they are on already, you do nothing.

> **Common mistake:** Using `click()` on a box that may already be ticked. Use `check()` or `uncheck()`.

In plain English: say the state you want, and Playwright makes it so.

{{check:s07-actions-form-controls-quiz:q1}}

### Quick win

Match four form jobs to their method names.

{{exercise:s07-actions-form-controls-quickwin}}

## Concept 2: choose from a drop-down list

The sign-up page has a **Country** list. Its options are Canada, India and United Kingdom. Each option has a visible **label** (the text you read) and a hidden **value** (a short code the page uses). For Canada the value is `ca`.

```js
await page.getByLabel('Country').selectOption('Canada');   // by label
await page.getByLabel('Country').selectOption('ca');       // by value
```

Both lines choose Canada. The text must match exactly. `'canada'` with a small c does not match. Playwright waits for such an option and then fails with a timeout.

```diagram
  <select>  Country
     value="ca"   label "Canada"
     value="in"   label "India"
     value="uk"   label "United Kingdom"

  selectOption('Canada')  -> works
  selectOption('ca')      -> works
  selectOption('canada')  -> waits... then times out
```

You can also choose by position: `selectOption({ index: 1 })`.

> **Analogy:** Ordering at a counter. You say the name on the menu. A short code works too, but only if it is the exact code.

In plain English: `selectOption` takes the exact label or the exact value.

{{check:s07-actions-form-controls-quiz:q2}}

{{check:s07-actions-form-controls-quiz:q3}}

## Concept 3: fill a whole form

Real forms mix all these controls. Fill them in the order a person would. Then click the submit button.

```js
await page.getByLabel('Full name').fill('Ada Tester');
await page.getByLabel('Country').selectOption('India');
await page.getByRole('radio', { name: 'Pro' }).check();
await page.getByLabel('I accept the terms').check();
await page.getByRole('button', { name: 'Create account' }).click();
```

When the form is accepted, the page shows `Account created: SIGN-... (pro plan)`. The ID after SIGN- is different each time, so a test must not expect one exact ID.

If the form is wrong, the page shows red messages instead. For example, an empty name shows `Name is required`.

In plain English: one line per control, then submit.

{{check:s07-actions-form-controls-quiz:q4}}

## Debug mission

The helper `chooseCountry` should pick Canada. It times out instead. Read the line and find out why.

{{exercise:s07-actions-form-controls-debug}}

The reason: the text `canada` is not a label and not a value. Text must match exactly, small and capital letters included.

## Mini boss

Fill the whole sign-up form with every kind of control. Most lines are done. You add three.

{{exercise:s07-actions-form-controls-boss}}

## Check yourself

{{check:s07-actions-form-controls-quiz:q5}}

> **Interview connection:** "Why use `check()` instead of `click()` on a check box?" A good answer: `check()` makes sure the box is ticked and does nothing if it already is. `click()` flips the state, so the test depends on the starting state. `check()` also fails if the box cannot be ticked afterwards, which finds real bugs.

## What you just unlocked

You can fill any normal form. Next you will use the mouse and keyboard in more detail: hover, focus, key combinations and the mouse itself.
