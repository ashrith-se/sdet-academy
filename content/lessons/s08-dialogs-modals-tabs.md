> **Mission:** By the end you can answer alert, confirm and prompt boxes from a test, and test a page modal with its overlay and its errors.

**Time:** about 17 minutes. **Needs:** `s08-dropdowns-autocomplete`. **Practice page:** the Dialogs lab at `/lab-dialogs.html`. The next lesson, `s08-dialogs-modals-tabs-popups`, covers popup windows and new tabs on the same page.

## Hook

A test clicks `Delete report.txt`. A confirm box asks "Delete report.txt?". The test never answers. Playwright closes the box by itself and presses Cancel. The file is not deleted, and the test fails with a message that makes no sense. This lesson shows who answers the box, and when.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.once('dialog', handler)` | run `handler` the next time a dialog opens |
| `dialog.message()` | the text the dialog shows |
| `dialog.accept()` | press OK |
| `dialog.accept('Ada')` | type `Ada` in a prompt, then press OK |
| `dialog.dismiss()` | press Cancel |
| `page.getByRole('dialog', { name: 'Settings' })` | find a modal by its title |

Each test starts with:

```js
await page.goto('/lab-dialogs.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Alert, confirm and prompt

The browser has three small built-in boxes. They are called **dialogs**.

| Box | What it does | Answers |
|---|---|---|
| `alert` | shows a message | OK |
| `confirm` | asks a yes or no question | OK or Cancel |
| `prompt` | asks for a text | text and OK, or Cancel |

A dialog stops the page until someone answers. In a test, you answer with a **dialog handler**: a small function that Playwright runs when a dialog opens.

```js
page.once('dialog', async (dialog) => {
  console.log(dialog.message());   // Delete report.txt?
  await dialog.dismiss();          // press Cancel
});
await page.getByRole('button', { name: 'Delete report.txt' }).click();
```

The order matters. **Register the handler before the click** that opens the dialog. If no handler exists when the dialog opens, Playwright closes the dialog for you. A confirm is then cancelled, and a prompt returns nothing.

```diagram
  WRONG                          RIGHT
  1. click (dialog opens)        1. page.once('dialog', ...)
  2. Playwright cancels it       2. click (dialog opens)
  3. page.once(...) too late     3. your handler answers it
```

What the lab shows after each answer:

```text
Confirm, Cancel:   Delete cancelled      (file stays: report.txt exists)
Confirm, OK:       Deleted report.txt    (file state: report.txt deleted)
Prompt, 'Ada':     Hello, Ada
Prompt, Cancel:    No name given
```

The prompt starts with the default text `Guest`. You can read it with `dialog.defaultValue()`.

> **Analogy:** A dialog is a phone call. You must pick up the phone while it rings. If nobody picks up, the answering machine takes the call.

> **Common mistake:** putting `page.once('dialog')` after the click. The dialog is already gone.

{{exercise:s08-dialogs-modals-tabs-confirm-delete}}

In plain English: register the handler first, then click, then check what the page shows.

## Concept 2: Page modals, overlays and validation

A **modal** is a box drawn by the page itself, not by the browser. It is made of normal elements. So you find it with locators. You do not need a dialog handler.

On the lab, `Open settings modal` shows a modal named `Settings`. It also shows an **overlay**: a dark layer that covers the rest of the page. While the overlay is there, a person cannot click the page behind it.

```js
await page.getByRole('button', { name: 'Open settings modal' }).click();
const modal = page.getByRole('dialog', { name: 'Settings' });
await expect(modal).toBeVisible();
await expect(page.getByTestId('overlay')).toBeVisible();
```

The modal has an email box and the buttons `Save settings` and `Cancel`. It checks the email:

```text
Empty email    ->  Email is required                   (modal stays open)
not-an-email   ->  Enter a valid email address         (modal stays open)
sam@example.test ->  modal closes, page says: Settings saved for: sam@example.test
```

`Cancel` and the Escape key close the modal without saving. Check the result like this:

```js
await modal.getByRole('button', { name: 'Save settings' }).click();
await expect(modal.getByRole('alert')).toHaveText('Email is required');
await expect(modal).toBeVisible();
```

The lab also has a **native dialog**: the HTML `dialog` tag. You open it with `Open help dialog`. It is found with `getByRole('dialog', { name: 'Help' })`. Do not mix it up with the browser's `alert`. It is a normal page element, so it needs no handler.

> **Analogy:** A page modal is a sheet of glass on a desk. You can see the desk, but you cannot touch it until you remove the glass.

> **Common mistake:** testing only the happy path. Check the errors too: the empty email and the bad email.

{{check:s08-dialogs-modals-tabs-quiz:q2}}

In plain English: a modal is a normal element. Find it by role and name, and check its errors and its result.

## Concept 3: Choose the right tool

You now have two tools. Use this table:

| You see... | Tool |
|---|---|
| a box drawn by the browser, the page stops | `page.once('dialog', ...)` |
| a box drawn by the page, you can inspect it | normal locators |

If you are not sure, try to select it with the browser tools. A page modal has HTML you can inspect. A browser dialog does not.

{{check:s08-dialogs-modals-tabs-quiz:q4}}

## Debug mission

A test answers the name prompt with `Ada`. The page says `No name given`. The code does say `Ada`, so why does the page not get it?

{{exercise:s08-dialogs-modals-tabs-debug-late-handler}}

The cause: the click opened the prompt before the handler existed. Playwright closed it with Cancel. Move the handler above the click.

## Boss challenge

Test the Settings modal errors. The valid save and the native help dialog are done for you. Your test must fail on a broken copy that saves an empty email.

{{exercise:s08-dialogs-modals-tabs-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-dialogs-modals-tabs-quiz:q1}}

> **Interview connection:** "How do you handle a JavaScript alert in Playwright?" A good answer says: register `page.on('dialog')` or `page.once('dialog')` before the action, then call `accept` or `dismiss`. It adds that without a handler Playwright dismisses the dialog, and that page modals are ordinary elements.

## What you just unlocked

You can answer browser dialogs and test page modals with their errors. Next you will switch between popups and tabs.
