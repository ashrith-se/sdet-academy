> **Mission:** By the end you can explain how a browser is organised, predict what navigation, new tabs and iframes do to a test, and choose sensible viewport sizes for responsive pages.

**Hook:** A test clicks "Open invoice". The click works, but the next step says "element not found". The page on screen shows the invoice, yet the test is still looking at the previous tab. Another day, the same test passes on a big monitor and fails on a laptop because the menu quietly turned into a burger icon. Knowing how a browser is built explains both.

## Concept 1: What a browser is made of

A browser is not one program doing one thing. Roughly:

```diagram
 +------------------ BROWSER ------------------+
 |  UI (address bar, tabs, back button)        |
 |  +--------+  +--------+  +--------+         |
 |  | tab 1  |  | tab 2  |  | tab 3  |  each tab: its own page,|
 |  | engine |  | engine |  | engine |  own DOM, own JavaScript|
 |  +--------+  +--------+  +--------+         |
 |  network layer  | storage (cookies, etc.)   |
 +---------------------------------------------+
   engine = HTML parser + CSS + JavaScript + drawing
```

- The **rendering engine** turns HTML and CSS into the page you see; the **JavaScript engine** runs the scripts.
- The **network layer** makes the HTTP requests.
- Modern browsers run tabs and sites in **separate processes**, so one stuck page does not freeze the rest, and sites cannot spy on each other.
- A **browser context** (used heavily by Playwright) is like a fresh private profile: its own cookies and storage, isolated from other contexts. This is why tests do not leak logins into each other.

> **Analogy:** A browser is a shopping mall. Each shop (tab) has its own staff and stock room. The mall provides the street (network), the directory (address bar) and security (isolation).

## Concept 2: Navigation, history, tabs, windows and frames

- **Navigation**: typing an address, clicking a link or submitting a form loads a new document. Each one adds an entry to the **history** list.
- **Back and Forward** move along that list. A new navigation after Back **throws away** the forward entries.
- **Tabs and windows**: a link with `target="_blank"` opens a **new page object**. Tests must switch to it; they do not follow automatically.
- **Frames** (`<iframe>`): a whole other document embedded in the page, with its own DOM. Selectors for the outer page cannot see inside; you must enter the frame first.

```diagram
 history list:   A -> B -> C            (you are on C)
 press Back:     A -> B -> [C]          (now on B, C is "forward")
 visit D:        A -> B -> D            (C is gone)

 +---------------- page ----------------+
 |  header                              |
 |  +--------- <iframe> -------------+  |
 |  |  its OWN document and DOM      |  |
 |  |  <button id="pay">Pay</button> |  |
 |  +--------------------------------+  |
 +--------------------------------------+
```

Why testers care: payment widgets, ads and embedded videos are often iframes; "open in new tab" links are everywhere; Back-button bugs are classic defects.

> **Common mistake:** Looking for an element in the outer page when it lives in an iframe, or acting on the old tab after a click opened a new one. The tool is not wrong: the element is in a different document.

{{check:s04-browser-navigation-viewport-quiz:q2}}

{{check:s04-browser-navigation-viewport-quiz:q3}}

## Concept 3: Viewports and responsive layout

The **viewport** is the visible area of the page inside the browser window. **Responsive** pages use CSS **media queries** to change layout by width:

```css
#menu   { display: flex; }
#burger { display: none; }
@media (max-width: 600px) {   /* 600 px and narrower */
  #menu   { display: none; }
  #burger { display: block; }
}
```

Typical breakpoints: phones below about 600 px, tablets from 600 to 1023 px, desktops from 1024 px. A test that clicks "Home" in the menu works at 1280 px and fails at 500 px, because there the menu is hidden. So choose viewports on purpose (one phone size, one desktop size at least) and test both.

> **Common mistake:** Boundary mistakes. `max-width: 600px` includes 600 itself; "below 600" does not. Test the edges (599, 600, 1023, 1024).

{{check:s04-browser-navigation-viewport-quiz:q5}}

## Debug mission

{{exercise:s04-browser-navigation-viewport-breakpoint-debug}}

## Predict mission

Your real-browser predictions: screen sizes, frames and the Back button.

{{exercise:s04-browser-navigation-viewport-predict}}

## Boss challenge

{{exercise:s04-browser-navigation-viewport-history-boss}}

## Check yourself

{{check:s04-browser-navigation-viewport-quiz:q4}}

Then finish the quiz below.

> **Interview connection:** "How do you test responsive behaviour?" A good answer: run the same checks at chosen viewport sizes (at least mobile and desktop), test breakpoint edges, and use device emulation; separately mention how to handle iframes, new tabs and the Back button.

## What you just unlocked

You understand the moving parts around a page: tabs, history, frames and screen size. Next: **accessibility**, the roles and names that let tools (and people using screen readers) understand a page.
