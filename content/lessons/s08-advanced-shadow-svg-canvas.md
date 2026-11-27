> **Mission:** By the end you can test an element inside a Shadow DOM, click and read an SVG chart, and say honestly what a test cannot read inside a canvas.

**Time:** about 20 minutes. **Needs:** `s07-locator-best-practices`. **Practice page:** `/lab-shadow-svg-canvas.html` in the practice app.

## Hook

A teammate writes a test with `document.querySelector('like-badge button')`. It crashes with `Cannot read properties of null`. The button is on the screen. The test cannot find it. The button lives inside a Shadow DOM, a hidden inner tree. Playwright locators can go in. Plain browser search cannot.

## Code you will see

| Code | Plain meaning |
|---|---|
| `card.getByLabel('Your name')` | find the input with this label **inside** `card` |
| `card.getByRole('alert')` | find the message area inside the card |
| `page.locator('#sales-chart rect[data-day]')` | find all bars of the chart by a CSS selector |
| `canvas.click({ position: { x: 20, y: 75 } })` | click at a point inside the canvas |

## Concept 1: Shadow DOM

A **web component** is a custom page element such as `<contact-card>`. It can hide its inside parts in a **shadow root**. This keeps its style and code apart from the rest of the page. The inside tree is called the **Shadow DOM**.

The shadow root here is **open**. Playwright locators search inside open shadow roots by themselves. You find the card, then search inside it:

```js
const card = page.getByTestId('contact-card');
await card.getByLabel('Your name').fill('Sam');
await card.getByRole('button', { name: 'Greet' }).click();
```

What you will see:

```
Name typed: Sam   ->   alert shows: Hello, Sam!
Name empty        ->   alert shows: Please type your name first.
```

```diagram
  page
   |-- <contact-card>            <- find this with a test id
         |-- #shadow-root (open)
               |-- input  "Your name"   <- locator goes inside
               |-- button "Greet"
               |-- alert
```

> **Analogy:** The card is a closed box with a glass lid. Playwright can look through the glass. A plain `querySelector` is a hand that stops at the lid.

> **Common mistake:** adding a long CSS path through the shadow root. Use roles and labels. They work the same inside and outside.

{{exercise:s08-advanced-shadow-svg-canvas-shadow-greet}}

In plain English: find the host element, then search inside it with the usual locators.

## Concept 2: A shadow root inside a shadow root

The Like button sits in `<like-badge>`. That element lives inside the card's shadow root. So there are two shadow roots. Playwright still finds the button with one line:

```js
await page.getByRole('button', { name: 'Like', exact: true }).click();
```

What you will see after two clicks: `Likes: 2`.

Plain `document.querySelector` finds nothing here. It does not go into shadow roots. If a test crashes with `null`, this is a common cause. A **closed** shadow root cannot be searched by Playwright locators. That case needs help from the developers, for example a test id on the host. This lab has only open roots.

{{check:s08-advanced-shadow-svg-canvas-quiz:q2}}

In plain English: locators go through open shadow roots, however deep.

## Debug mission: the button that JavaScript cannot find

A test uses `page.evaluate` with `document.querySelector`. It crashes. Replace that line with a locator.

{{exercise:s08-advanced-shadow-svg-canvas-debug}}

The cause: `document.querySelector` cannot see into a shadow root, so it returned `null`. The locator can.

## Concept 3: SVG

**SVG** is a picture made of shapes that are real elements in the page. In this lab the sales chart has five bars. Each bar is a `<rect>` with `role="button"`, a label and a `<title>`:

```js
await page.getByRole('button', { name: 'Thu: 9 sales' }).click();
// chart-status shows: Selected bar: Thu (9 sales)
```

You can also count the bars with a CSS selector: `page.locator('#sales-chart rect[data-day]')` finds five.

SVG elements are in the page, so locators and assertions work. Prefer the role and the name. Use the CSS selector when no good name exists.

> **Analogy:** An SVG chart is a set of paper cut-outs on a board. You can touch each one and read its label.

{{check:s08-advanced-shadow-svg-canvas-quiz:q3}}

In plain English: SVG shapes are real elements, so you can find, click and read them.

## Concept 4: Canvas and its limits

A **canvas** is one flat picture. A script paints pixels on it. The red, green and blue regions and any words **are not elements**. The canvas has no children in the page.

This means a locator **cannot** find "the green square" or read text drawn on the canvas. This lab does not read pixels either. What a test **can** do:

1. **Click at a position.** `canvas.click({ position: { x: 150, y: 75 } })`.
2. **Read the text the page writes.** For example `Clicked at x=150, y=75 in the Green region`.
3. **Compare screenshots.** This lesson does not practise it. It is a real option for visual checks.

```diagram
  canvas 300 x 150 pixels
  x: 0-99      100-199     200-299
     [ Red ]   [ Green ]   [ Blue ]
```

**Honest limit:** this lesson does not read canvas pixels and does not run a screenshot comparison. It teaches what to check instead: the clicks and the page text.

> **Common mistake:** trying `page.getByText('Red')` for text drawn on a canvas. It finds nothing, because the text is a drawing.

{{check:s08-advanced-shadow-svg-canvas-quiz:q4}}

In plain English: you cannot look inside a canvas. You click it and read what the page says.

## Boss challenge: click a chart bar and a canvas region

The starter handles the SVG chart. You write the canvas click.

{{exercise:s08-advanced-shadow-svg-canvas-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you test a canvas?" A good answer: the canvas is not normal DOM. Test the app's own text or state, click at coordinates, or use screenshot comparison. Ask developers for a text alternative. Also mention that Playwright locators go through open shadow roots.

## What you just unlocked

You can test hidden and drawn elements, and you know where tests must stop. Next you will edit rich text and drag things around.
