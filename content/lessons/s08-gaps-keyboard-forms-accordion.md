> **Mission:** By the end you can fill and submit a form with the keyboard only. You can check which control has focus. You can open and close an accordion and prove that it really opened.

**Time:** about 18 minutes. **Needs:** `s08-forms-inputs` and `s08-menus-widgets`. **Practice pages:** the Forms lab at `/lab-forms.html` and the Menus lab at `/lab-menus.html`.

## Hook

A customer cannot use a mouse. She presses Tab to move through your form and Enter to send it. The page works for mouse users. For her, Tab jumps to the wrong box and Enter does nothing. A test that only clicks never finds this. In this lesson you test the keyboard path. You also test an accordion, a list of questions that open and close.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.keyboard.press('Tab')` | press one key on the keyboard |
| `await expect(x).toBeFocused()` | check that the keyboard focus is on `x` |
| `locator.focus()` | put the keyboard focus on one element |
| `toHaveAttribute('aria-expanded', 'true')` | check that a button says "I am open" |
| `getByRole('region', { name: '...' })` | find the panel that belongs to a button |

Each test starts like this:

```js
await page.goto('/lab-forms.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Submit and Reset, with the mouse and with the keyboard

**Focus** is the control that gets the next key you press. A box with focus has a bright outline. A person who uses the keyboard changes focus with the Tab key.

The Forms lab has two buttons: `Submit form` and `Reset form`. You can reach the same result in two ways. Click the button, or press Enter while a text box has focus.

Start with an empty form. Click into `Full name` and press Enter:

```js
await page.getByLabel('Full name').click();
await page.keyboard.press('Enter');
await expect(page.getByTestId('form-result')).toContainText('Form has errors. Nothing was submitted.');
```

Expected result: the page shows `Form has errors. Nothing was submitted.` The alert under `Full name` says `Full name is required`.

Now press `Reset form`. Every box is empty again. The errors are gone. The result says `Nothing submitted yet`.

```js
await page.getByRole('button', { name: 'Reset form' }).click();
await expect(page.getByTestId('form-result')).toHaveText('Nothing submitted yet');
await expect(page.getByLabel('Full name')).toHaveValue('');
```

Check the form after the reset. A reset that leaves old text in one box is a real bug.

> **Analogy:** Submit is the post box. Reset is the eraser. Enter in a text box is a shortcut to the post box.

> **Common mistake:** testing only the click on the button. Some users never click it. Add one test that presses Enter.

{{check:s08-gaps-keyboard-forms-accordion-quiz:q1}}

In plain English: Enter in a text box submits the form like the button does. Reset must clear everything.

## Concept 2: Tab order and toBeFocused

Look at the order of the first boxes on the Forms lab page:

```diagram
  Tab ->   Full name  ->  Email address  ->  Password
  <- Shift+Tab
```

Press Tab and the focus moves to the next control in page order. Press Shift and Tab together and it moves back. In a test you write `Shift+Tab`.

You can test the order. Put focus on `Full name`, press Tab twice, and check the focus:

```js
await page.getByLabel('Full name').focus();
await page.keyboard.press('Tab');
await expect(page.getByLabel('Email address')).toBeFocused();
await page.keyboard.press('Tab');
await expect(page.getByLabel('Password')).toBeFocused();
```

Expected result: both checks pass. The page order is Full name, Email address, Password, Age, Phone and Nickname.

`toBeFocused()` waits, like other checks. If the focus is on the wrong box, the error message shows which element has focus. That helps you count the Tab presses.

A good Tab order follows the order on the screen. A bad order jumps around. The user then fills the wrong box. This is why a test for Tab order protects real people.

> **Analogy:** The Tab key is a finger that moves along a row of switches. Each press moves it one switch to the right.

{{check:s08-gaps-keyboard-forms-accordion-quiz:q2}}

{{check:s08-gaps-keyboard-forms-accordion-quiz:q3}}

In plain English: Tab moves the focus forward. Shift+Tab moves it back. `toBeFocused()` proves where it is.

## Debug mission

A test presses Tab and expects the focus on `Password`. It fails with a message that the focus is on `Email address`. Read the message. Count the Tab presses. Then fix the test.

The test also presses Enter on an empty form. A planted bug in the page lets an empty `Full name` pass. Your fixed test must catch it.

{{exercise:s08-gaps-keyboard-forms-accordion-tab-debug}}

The cause: one Tab moves from `Full name` to `Email address`. A second Tab is needed to reach `Password`. The failure message already named the element that had the focus.

## Concept 3: Accordion, expand and collapse

An **accordion** is a list of questions. Each question is a button. Click it and its answer opens. Click again and the answer closes. The Menus lab has three: `What is a locator?`, `What is an assertion?` and `What is auto-waiting?`.

Each button has the attribute `aria-expanded`. It says `false` when the answer is closed and `true` when it is open. The answer panel is a `region` with the same name as its button.

```js
const question = page.getByRole('button', { name: 'What is a locator?' });
const answer = page.getByRole('region', { name: 'What is a locator?' });

await expect(question).toHaveAttribute('aria-expanded', 'false');
await expect(answer).toBeHidden();

await question.click();
await expect(question).toHaveAttribute('aria-expanded', 'true');
await expect(answer).toHaveText('A locator is a way to find one thing on the page.');
```

Expected result: all checks pass. Click the button a second time and `aria-expanded` is `false` again, and the panel is hidden.

Check both parts: the attribute and the panel. A button can say `true` while the panel stays closed. That would be a bug that only the panel check finds.

Several answers can be open at the same time. Opening a second question does not close the first.

The keyboard works too. A button with focus opens with Enter or Space.

> **Analogy:** An accordion is a drawer. The label on the front says if it is open. You must also look inside to be sure.

> **Common mistake:** `waitForTimeout(500)` after the click. The checks already wait. Remove the sleep.

{{check:s08-gaps-keyboard-forms-accordion-quiz:q4}}

{{check:s08-gaps-keyboard-forms-accordion-quiz:q5}}

In plain English: `aria-expanded` says if a button is open. The panel proves it. Test both.

## Boss challenge

Test the second question of the accordion. Open it, check the attribute and the answer, then close it and check again. The starter gives the first lines.

{{exercise:s08-gaps-keyboard-forms-accordion-boss}}

## Check yourself

The end quiz has six questions.

> **Interview connection:** "How do you test that a form works without a mouse?" A good answer says: put focus in the first box, press Tab and check the focus with `toBeFocused()`, and press Enter to submit. It also says a reset must clear every box and every error. For an accordion, check `aria-expanded` and the panel text.

## What you just unlocked

You can test a form and an accordion with the keyboard and with the mouse. You can prove where the focus is. Next you can pick any widget on the lab pages and test the keyboard path too.
