> **Mission:** By the end you can find form boxes by their label, test a page with the keyboard only, and catch two accessibility bugs with a real test.

**Time:** about 25 minutes. **Needs:** `s04-accessibility-roles-names` (roles and names) and `s08-forms-inputs`. **Practice page:** the Accessibility lab at `/lab/a11y-form.html`.

## Hook

A teammate says: "The sign up page works. My test is green." Then a user who cannot use a mouse writes in. She cannot reach the `Create account` button with the Tab key. The test used the mouse, so it never noticed. This lesson shows how to write tests that use the page the way she does.

## Code you will see

| Code | Plain meaning |
|---|---|
| `getByLabel('Full name')` | find a box by its label text |
| `getByRole('button', { name: 'Create account' })` | find a button by what it is and what it is called |
| `getByRole('status')` | find the message area that speaks updates aloud |
| `page.keyboard.press('Tab')` | press one key |
| `expect(x).toBeFocused()` | check that `x` has the keyboard focus |
| `expect(x).toBeHidden()` | check that `x` is not shown |

Each test starts with:

```js
await page.goto('/lab/a11y-form.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

The page has two sides. The **good page** works for everyone. **Broken copies** have one planted bug each. A good test passes on the good page and fails on a broken copy. The academy turns the bugs on for you when it checks your work.

## Concept 1: Semantic HTML, landmarks, labels and alt text

Look at two buttons. Both look the same on screen.

```html
<button type="submit">Create account</button>
<div class="btn">Create account</div>
```

The first is a real button. The browser gives it a role, a name, a place in the Tab order and the Enter and Space keys. The second is only a box with text. It has none of these.

**Semantic HTML** means you pick the element that matches the meaning. A button for actions, a link for places, a `label` for a box. The browser then tells assistive tools (such as a screen reader, which reads the page aloud) what each thing is. If you need the basics of roles and names again, read `s04-accessibility-roles-names`.

Four parts of the lab page matter here:

- **Landmarks** are big areas of the page. `header` is the `banner` role, `nav` is `navigation` and `main` is `main`. A screen reader user can jump from one landmark to the next.
- **Labels** name a box. `<label for="email">Email address</label>` joins the text to the box.
- **Alt text** names an image: `<img alt="Academy logo">`.
- A **placeholder** is a grey hint inside a box. It is not a label. It disappears when you type.

```diagram
 header  (banner)       Back to labs
 nav     (navigation)   Sign up   Help
 main    (main)         Create your account
                         [logo: alt "Academy logo"]
                         Full name  [______]   <- label
                         Email      [______]
                         [ Create account ]    <- real button
```

What you will see in a test: `page.getByRole('banner')`, `page.getByRole('navigation', { name: 'Main' })` and `page.getByRole('main')` each find one element on the good page.

> **Analogy:** A label is the name on a mailbox. A placeholder is a sticky note inside it. If the name is missing, the mail carrier cannot tell which box is yours.

> **Common mistake:** finding a box with `getByPlaceholder` or a CSS id. Your test passes even when the label is gone. Then the bug reaches a real user. Use `getByLabel`.

{{check:s21-a11y-semantics-keyboard-quiz:q1}}

{{exercise:s21-a11y-semantics-keyboard-label-quickwin}}

In plain English: use real elements, give every box a label and every image alt text. Find things the way a user does.

## Concept 2: The keyboard, Tab order and focus

Put your mouse away. Press the Tab key on the lab page. Focus moves from one control to the next. **Focus** is the control that gets your key presses right now. The page draws a blue outline around it.

On the good page, Tab visits these stops in this order:

```diagram
 Tab 1  Back to labs   (link)
 Tab 2  Sign up        (link)
 Tab 3  Help           (link)
 Tab 4  Full name
 Tab 5  Email address
 Tab 6  Password
 Tab 7  terms checkbox
 Tab 8  Create account (button)
 Tab 9  Open help      (button)
```

The order follows the order in the page. That is the **reading order**. People get lost when Tab jumps around. A positive `tabindex` such as `tabindex="1"` forces an element to the front and breaks the order. Avoid it.

Two keys press a real button: **Enter** and **Space**. A `div` does neither, and Tab skips it. So a keyboard user cannot reach it at all.

```js
await page.getByLabel('I accept the terms').focus();
await page.keyboard.press('Tab');
await expect(page.getByRole('button', { name: 'Create account' })).toBeFocused();
```

You will see: the test passes on the good page. On the copy with the `div` button, the role query finds nothing, so the test fails. That failure is what you want.

> **Analogy:** Tab order is the order of seats in a bus. If seat 8 is at the front, the driver reads the list wrong.

> **Common mistake:** using `click()` for everything. A click works on a `div` button. A keyboard cannot reach it. Press a key in at least one test.

{{check:s21-a11y-semantics-keyboard-quiz:q2}}

In plain English: Tab moves focus in reading order. Enter and Space work on real buttons only.

## Debug mission

This test passes on the good page. It also passes on two broken copies: one has no labels, and one has a `div` button. Find out why, and fix it.

{{exercise:s21-a11y-semantics-keyboard-weak-test-debug}}

The cause: a CSS id such as `#email` still finds the box when the label is gone. `getByText('Create account')` still finds a `div`. Both let a bug through. `getByLabel` and `getByRole` look for what a user needs.

## Concept 3: Dialogs, Escape, focus return and live regions

The lab has a button `Open help`. It opens a **dialog**. A dialog is a small window on top of the page. Here is what a good one does, step by step:

1. You press Enter on `Open help`. The dialog appears.
2. Focus moves into the dialog, onto `Close`.
3. Tab and Shift+Tab stay inside. There are two buttons: `Contact support` and `Close`. Focus wraps from the last to the first. This is a **focus trap**, and here it is wanted.
4. You press Escape. The dialog hides.
5. Focus goes back to `Open help`. This is **focus return**. Without it, a keyboard user starts again at the top of the page.

```js
await opener.focus();
await page.keyboard.press('Enter');
await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
await page.keyboard.press('Escape');
await expect(dialog).toBeHidden();
await expect(opener).toBeFocused();
```

Now live regions. A **live region** is a part of the page that a screen reader reads aloud when its text changes. The sign up form has one: a paragraph with `role="status"` and `aria-live="polite"`. Polite means it waits until the reader is quiet. When you submit a good form it says `Account created for sam@example.test`. A user who cannot see the page hears it. In a test you find it with `getByRole('status')`.

> **Common mistake:** a message that appears on screen but is not in a live region. Sighted users see it. Screen reader users hear nothing.

{{check:s21-a11y-semantics-keyboard-quiz:q4}}

In plain English: a dialog must trap Tab, close with Escape and give focus back. Messages need a live region.

## Boss challenge

Finish a keyboard-only test of the dialog and of the Tab order. No mouse. Your test must fail on a broken copy where Escape does nothing and on a copy where Tab order is wrong.

{{exercise:s21-a11y-semantics-keyboard-dialog-boss}}

## Check yourself

The end quiz has six questions.

{{check:s21-a11y-semantics-keyboard-quiz:q3}}

> **Interview connection:** "How do you test accessibility by hand and in code?" A good answer says: use only the keyboard, check Tab order, focus, Escape and focus return. Find elements by role and label in tests. Say that a test passing with a mouse does not prove keyboard users can use the page.

## What you just unlocked

You can test labels, roles, Tab order, dialogs and live regions. Next you will learn what the standard (WCAG) asks for and what automatic tools can and cannot find.
