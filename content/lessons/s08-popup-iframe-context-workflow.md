> **Mission:** By the end you can catch a popup window, work inside an iframe in that popup, and use two browser contexts to prove that sessions are separate.

**Time:** about 20 minutes. **Needs:** the frames lesson and the popups lesson. **Practice pages:** `/lab-workflow.html`, which opens `/lab-pay-window.html`, which holds `/lab-card-frame.html`.

## Hook

A shop opens a payment window. The card form sits in an iframe inside that window. After paying, the window closes and the main page shows the order. A test clicks the button, then waits for the popup. It waits 20 seconds and fails. The popup opened before the test started to listen. This lesson joins popups, iframes and contexts in one real workflow.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.waitForEvent('popup')` | wait for a new window opened by this page |
| `popup.frameLocator('iframe[title="Card form"]')` | look inside the iframe of the popup |
| `popup.isClosed()` | true when the popup has closed |
| `expect.poll(() => ...).toBe(true)` | check again and again until the answer is true |
| `browser.newContext()` | make a new clean browser profile |

## The workflow in one picture

```diagram
  Main page (lab-workflow)
     |  click "Open payment window"
     v
  Popup (lab-pay-window)
     |-- iframe "Card form": Card number + [Pay now]
     |        pay with 4242 4242 4242 4242
     v
  Popup closes itself  --message-->  Main page
  Main page status: Payment confirmed: ORD-1001
```

Main page status goes: `No payment yet.`, then `Waiting for payment...`, then `Payment confirmed: ORD-1001`.

## Concept 1: Catch the popup

A **popup** is a new browser window that a page opens. Playwright gives it to you as another `page` object. The popup event happens **once**, so start listening **before** the click:

```js
const popupPromise = page.waitForEvent('popup');
await page.getByRole('button', { name: 'Open payment window' }).click();
const popup = await popupPromise;
```

The first line starts the wait but does not stop. The click opens the window. The last line collects it.

> **Analogy:** You hold out a bucket before the rain starts. If you reach for the bucket after the rain, the water is gone.

> **Common mistake:** `click()` first and `waitForEvent('popup')` after. The event may already be over, and the test waits until the timeout.

Then check the popup like any page: the heading `Payment window` is visible, and the main page says `Waiting for payment...`.

{{check:s08-popup-iframe-context-workflow-quiz:q1}}

In plain English: start waiting for the popup, then click, then collect the popup.

## Concept 2: Work inside the iframe, then wait for the popup to close

An **iframe** is a page inside a page. A normal locator does not look inside it. You enter it with `frameLocator`:

```js
const card = popup.frameLocator('iframe[title="Card form"]');
await card.getByLabel('Card number').fill('4242 4242 4242 4242');
await card.getByRole('button', { name: 'Pay now' }).click();
```

The test card is `4242 4242 4242 4242`. Spaces are ignored. Any other number is declined. The frame shows an alert: `The card was declined. Use the test card 4242 4242 4242 4242.` The popup stays open. The main page keeps saying `Waiting for payment...`.

After a good payment the popup closes **by itself**. It may close before your test starts to wait. So do **not** rely on `waitForEvent('close')`. Poll the state:

```js
await expect.poll(() => popup.isClosed()).toBe(true);
await expect(status).toHaveText('Payment confirmed: ORD-1001');
```

The second line is the real proof. A popup that closes is not enough. The **main page** must show the order. A planted bug in this lab closes the popup but never tells the main page.

> **Analogy:** The shop assistant takes your card in a back room and comes back. You do not only check that the door closed. You check that you got a receipt.

{{exercise:s08-popup-iframe-context-workflow-pay}}

In plain English: use `frameLocator` for the iframe. Wait for the popup to close. Then check the main page.

## Debug mission: the popup that came too early

The test clicks first and then waits for the popup. The page says the popup opened, but the test times out. Fix the order.

{{exercise:s08-popup-iframe-context-workflow-debug}}

The cause: the `popup` event had already happened. A listener that starts later never hears it. Start the wait before the click.

## Concept 3: Several browser contexts

A **browser context** is a clean private profile. It has its own cookies and storage. Two contexts do not share anything, like two people on two computers.

The server here remembers confirmed payments **per cookie**. It sets a cookie called `labwf` when `/lab-workflow.html` loads. So:

| Action | Result |
|---|---|
| Pay in context 1 | `Payment confirmed: ORD-1001` |
| Reload in context 1 | still `Payment confirmed: ORD-1001` (the cookie is the same) |
| Open the page in context 2 | `No payment yet.` (a new cookie) |
| Pay in context 2 | `Payment confirmed: ORD-1001` (first order of that session) |

Make a second context with `browser.newContext()`. Then open a page with `context.newPage()`. Close the context at the end with `await other.close()`.

```diagram
  Browser
   |-- Context 1 (cookie A)  -> page -> popup -> iframe
   |-- Context 2 (cookie B)  -> page -> popup -> iframe
```

> **Analogy:** Two flats in one building. Each flat has its own kitchen and its own key. Water used in one flat does not change the other.

{{check:s08-popup-iframe-context-workflow-quiz:q4}}

In plain English: each context has its own cookies, so each has its own session.

## Boss challenge: two browser contexts, two separate sessions

Pay in the first context. Then open a second context and prove it starts clean. Then pay there too.

{{exercise:s08-popup-iframe-context-workflow-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you test a payment popup with an iframe?" A good answer: start `waitForEvent('popup')` before the click. Use `frameLocator` for the iframe. Do not rely on the close event. Poll `isClosed()`. Then check the main page result. Mention that a second `browser.newContext()` proves that sessions are isolated.

## What you just unlocked

You can test a full workflow that crosses windows, frames and sessions. This ends the second half of the interactive elements stage.
