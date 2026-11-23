> **Mission:** By the end you can hover over an element, move focus in and out of a box, press key combinations, and use the mouse by position.

**Time:** about 18 minutes. **Needs:** the lesson "Actions 2: check boxes, radio buttons, drop-down lists and whole forms".

## Hook

A menu opens only when the mouse rests on it. A search box shows hints only while the cursor is inside it. A table lets you select many rows with the Shift key. A test for these pages must act like a person with a mouse and a keyboard.

## Code you will see

| You see | It means |
|---|---|
| `hover()` | Move the mouse onto an element and keep it there. |
| `focus()` | Put the keyboard cursor in an element. |
| `page.keyboard` | The keyboard of the whole page. |
| `page.mouse` | The mouse of the whole page. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: hover, focus and blur

Open `/actions.html`. Move your mouse over **Hover over me**. A small note appears: `Secret tip: use getByRole`. Move the mouse away. The note disappears.

```js
await page.getByRole('button', { name: 'Hover over me' }).hover();
await expect(page.getByRole('tooltip')).toHaveText('Secret tip: use getByRole');
```

A **tooltip** is a small note that shows when you hover. In a test, `hover()` moves the mouse onto the button. The mouse then stays there until your next action moves it.

**Focus** means "this element receives the keyboard". A text box has focus when its cursor blinks. **Blur** is the opposite: the element loses focus.

```js
const box = page.getByLabel('Type here');
await box.focus();
await expect(box).toBeFocused();
await box.blur();
await expect(box).not.toBeFocused();
```

```diagram
  hover()  -> mouse rests on the element -> tooltip shows
  click() on ANOTHER element -> mouse moves -> tooltip hides
  focus()  -> cursor goes into the box   -> toBeFocused() is true
  blur()   -> cursor leaves the box      -> toBeFocused() is false
```

> **Analogy:** Hover is like standing in front of a shop window. You see the sign only while you stand there. Focus is like having the microphone. Only one element has it at a time.

> **Common mistake:** Doing another action before you read a hover note. Read it right after `hover()`.

In plain English: hover keeps the mouse on an element. Focus gives it the keyboard.

{{check:s07-actions-keyboard-mouse-quiz:q1}}

{{check:s07-actions-keyboard-mouse-quiz:q2}}

### Quick win

Match four input jobs to their Playwright words.

{{exercise:s07-actions-keyboard-mouse-quickwin}}

## Concept 2: keyboard and modifier keys

`press` on a locator sends a key to that element. `page.keyboard` sends a key to whatever has focus. Here is a full example on the Actions lab:

```js
const box = page.getByLabel('Type here');
await box.focus();
await page.keyboard.type('hello');
await page.keyboard.press('Enter');
```

The page then shows `Sent: hello`.

A **modifier key** changes the meaning of another key. The modifier keys are Shift, Control, Alt and Meta (the Windows key or the Command key). You write a combination with a plus sign:

```js
await page.keyboard.press('Control+A');   // select all text
await page.keyboard.press('Shift+Tab');   // move focus backwards
```

To hold a key during a click, use the `modifiers` option:

```js
await button.click({ modifiers: ['Shift'] });
```

You can also hold a key yourself: `page.keyboard.down('Shift')` holds it. `page.keyboard.up('Shift')` lets go.

> **Analogy:** A modifier key is like holding a clipboard while you ask a question. The same question means something different.

In plain English: one plus sign joins keys that are pressed together.

{{check:s07-actions-keyboard-mouse-quiz:q3}}

## Concept 3: the mouse

Most of the time you use locators. Sometimes you need the raw mouse. For example, you may draw on a canvas or click on a map. The mouse works with **page positions**: x is the distance from the left edge, y from the top edge.

```js
await page.mouse.click(150, 140);          // move, press, release
await page.mouse.move(150, 140);           // move only
await page.mouse.down();                   // press and hold
await page.mouse.up();                     // let go
await page.mouse.wheel(0, 300);            // turn the wheel down by 300
```

```diagram
   (0,0) ----------------------> x
     |
     |        pad
     |     +----------+
     |     | (150,140)|     page.mouse.click(150, 140)
     v     +----------+
     y
```

A position changes when the window size or layout changes. So prefer a locator and use the raw mouse only when nothing else fits.

> **Common mistake:** Using pixel positions for normal buttons. The test breaks when the page layout changes.

In plain English: the mouse needs numbers, so use it last.

{{check:s07-actions-keyboard-mouse-quiz:q4}}

## Debug mission

The helper `readTip` reads a tooltip and also types a note. The helper waits for the tooltip and then times out. Find out why.

{{exercise:s07-actions-keyboard-mouse-debug}}

The reason: clicking the box moved the mouse away from the button. The tooltip hid itself before the helper looked for it, so Playwright waited for a note that was gone.

## Mini boss

On a small test page, Shift-click a button and click a grey pad by position.

{{exercise:s07-actions-keyboard-mouse-boss}}

## Check yourself

{{check:s07-actions-keyboard-mouse-quiz:q5}}

> **Interview connection:** "How do you test a hover menu?" A good answer: use `hover()` on the trigger, then check the menu with a web-first assertion. Do not move the mouse before you check. Name the risk too: the test can be flaky if the menu has an animation or a delay, so check the menu with `expect(...).toBeVisible()`.

## What you just unlocked

You can now act like a person with a mouse and a keyboard. The next lesson covers files, reading values from the page and screenshots.
