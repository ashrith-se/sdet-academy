> **Mission:** By the end you can type and format text in an editor, drag items to change an order, and drag a slider with real mouse steps.

**Time:** about 20 minutes. **Needs:** `s07-actions-drag-scroll-evaluate` and `s07-actions-keyboard-mouse`. **Practice page:** `/lab-rich-drag.html` in the practice app.

## Hook

A note app has a Bold button. Someone changes the code, and Bold stops working. A test clicks Bold and sees no error, so it passes. Users cannot make text bold for a week. A click that does nothing still "works" for Playwright. You must check the **result**.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.keyboard.type('Hello')` | type text, one key at a time |
| `page.keyboard.press('Control+A')` | select all text |
| `source.dragTo(target)` | drag one element onto another |
| `page.mouse.down()` / `move()` / `up()` | press, move and release the mouse by hand |
| `editor.locator('b')` | find a bold element inside the editor |

## Concept 1: Rich-text editors and contenteditable

A **contenteditable** element is a normal page element that the user can type into. Rich-text editors use it. The note editor here has the role `textbox` and the name `Note editor`.

Steps and what you will see:

```
click the editor            focus is in it
type "Hello world"          Characters: 11
Control+A, then Bold        the text sits inside <b>...</b>
Show HTML                   html-output shows <b>Hello world</b>
Clear text                  Characters: 0
```

The toolbar buttons do not take focus away from the editor. So the selection stays.

How to check the result: look for the `b` element with `editor.locator('b')`. Or press **Show HTML** and read `html-output`. Both prove the editor changed. A click alone proves nothing.

> **Analogy:** The editor is a sheet of paper. Bold is a highlighter pen. You do not only check that you picked up the pen. You look at the paper.

> **Common mistake:** using `fill()` and then expecting formatting. `fill` types plain text. Use the toolbar for bold and italic.

{{exercise:s08-advanced-rich-text-drag-bold}}

In plain English: type, select, press the button, then look at the HTML that came out.

## Concept 2: Drag and drop with dragTo

The **Task order** list has four items. You can drag an item onto another item. The rule in this lab: the dragged item takes the place of the item it is dropped on.

```diagram
  start:   Write tests | Run tests | Fix bugs | Ship it
  drag "Write tests" onto "Fix bugs" (down)
  result:  Run tests | Fix bugs | Write tests | Ship it
  drag "Ship it" onto "Run tests" (up)
  result:  Ship it | Run tests | Fix bugs | Write tests
```

In code: `item.dragTo(otherItem)`. The page then writes the order in `order-text`, for example `Order: Run tests, Fix bugs, Write tests, Ship it`.

Always check the **final order text**. A planted bug in this lab drops every item at the end of the list. A test that only checks "the drag did not crash" misses it.

> **Analogy:** Sorting cards on a table. You pick one up and put it on a place. Then you read the cards from left to right.

{{check:s08-advanced-rich-text-drag-quiz:q2}}

In plain English: drag, then read the final order.

## Debug mission: the order that never matches

A test drags an item and expects an order. It fails with a different order. Decide whether the page or the test is wrong, using the rule above.

{{exercise:s08-advanced-rich-text-drag-debug}}

The cause: the test expected the start order. The rule says a dragged item takes the place of its target. The page was right. The test expectation was wrong.

## Concept 3: Drags that need mouse steps, and a board

Some drags do not use the browser's drag and drop. The **Volume slider** listens to mouse events. `dragTo` does not move it the right way. Use the mouse by hand:

```js
await page.mouse.move(x, y);                      // go to the knob
await page.mouse.down();                          // press
await page.mouse.move(x + 60, y, { steps: 5 });   // move in small steps
await page.mouse.up();                            // release
```

The track is 300 px wide. 60 px is 20 percent. The volume goes from 50 to 70. You will see `Volume: 70`.

The knob is low on the page. Call `scrollIntoViewIfNeeded()` first, so its position is on the screen. Then get the centre with `boundingBox()`.

A **board** with two columns, To do and Done, works with `dragTo`. After you drag a card onto the Done region, you see the status `Moved "Write login test" to Done.` and the headings `To do (1)` and `Done (2)`.

```diagram
  To do (2)          Done (1)         drag card ->     To do (1)   Done (2)
  Write login test   Set up project                    Review...   Set up..., Write...
  Review report
```

> **Common mistake:** a mouse move with no `steps`. The page may get only the first and the last point. Steps make the drag smooth.

{{check:s08-advanced-rich-text-drag-quiz:q4}}

In plain English: some drags need `dragTo`, and some need mouse down, move and up.

## Boss challenge: drag a slider with the mouse and move a card

The starter goes to the knob and does the board. You write the three mouse lines.

{{exercise:s08-advanced-rich-text-drag-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you automate drag and drop?" A good answer: try `dragTo` first. If the widget uses mouse events, use `mouse.move`, `down`, `move` with steps, and `up`. Then check the final state, such as the new order, not only that the drag ran.

## What you just unlocked

You can edit rich text and drag things. Next you will test content that appears over time: scrolling feeds, spinners and toasts.
