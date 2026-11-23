> **Mission:** By the end you can drag one element onto another, scroll to an element, change the window size, and run a small piece of code inside the page.

**Time:** about 18 minutes. **Needs:** the lesson "Actions 4: upload and download files, read values, take screenshots".

## Hook

A task board lets you drag a card into a "Done" column. A long page hides its footer far below. A phone-sized window shows a different menu. Plain clicks and typing cannot test these. You need a few more actions.

## Code you will see

| You see | It means |
|---|---|
| `dragTo(target)` | Press on one element, move to the target, let go. |
| `{ width: 800, height: 400 }` | A list of settings. Here it is a size in pixels. |
| `(x) => x * 2` | A small function. It takes `x` and gives back `x * 2`. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: drag and drop

Picture a card called **Task A** and a box called **Drop here**. You press on the card, move to the box and let go. The page then says `Dropped: Task A`.

```js
const card = page.getByText('Task A');
const zone = page.getByTestId('zone');
await card.dragTo(zone);
await expect(page.getByTestId('msg')).toHaveText('Dropped: Task A');
```

`dragTo` does the whole move for you. It presses the mouse on the card, moves it to the zone and releases it.

```diagram
   [ Task A ]  --- press, move, release --->  [ Drop here ]
                                              page says: Dropped: Task A
```

If a page uses a special drag library, `dragTo` may not be enough. Then use `page.mouse.move`, `mouse.down` and `mouse.up` to move in small steps, as you learned in the last lesson.

> **Analogy:** Moving a chess piece. You pick it up, carry it and put it down. The game then decides if the move is allowed.

In plain English: `dragTo` picks up one element and puts it down on another.

{{check:s07-actions-drag-scroll-evaluate-quiz:q1}}

## Concept 2: scroll and the viewport

The **viewport** is the part of the page that you can see. If a page is longer than the viewport, you must scroll to see the rest.

Good news: you rarely scroll yourself. Playwright scrolls an element into view before it clicks or types. When you do want to scroll, use these:

```js
await page.getByText('Page footer').scrollIntoViewIfNeeded();   // scroll to an element
await page.mouse.wheel(0, 600);                                  // turn the wheel down
await page.setViewportSize({ width: 375, height: 667 });         // phone-sized window
```

You can check what is on screen with a web-first assertion:

```js
await expect(page.getByText('Page footer')).toBeInViewport();
```

```diagram
   +-----------+   <- viewport (what you see)
   |  Task A   |
   |  zone     |
   +-----------+
   |           |   <- below the viewport
   |  footer   |      scrollIntoViewIfNeeded() brings it up
   +-----------+
```

A smaller viewport can show a different layout. For example, a menu may turn into a button. So testers change the size on purpose.

> **Common mistake:** Adding `page.mouse.wheel` before every click. Playwright scrolls for you already.

In plain English: the viewport is your window. Make it smaller or bigger, and scroll only when you want to check something.

{{check:s07-actions-drag-scroll-evaluate-quiz:q2}}

### Quick win

Match four jobs to their Playwright words.

{{exercise:s07-actions-drag-scroll-evaluate-quickwin}}

## Concept 3: run code inside the page

Sometimes you need a fact that only the browser knows. For example, you may want the width of the window or how far a list is scrolled. You use `evaluate`. It runs a small function **inside the browser page** and gives back the answer.

```js
const width = await page.evaluate(() => window.innerWidth);
console.log(width);   // 800
```

The function runs inside the browser. It has its own world. It cannot see your test variables. You pass a value in as a second argument:

```js
const n = 5;
await page.evaluate((x) => x * 2, n);   // 10
```

Without the second argument, the browser shows `ReferenceError: n is not defined`.

There are three limits to know:

- The function cannot use your test variables, unless you pass them in.
- It can only send back plain data, such as text, numbers, lists and objects. It cannot send back a page element.
- It skips the checks of real actions. A real click checks that a button is visible and not covered. A click inside `evaluate` does not.

So use `evaluate` to read facts. Do not use it to do what a user does.

> **Analogy:** `evaluate` is a phone call to someone inside a locked room. They can answer your question. But they cannot see what is on your desk.

In plain English: `evaluate` asks the page a question. Send in what it needs. Do not use it to replace real clicks.

{{check:s07-actions-drag-scroll-evaluate-quiz:q3}}

{{check:s07-actions-drag-scroll-evaluate-quiz:q4}}

## Debug mission

The helper `doubleInPage` should return `n * 2`. It stops with `n is not defined`. Find out why and fix it.

{{exercise:s07-actions-drag-scroll-evaluate-debug}}

The reason: the function ran inside the browser. The browser never received your variable `n`.

## Mini boss

Use drag, window size and scroll together on a small test page.

{{exercise:s07-actions-drag-scroll-evaluate-boss}}

## Check yourself

{{check:s07-actions-drag-scroll-evaluate-quiz:q5}}

> **Interview connection:** "When do you use `page.evaluate`?" A good answer: to read facts only the browser has, such as scroll position or a computed value, and to set up special test state. Never to replace a user action, because it skips the checks that make a test trustworthy.

## What you just unlocked

You now know every common action. The actions you do are only half of a test. The other half is checking the result. That is the next lesson: assertions.
