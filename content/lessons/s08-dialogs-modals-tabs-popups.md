> **Mission:** By the end you can catch a popup window or a new tab, run checks on the right page, and come back to the first page.

**Time:** about 15 minutes. **Needs:** `s08-dialogs-modals-tabs`. **Practice page:** the Dialogs lab at `/lab-dialogs.html`. It opens the page `/lab-popup.html` in a popup window or a new tab.

## Hook

A test clicks a link that opens a new tab. Then it checks the page title. The test says the title is `Dialogs lab`. But the new tab is `Popup page`! The test looked at the first tab, not the new one. In this lesson you learn which page object belongs to which tab.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.waitForEvent('popup')` | wait for a window that this page opened |
| `context.waitForEvent('page')` | wait for any new page in this browser context |
| `expect(popup).toHaveTitle('Popup page')` | check the title of that page |
| `popup.close()` | close that tab |

A **context** is one browser profile with its own tabs. All tabs of a test share the same context.

## Concept 1: A popup window

The button `Open popup window` runs `window.open(...)`. This opens a small new window. It is called a **popup**. The page that opened it fires a `popup` event.

You must start waiting for the event BEFORE the click. If you wait after the click, the event may already be over:

```js
const popupPromise = page.waitForEvent('popup');
await page.getByRole('button', { name: 'Open popup window' }).click();
const popup = await popupPromise;
await expect(popup.getByTestId('popup-source')).toHaveText('Opened from: button');
```

`popupPromise` is a **promise**: a value that will arrive later. You save it first. You click. Then you `await` it to get the new page. The new page is a normal `Page` object. All locators and checks work on it.

```diagram
  page (first tab)  --click-->  popup (new window)
        |                           |
  title: Dialogs lab          title: Popup page
  page.getByRole(...)         popup.getByTestId('popup-source')
```

> **Analogy:** You hand a friend a phone number and wait for the call BEFORE you press the button on the doorbell. If you start waiting after the ring, you miss it.

> **Common mistake:** writing `await page.waitForEvent('popup')` as one line, and then clicking. The test waits for ever, because only the click can open the window.

{{exercise:s08-dialogs-modals-tabs-popups-window}}

In plain English: save the event promise, click, then await the promise to get the new page.

## Concept 2: New tabs and the right page

The link `Open in new tab` has `target="_blank"`. It opens a new tab in the same context. Wait for it on the **context**:

```js
const newTabPromise = context.waitForEvent('page');
await page.getByRole('link', { name: 'Open in new tab' }).click();
const newTab = await newTabPromise;
await expect(newTab.getByTestId('popup-source')).toHaveText('Opened from: link');
```

You can also use `page.waitForEvent('popup')` for a link with `target="_blank"`. Both work. The context event works for every new tab, so it is the safer first choice.

Now you have two page objects. Each check runs on the object you call it on:

```js
await expect(newTab).toHaveTitle('Popup page');   // the new tab
await expect(page).toHaveTitle('Dialogs lab');    // the first tab
```

Before every check, ask: "Which page do I mean?" A wrong page gives a message like `Expected: "Popup page", Received: "Dialogs lab"`. That message tells you the check ran on the first tab.

The lab has the same popup page for the button and the link. The line `Opened from: button` or `Opened from: link` shows which one opened it.

> **Common mistake:** keeping the old variable name after the click. `page` is still the first tab. It does not move to the new tab.

{{check:s08-dialogs-modals-tabs-popups-quiz:q2}}

{{check:s08-dialogs-modals-tabs-popups-quiz:q4}}

In plain English: name each page, and run each check on the page you mean.

## Debug mission

A test opens the link in a new tab and checks the title. It fails with `Expected: "Popup page", Received: "Dialogs lab"`. Find the line that looks at the wrong page.

{{exercise:s08-dialogs-modals-tabs-popups-debug-wrong-page}}

The cause: the test checked `page`, the first tab. The new tab is a different object.

## Boss challenge

Catch the new tab yourself. The popup window part is done for you. After the new tab, the test closes it and uses the main tab again.

{{exercise:s08-dialogs-modals-tabs-popups-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-dialogs-modals-tabs-popups-quiz:q1}}

> **Interview connection:** "How do you test a link that opens a new tab?" A good answer says: wait for the `page` event on the context (or `popup` on the page) before the click, take the new page, and run checks on it. It adds that you keep both page objects and assert the title or heading of the right one.

## What you just unlocked

You can handle dialogs, modals, popups and tabs. Next you will fill forms with many kinds of controls.
