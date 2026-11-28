> **Mission:** By the end you can say how the Playwright Library differs from the Test runner. You can write a standalone script that starts and closes a browser, and keep it from leaking browsers.

**Time:** about 20 minutes. **Needs:** `locators-login` and `s02-async-await`.

## Hook

You need to check 40 pages for a missing title. You do not need tests, reports or retries. You need a short script that opens each page, reads the title and prints it.

Playwright can do that too. The browser engine under Playwright Test is available on its own. This is the **Playwright Library**.

**Honest note:** the academy really runs the exercises in this lesson. A hidden checker calls your function. Your function starts a real browser, visits the practice app and closes the browser. Each run takes a few seconds.

## Code you will see

| You will see | It means |
|---|---|
| `import { chromium } from 'playwright';` | bring in the tool that starts a Chromium browser |
| `await browser.close();` | close the browser and wait until it has closed |
| `try { ... } finally { ... }` | the `finally` part runs even when an error happens |
| `async function f() { ... }` | a function that can use `await` |

## Concept 1: Test Runner versus Library

Playwright comes in two layers.

```diagram
  +--------------------------------------------------+
  |  Playwright Test  (@playwright/test)              |
  |  test(), expect(), fixtures, config, reporters,   |
  |  retries, parallel workers, trace on failure      |
  |  +--------------------------------------------+  |
  |  |  Playwright Library  (playwright)          |  |
  |  |  chromium.launch(), browser, page, locator |  |
  |  +--------------------------------------------+  |
  +--------------------------------------------------+
```

The **Library** gives you the browser and the page. You decide everything else: when to start, what to check, when to stop.

The **Test Runner** adds a test framework on top. It starts and closes browsers for you. It also gives you `expect`, reports, retries and parallel runs.

| | Test Runner | Library |
|---|---|---|
| Start and close the browser | done for you | you do it |
| Checks (`expect`) | built in | you write your own |
| Reports, retries, parallel runs | built in | not included |
| Typical use | a test suite | a script, a tool, a service |

In plain English: the Library is the engine. The Test Runner is the engine plus a dashboard.

{{check:s17-library-first-script-quiz:q1}}

## Concept 2: the objects and the lifecycle

The Library has a small family of objects. Each one holds the next.

```diagram
  chromium            BrowserType   starts a browser
     |  launch()
     v
  browser             Browser       the browser program
     |  newContext()
     v
  context             BrowserContext   a clean profile (cookies, storage)
     |  newPage()
     v
  page                Page          one tab
     |  locator(...)     frames inside the page are Frame objects
     v
  locator             Locator       finds elements
```

`browser.newPage()` is a shortcut. It makes a context and a page together.

A script has a **lifecycle**: start, work, stop.

```diagram
  1. launch   const browser = await chromium.launch();
  2. open     const page = await browser.newPage();
  3. work     await page.goto(...);  read something
  4. close    await browser.close();      <- never skip this
```

Step 4 matters. A browser that is not closed stays in memory. If your script throws an error in step 3, step 4 never runs. So put it in a `finally` block.

> **Analogy:** opening a browser is like switching on a stove. You must always switch it off, even when the cooking goes wrong.

In plain English: launch, work, and always close in `finally`.

{{check:s17-library-first-script-quiz:q2}}

{{exercise:s17-library-first-script-title}}

### The Frame object

A page can hold other pages inside it. These are called **frames**. The most common one is an `<iframe>`: a box on the page that shows another web page, such as a payment form. Playwright gives each one a `Frame` object.

Here is a page with one iframe called `pay`:

```html
<h1>Main</h1>
<iframe name="pay" srcdoc="<button>Pay</button>"></iframe>
```

Every page has a **main frame**. That is the page itself. The iframe is a second frame inside it.

```js
console.log(page.frames().length);               // 2: the main frame and the iframe
console.log(page.frames().map((f) => f.name())); // [ '', 'pay' ]
const frame = page.frame({ name: 'pay' });       // find a frame by its name
await frame.locator('button').click();           // locators work the same way
console.log(await frame.getByRole('button', { name: 'Pay' }).count());   // 1
```

We ran this code. The first line printed `2`. The names were `''` for the main frame (it has no name) and `'pay'`. The last line printed `1`.

A `Frame` has the same locator methods as a `Page`: `locator`, `getByRole`, `getByText` and more. A `Page` is really a main frame plus extras like `goto` and `screenshot`.

A shorter way is `page.frameLocator('iframe[name=pay]')`. It gives a locator that looks inside the frame and waits for it. Most scripts use that. Use `page.frames()` when you need the list of frames, for example to find out how many a page has.

> **Common mistake:** calling `page.getByRole('button', { name: 'Pay' })` for a button inside an iframe. A page locator does not look inside frames. It finds nothing.

In plain English: a Frame is a page inside a page. Use `frame.locator` or `page.frameLocator` to reach what is inside it.

{{check:s17-library-first-script-quiz:q5}}

## Debug mission

A script throws an error for a missing page. The browser stays open after every error.

{{exercise:s17-library-first-script-leak-debug}}

Root cause: the `finally` block was empty. When the page did not exist, the code threw an error before the end of `try`. Nothing closed the browser. With `await browser.close()` inside `finally`, the browser closes after a good run and after an error.

## Concept 3: a standalone script

A **standalone script** is a file that you run with Node. No test runner is involved.

```diagram
  // check-title.mjs
  import { chromium } from 'playwright';

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:4320/report.html');
    console.log(await page.title());
  } finally {
    await browser.close();
  }
```

You run it in a terminal: `node check-title.mjs`. The expected output is one line:

```diagram
  Sales report
```

Notice what is missing. There is no `test(...)`, no `expect`, no report. If the title is wrong, the script does not fail. It prints the wrong title. If you want a pass or fail, you must write it yourself. A script that must fail can set an exit code. You learn that in the next lesson.

The exercises here use a function in a module, such as `readTitle(baseUrl)`. That is how a script becomes reusable and testable: the work sits in a function, and a hidden checker can call it.

> **Common mistake:** writing `import { test } from '@playwright/test'` in a standalone script. The test API only works inside the test runner. Use `import { chromium } from 'playwright'`.

In plain English: a script does the work and prints. A test checks and fails.

{{check:s17-library-first-script-quiz:q3}}

## Boss challenge

Write the lines that log in, inside a standalone script.

{{exercise:s17-library-first-script-login-boss}}

## Check yourself

{{check:s17-library-first-script-quiz:q4}}

> **Interview connection:** "When would you use the Playwright Library instead of Playwright Test?" A strong answer: "For scripts and tools where I do not need a test framework: reading data from pages, taking screenshots, filling a form, checking links. For test suites I use Playwright Test, because I get the fixtures, retries, reporters and parallel runs for free."

## What you just unlocked

You can write a standalone script with a safe lifecycle. Next you use the Library for API calls, events, reusable services and command-line tools.
