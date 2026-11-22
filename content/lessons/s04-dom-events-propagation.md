> **Mission:** By the end you can explain what the DOM is, predict how a page changes after clicks, and say in what order event handlers run when a click travels through nested elements.

**Hook:** A test clicks "Add to cart". The cart badge should say 1, but the test reads the page and finds nothing. A teammate opens View Source and says "the badge isn't even in the HTML!" Both are right. The badge exists only in the *live* page, which JavaScript keeps rewriting. Understanding the difference between the HTML the server sent and the living tree in the browser is the key to most "flaky" stories.

## Concept 1: The DOM is the live family tree

When a browser receives HTML text, it builds a tree in memory: the **DOM** (Document Object Model). You met this tree in the HTML lesson. The important new fact: the DOM is **alive**. JavaScript can add, remove and change nodes at any time.

```diagram
 server sends       browser builds        JavaScript edits
 HTML text    -->   the DOM tree    -->   the DOM tree later
 (frozen)           (alive)               (what users see)

 View Source shows the frozen text.
 Developer tools "Elements" shows the live tree.
 Tests talk to the live tree.
```

> **Analogy:** The HTML source is the architect's blueprint. The DOM is the actual building, where tenants keep moving furniture. A blueprint never shows the furniture that arrived later.

Consequences for testers:
- An element you look for may not exist **yet**. Tests must wait for it (Playwright's auto-waiting does that).
- An element can be **replaced** by a new, identical-looking one. Old references go stale ("detached").
- Always assert on the *result* in the live DOM, not the source.

{{exercise:s04-dom-events-mutation-predict}}

> **Common mistake:** Holding on to an element found earlier and using it after the page re-rendered. Find it again, or use a locator that searches each time.

{{check:s04-dom-events-propagation-quiz:q1}}

## Concept 2: Events and how they travel

An **event** is something the browser announces: a click, a key press, a form submit. Code can listen for events with an **event listener** (a function attached to an element).

An event does not just happen on one element. Because elements are nested, it takes a trip through the family tree in three phases:

```diagram
          1. CAPTURE (down)         3. BUBBLE (up)
 window        |                         ^
   |           v                         |
 outer  -- capture listeners -----  normal listeners
   |           |                         ^
 middle        v                         |
   |       2. TARGET (the clicked element)
 inner  ====> runs its own listeners
```

- **Capture** phase: from the top down to the element's parent. Only listeners registered with `capture: true` run here (rarely used).
- **Target** phase: the element the user actually clicked.
- **Bubble** phase: back up, parent by parent. Normal listeners run here. Most of the web relies on this.

> **Analogy:** A shout in a block of flats. It starts where the person stands (target), and everyone in the rooms above (parents) hears it as it rises through the building (bubbling).

Two methods you must know:
- `event.stopPropagation()`: stop the event from travelling on to other elements.
- `event.preventDefault()`: cancel what the browser would do by default (follow a link, submit and reload a form). It does NOT stop propagation.

Why testers care: when you click a small icon inside a clickable row, *both* handlers may fire. Understanding bubbling explains "I clicked delete but the details panel opened".

{{exercise:s04-dom-events-order-predict}}

> **Common mistake:** Mixing up `stopPropagation` and `preventDefault`. One stops the travel, the other cancels the browser's default behaviour.

{{check:s04-dom-events-propagation-quiz:q4}}

## Debug mission

{{exercise:s04-dom-events-delete-debug}}

## Boss challenge

Browsers do this for you every day. Today you build the machine.

{{exercise:s04-dom-events-dispatch-boss}}

## Check yourself

{{check:s04-dom-events-propagation-quiz:q3}}

Then finish the quiz below.

> **Interview connection:** "What is event bubbling?" A good answer: after the target handles an event, it travels up through its ancestors so their listeners can react too; it allows event delegation (one listener on a list handling clicks for every item); `stopPropagation` ends it; `preventDefault` is a different thing.

## What you just unlocked

You can explain the difference between the page source and the live DOM, predict the order in which handlers run, and recognise the classic "icon inside a clickable row" bug. Next: **shadow DOM**, a private tree inside an element, and how tests reach inside it.
