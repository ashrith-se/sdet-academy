> **Mission:** By the end you can choose which browsers to test, test a page on a phone-size screen, and write a test that fails when the phone layout breaks.

**Time:** about 25 minutes. **Needs:** `s09-emulation-permissions` and `s10-config-projects`.

## Hook

A shop owner opens the site on a phone. The menu is gone. There is no button to open it. Every test passed, because every test ran on a wide desktop screen. The customer left.

A page can work in one browser and fail in another. It can work on a wide screen and fail on a narrow one. This lesson shows how to test for both.

## Code you will see

| Code | Plain meaning |
|---|---|
| `projects: [ ... ]` | a list of runs. Each run has its own browser settings |
| `devices['Pixel 7']` | the ready-made settings of one phone |
| `viewport: { width, height }` | the size of the visible page area, in pixels |
| `isMobile`, `hasTouch` | the browser acts like a phone, with a touch screen |
| `test.use({ ... })` | settings for all tests in this file |

## Concept 1: Which browsers should you test?

Three **browser engines** sit behind almost every browser. An engine is the part that reads the page and draws it.

| Engine | Browsers that use it | Playwright name |
|---|---|---|
| Chromium | Chrome, Edge, Opera | `chromium` |
| Gecko | Firefox | `firefox` |
| WebKit | Safari on Mac and iPhone | `webkit` |

Each engine can draw a page a little differently. So a strategy helps. A **test strategy** is a plan: what you test, where, and why.

A good plan for most teams:

1. Run every test on **Chromium**. Most users and most developers use it.
2. Run your most important tests (login, search, checkout) on **Firefox** and **WebKit** too.
3. Add **one phone project** for the layout tests.
4. Check your own site statistics. Test the browsers your users really have.

```diagram
 same tests (tests/*.spec.js)
        |
   +----+-----------+-----------+
   |                |           |
 project          project     project
 chromium         firefox     webkit
 Desktop Chrome   Desktop     Desktop
                  Firefox     Safari
```

In a config file each engine is one **project**. Here is the shape:

```js
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
],
```

You run all of them with `npx playwright test`. You run one with `npx playwright test --project=firefox`. On your own computer you first install the browsers with `npx playwright install`.

**Honest note:** the academy runner only runs **Chromium**. It never starts Firefox or WebKit. So in the exercises you write config objects for the matrix, and the academy reads them. The browser tests you write run in Chromium. On your own computer the same config runs all three engines.

> **Analogy:** a shop that sells shoes. You do not try them on one foot size only. You try the sizes that most customers buy.

> **Common mistake:** running every test on every browser. Three browsers take about three times as long. Run all tests on one browser. Run a small important set on the others.

In plain English: one project per browser engine. Test the most important things on all of them.

{{check:s21-cross-browser-responsive-quiz:q1}}

{{exercise:s21-cross-browser-responsive-matrix}}

## Concept 2: Screen size and responsive layout

Open the Responsive lab page at `/lab/responsive.html` on a wide screen. You see a row of menu links and a table of orders. Make the window narrow. The links disappear and a **Menu** button appears. The table turns into cards.

This is **responsive design**: the page changes its layout to fit the screen. The page changes at a **breakpoint**. On this page the breakpoint is 768 pixels. A **pixel** is one dot of the screen.

| Screen width | Layout | What you see |
|---|---|---|
| 768 or wider | desktop | links in a row, no Menu button |
| 767 or narrower | mobile | Menu button, links hidden, table as cards |

A test must choose the screen size. The **viewport** is the size of the visible page. A new Playwright test browser is **1280 by 720** pixels. That is always the desktop layout.

```js
test.use({ viewport: { width: 375, height: 700 } });   // every test in this file
// or, inside one test:
await page.setViewportSize({ width: 375, height: 700 });
```

Then test what a phone user needs: the Menu button is visible, the links are hidden, and pressing the button shows the links.

You can also test that nothing is too wide. This line is true when the page does not scroll sideways:

```js
document.documentElement.scrollWidth <= document.documentElement.clientWidth
```

> **Analogy:** a rubber band around a box. A responsive page stretches or shrinks to fit the box. Your test chooses the box.

> **Common mistake:** testing the phone menu with the default screen. The test then looks at the desktop page and says the button is missing.

In plain English: set the viewport first. Then test what a user on that screen needs.

{{check:s21-cross-browser-responsive-quiz:q2}}

{{exercise:s21-cross-browser-responsive-phone-menu-debug}}

## Concept 3: Device emulation

A phone is more than a small screen. It has a touch screen, a sharp display and its own browser text. **Device emulation** means a desktop browser pretends to be a phone. You met `devices` in an earlier lesson. Here is what is inside one:

| Setting | Meaning | Pixel 7 value |
|---|---|---|
| `viewport` | size of the page area | 412 by 839 |
| `isMobile` | acts like a phone browser | `true` |
| `hasTouch` | has a touch screen | `true` |
| `deviceScaleFactor` | screen sharpness | 2.625 |
| `userAgent` | the browser text the page reads | contains `Mobile` |

Two more settings change what the page shows to a visitor:

- `locale: 'de-DE'`: the language and number style.
- `timezoneId: 'Europe/Berlin'`: the clock zone.

You can spread a whole device, or pick single settings:

```js
test.use({ ...devices['Pixel 7'], locale: 'de-DE', timezoneId: 'Europe/Berlin' });
```

Two facts to remember:

1. `isMobile` is **not supported in Firefox**. A Firefox project ignores it.
2. A full device has `defaultBrowserType` inside. Playwright does not allow that inside a `test.describe`, because it needs a new worker. Use the device at the top of the file or in a project. Inside a `describe`, use single settings such as `viewport`, `isMobile` and `hasTouch`.

**Honest note:** emulation is a good, fast check of the layout. It is not a real phone. It does not find bugs in real iPhone Safari or in a real touch keyboard. Use real devices for those.

> **Analogy:** an actor in a costume. The costume changes how the actor looks. It does not change who the actor is.

In plain English: a device is a bundle of settings. It makes a desktop browser act like a phone.

{{check:s21-cross-browser-responsive-quiz:q4}}

## Boss challenge

Finish one test file for both screen sizes. It must catch two planted defects: a missing phone menu, and a table that is too wide.

{{exercise:s21-cross-browser-responsive-boss}}

{{check:s21-cross-browser-responsive-quiz:q5}}

## Check yourself

The quiz has six questions.

> **Interview connection:** "How do you decide which browsers to test?" A good answer names the three engines. It says you use real user statistics, run everything on one browser, and run the important tests on the others. It also mentions one phone project, and that emulation is not a real device.

## What you just unlocked

You can build a browser matrix, set the screen size, and emulate a phone. Next you will test a page in other languages: dates, prices and right-to-left text.
