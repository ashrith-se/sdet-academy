> **Mission:** By the end you can explain what shadow DOM is, why `document.querySelector` cannot see inside it, and write selectors that reach through open shadow roots.

**Hook:** The test finds the "Follow" button in the browser console with `document.querySelector('.follow')` and gets `null`. The button is right there on screen. A colleague says "Oh, that's a web component, it's in a shadow root." This lesson makes that sentence make sense.

## Concept 1: A private room inside an element

Modern pages are often built from **web components**: custom elements such as `<user-card>` or `<date-picker>`. A component can hide its inner HTML and CSS in a **shadow DOM**: a separate mini-tree attached to the element (the **host**).

```diagram
 <user-card data-user="ann">      <- the host, in the normal (light) DOM
   #shadow-root (open)            <- the private room
      <span class="name">Ann</span>
      <button class="follow">Follow</button>

 normal page CSS cannot restyle things inside;
 document.querySelector cannot see inside
```

> **Analogy:** Think of a hotel room. The hotel (the page) can see the door (the host element), but what happens inside the room (the shadow tree) has its own furniture, its own light switches and its own rules.

Two modes:
- **open**: the host exposes `element.shadowRoot`; tools can walk in. Most components use this.
- **closed**: `element.shadowRoot` is `null` from outside; tools cannot reach inside.

Why this exists: so a widget's markup and styles cannot clash with the rest of the page.

{{check:s04-shadow-dom-quiz:q2}}

## Concept 2: How tests reach inside

| Tool | Crosses open shadow roots? |
|---|---|
| `document.querySelector` (browser built-in) | No |
| XPath (including in Playwright) | No |
| Playwright CSS selectors and role/text locators | **Yes** |
| Any tool, closed roots | No |

So with Playwright, `user-card .follow` just works across the boundary. The flip side: `.follow` alone may match buttons inside **many** components, so scope it with the host (`user-card[data-user="ann"] .follow`) or a stable ancestor.

> **Common mistake:** Using XPath for elements in components, then thinking "the element isn't there". It is there; XPath simply cannot enter the room.

{{exercise:s04-shadow-dom-hunt}}

> **Common mistake:** Forgetting that a bare class matches inside every shadow root on the page. Always check the number of matches.

## Debug mission

Models help you understand tools. Here is a tiny version of a finder that forgot the rooms.

{{exercise:s04-shadow-dom-walker-debug}}

## Boss challenge

{{exercise:s04-shadow-dom-reach}}

## Check yourself

{{check:s04-shadow-dom-quiz:q4}}

Then finish the quiz below.

> **Interview connection:** "How do you test an element inside a shadow DOM?" A good answer: Playwright's CSS and role/text locators pierce open shadow roots automatically, XPath does not, closed roots cannot be reached so you test the component through its public behaviour; scope selectors to the host to avoid matching other components.

## What you just unlocked

You know what shadow DOM is, which tools pierce it, and how to scope selectors across it. Next: **HTTP**, what happens between the browser and the server.
