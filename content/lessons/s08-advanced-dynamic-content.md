> **Mission:** By the end you can wait for skeletons, spinners and toasts, test infinite scroll and lazy loading, and check a narrow screen, a touch tap and a keyboard shortcut.

**Time:** about 20 minutes. **Needs:** `s07-sync-autowaiting` and `s07-assertions-retry-soft`. **Practice page:** `/lab-dynamic.html` in the practice app.

## Hook

A test scrolls a feed four times. It is fast, so it scrolls again before the new items arrive. The page ignores the extra scrolls. The test stops at 20 items and says "the end is missing". The page was fine. The test did not wait. Modern pages load things **later**, and tests must wait for the right signal.

## Code you will see

| Code | Plain meaning |
|---|---|
| `toHaveAttribute('aria-busy', 'false')` | wait until the attribute has this value |
| `toBeHidden()` | wait until the element is not shown |
| `feed.evaluate((el) => { el.scrollTop = el.scrollHeight; })` | scroll a box to its bottom |
| `scrollIntoViewIfNeeded()` | scroll the page until this element is in view |
| `page.setViewportSize({ width: 500, height: 800 })` | change the window size |
| `locator.tap()` | touch the element (needs a touch screen) |

## Concept 1: Skeletons, spinners and toasts

A **skeleton screen** is a grey shape that stands in for content that is still loading. A **spinner** is a small turning sign with text such as `Loading report...`. A **toast** is a short message that shows for a few seconds and then hides itself.

What you will see on the daily tip:

```
at first    aria-busy = true     "Loading tip..."   (grey bar)
about 1.2 s aria-busy = false    "Tip: write one check for each thing you want to prove."
```

The spinner for the report shows for about 1 second. The button is disabled during that time. Then you see `The report has 42 rows.`

A toast shows `Message sent.` and hides after about 3 seconds.

Do **not** use a fixed pause such as 2000 ms. Wait for the **signal** instead: an attribute, a text, or `toBeHidden()`. Web-first `expect` checks look again and again for up to 5 seconds.

> **Analogy:** A kettle clicks off when the water boils. You do not stand there for exactly three minutes. You wait for the click.

> **Common mistake:** checking that a toast is visible but never that it hides. A toast that stays forever is a bug too.

{{exercise:s08-advanced-dynamic-content-skeleton-toast}}

In plain English: wait for the signal that loading is done, not for a number of seconds.

## Concept 2: Infinite scroll and lazy loading

An **infinite scroll** feed loads 10 more items each time you scroll to the bottom. It starts with `Showing 10 items`. After the fifth load you see `Showing 50 items` and `No more items`.

In a test, scroll the feed box to its bottom, then **wait for the new count** before you scroll again:

```js
await feed.evaluate((el) => { el.scrollTop = el.scrollHeight; });
await expect(count).toHaveText('Showing 20 items');
```

A **lazy** section loads only when it comes into view. At first you see `Scroll down to load this section.` After `scrollIntoViewIfNeeded()`, about 0.4 seconds later, the heading `Lazy section loaded` shows and the placeholder hides.

```diagram
  scroll -> request -> wait -> new count -> scroll again
     ^                                         |
     +-----------------------------------------+
```

> **Analogy:** A library cart brings 10 books at a time. You ask for more only after the cart has arrived.

{{check:s08-advanced-dynamic-content-quiz:q2}}

In plain English: scroll, wait for the new count, then scroll again.

## Debug mission: the scroll that did not wait

A loop scrolls four times without waiting. Find out why the end never shows, and add the missing wait.

{{exercise:s08-advanced-dynamic-content-debug}}

The cause: when the box is already at the bottom, setting `scrollTop` again changes nothing, so no new request starts. The fix is to wait for the new count after each scroll.

## Concept 3: Responsive pages, touch and keyboard shortcuts

A **responsive** page changes its layout with the window width. In this lab the border is 600 px:

| Width | Layout text | Links | Menu button |
|---|---|---|---|
| 600 or more | `Layout: wide` | visible | hidden |
| below 600 | `Layout: narrow` | hidden | visible |

Change the size with `page.setViewportSize`. After you click **Menu**, the links show and `aria-expanded` is `true`. This is how you test a "mobile" page without a phone.

**Touch.** A touch tap and a mouse click are different events. `locator.tap()` works only when the test context has a touch screen: `test.use({ hasTouch: true })`. The tap area then writes `Tapped with touch`. A click writes `Tapped with mouse`.

**Keyboard shortcut.** Press `/` when you are not typing in a field. The page moves focus to the Search box and writes `Shortcut used: jumped to the search box.`

**Honest limit:** this lab does not use real touch hardware. Playwright sends touch events on a normal computer. That is good for checking the page code, not for checking how a finger feels.

> **Analogy:** A narrow window is like folding a poster to fit in a bag. The same poster has a different shape.

{{check:s08-advanced-dynamic-content-quiz:q4}}

In plain English: resize the window, turn on touch, and press keys. Then read what the page says.

## Boss challenge: a phone-sized page with touch and a shortcut

Test the narrow layout, a touch tap and the `/` shortcut. The starter checks the wide layout. You write one line that makes the window narrow.

{{exercise:s08-advanced-dynamic-content-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you handle content that loads later?" A good answer: wait for a signal, not a sleep. Use web-first assertions. Scroll and wait for the new count in infinite scroll. Say that you test small screens with viewport sizes and touch with `hasTouch`.

## What you just unlocked

You can wait for the right thing at the right time. Next you will join popups, iframes and several browser contexts in one workflow.

> **Try this:** For more practice, open the lesson `s08-gaps-tables-download-frames`. It covers: A toast that hides itself, checked on its own.
