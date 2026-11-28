> **Mission:** By the end you can fill every kind of form control, check inline errors, and submit and reset a form with a test.

**Time:** about 20 minutes. **Needs:** `s08-dropdowns-autocomplete` and `s07-actions-form-controls`. **Practice page:** the Forms lab at `/lab-forms.html`.

## Hook

A signup form has a required name. A new change breaks the rule, and the form now accepts an empty name. The old test filled every box with good data, so it still passes. The bug reaches users. This lesson shows how to fill each control and how to test the rules too.

## Code you will see

| Code | Plain meaning |
|---|---|
| `getByLabel('Full name')` | find a box by its label |
| `getByPlaceholder('For example: Sam')` | find a box by its hint text |
| `box.fill('text')` | type text into a box |
| `box.check()` | tick a checkbox, a radio or a switch |
| `button.press('Enter')` | press a key on an element |
| `getByRole('alert')` | find an error message |

Each test starts with:

```js
await page.goto('/lab-forms.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Text boxes, labels and read only boxes

The form has many kinds of text boxes: name, email, password, a number (`Age (optional)`), a phone number, a search box and a long text (`Message`). You fill them all with `fill`.

A **label** is the text next to a box. It names the box for every user, including people who use a screen reader. A **placeholder** is a grey hint inside the box. It vanishes when you type. Prefer the label to find a box:

```js
await page.getByLabel('Full name').fill('Sam Tester');
await page.getByPlaceholder('For example: Sam').fill('Sam');   // the Nickname box
```

The form also has two boxes that you cannot change:

- **Disabled** (`Account ID (cannot change)`): the browser ignores it. It is not sent with the form.
- **Read only** (`Username (read only)`): you can read it and select it, but not edit it.

```js
await expect(page.getByLabel('Account ID (cannot change)')).toBeDisabled();
await expect(page.getByLabel('Username (read only)')).not.toBeEditable();
```

After a good submit, the page lists one line for each field:

```text
Form submitted
Full name: Sam Tester
Email: sam@example.test
Age: not given
Nickname: Sam
Interests: music, coding
```

> **Analogy:** A label is the name on a mailbox. A placeholder is a sticky note inside it. The note falls out when mail arrives.

> **Common mistake:** finding a box by its placeholder. The placeholder is not a name. Use the label if there is one.

{{exercise:s08-forms-inputs-fill-submit}}

In plain English: use labels to find boxes. Disabled and read only boxes cannot be changed.

## Concept 2: Checkboxes, radios, switches, sliders and more

Here are the other controls on the lab and how you drive them:

| Control | How |
|---|---|
| Checkbox group `Interests` | `getByLabel('Music').check()`, then `toBeChecked()` |
| Radio buttons `Contact` | `getByRole('radio', { name: 'Phone' }).check()` |
| Switch `Email notifications` | `getByRole('switch', { name: 'Email notifications' }).check()` |
| Slider `Volume` (0 to 10) | `getByLabel(/Volume/).fill('8')` |
| Date, time, colour | `fill('2024-02-29')`, `fill('09:15')`, `fill('#ff0000')` |
| Editable text `Short bio` | `getByRole('textbox', { name: 'Short bio' }).fill('text')` |

Some words:

- A **checkbox** is on or off, and you can tick many. A **radio** group allows only one choice. A **switch** is an on or off toggle. Here it has the role `switch`.
- A **slider** (range input) takes a number. `fill` sets its value.
- **Contenteditable** is a normal element, such as a `div`, that the user can type in. It is not an `input`. Playwright's `fill` works on it.

```js
await page.getByRole('switch', { name: 'Email notifications' }).check();
await expect(page.getByRole('switch', { name: 'Email notifications' })).toBeChecked();
```

The result lines after a submit: `Contact: phone`, `Notifications: on`, `Volume: 8`, `Colour: #ff0000`, `Bio: Likes tests`.

> **Common mistake:** checking only one box and assuming the group works. Tick two boxes and check the whole `Interests:` line. A bug can drop the last one.

{{check:s08-forms-inputs-quiz:q2}}

In plain English: each control has one natural action: `fill`, `check` or `selectOption`. Then read the result.

## Concept 3: Rules, errors, submit, reset and the keyboard

The lab form uses `novalidate`. The browser does not block the submit. The page checks the rules itself and writes error text in alert boxes:

| Field | Rule | Error text |
|---|---|---|
| Full name | required | `Full name is required` |
| Email address | required, must look like an email | `Email is required` or `Enter a valid email address` |
| Password | required, 8 or more characters | `Password is required` or `Password must be at least 8 characters` |
| Age | optional, from 0 to 120 | `Age must be between 0 and 120` |

If any rule fails, the result says `Form has errors. Nothing was submitted.` Errors clear at the next submit.

Each field has an alert box, and most of them are empty. So `getByRole('alert')` finds many elements. Narrow it with `filter`:

```js
await page.getByRole('button', { name: 'Submit form' }).click();
await expect(page.getByRole('alert').filter({ hasText: 'Full name is required' })).toBeVisible();
```

`Reset form` clears every field, every error and the result. The result goes back to `Nothing submitted yet`.

**Keyboard.** Tab moves focus to the next control in page order. Pressing Enter in a text box submits the form:

```js
await page.getByLabel('Nickname').press('Enter');
```

To test the order, press `Tab` and check which element has focus with `toBeFocused()`.

> **Analogy:** A required field is a guard at a door. You test the guard by showing up without a ticket, not only with a ticket.

{{check:s08-forms-inputs-quiz:q4}}

In plain English: test the rule by breaking it. Read the error text. Reset and the keyboard are part of the form too.

## Debug mission

A test submits an empty form. It fails with a strict mode error about the alert locator. Find out why and fix it.

{{exercise:s08-forms-inputs-debug-required-error}}

The cause: there is one alert box per field, so `getByRole('alert')` matches many. Narrow it with `filter({ hasText })`.

## Boss challenge

Set five controls: a radio, a switch, a slider, a colour and an editable text. Your checks at the end must also fail on a broken copy that drops the last interest.

{{exercise:s08-forms-inputs-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-forms-inputs-quiz:q1}}

> **Interview connection:** "How do you test form validation?" A good answer says: test the valid path, then break each rule on its own and check the exact error text. It also checks that nothing was submitted, that errors clear, and that reset and keyboard use work.

## What you just unlocked

You can drive every kind of form control and test the rules. Next you will upload and download files.

> **Try this:** For more practice, open the lesson `s08-gaps-keyboard-forms-accordion`. It covers: Submit and Reset with the keyboard, Tab order and `toBeFocused()`.
