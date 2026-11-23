> **Mission:** By the end you can name the browser, context and page, explain test isolation, and fix a test that relied on another test.

**Time:** about 15 minutes. **Needs:** `s06-first-test`.

## Hook

Two tests run in the same file. The first one logs in. The second one expects the user to be logged in. On Monday it passes. On Tuesday, tests run in a different order, and it fails. Nobody changed the code.

The reason is that tests must not depend on each other. Playwright helps you with that. This lesson shows how.

## Code you will see

| You will see | It means |
|---|---|
| `async function login(page) { ... }` | a helper: steps you can reuse |
| `await login(page);` | run the helper, and wait for it |
| `true` / `false` | yes / no |
| `'A'` | a letter inside quotes: your answer |

## Concept 1: browser, context, page

Think of three layers.

```diagram
 browser   one browser program, for example Chromium
   |
   +-- context   one clean profile: its own cookies and storage
   |      |
   |      +-- page   one tab
   |      +-- page   another tab (shares the same cookies)
   |
   +-- context   another clean profile (shares nothing)
```

- The **browser** is the program.
- A **context** is like a fresh browser profile, or an incognito window. It owns the cookies and the storage.
- A **page** is one tab inside a context.

In a test, you usually only use `page`. Playwright makes the browser and the context for you.

> **Analogy:** a browser is a house. A context is one flat in the house, with its own keys. A page is one room in the flat.

In plain English: browser holds contexts. A context holds pages. Cookies belong to the context.

{{check:s06-browser-context-page-quiz:q1}}

{{check:s06-browser-context-page-quiz:q6}}

{{exercise:s06-browser-context-page-match}}

## Concept 2: test isolation

**Isolation** means each test starts clean. Playwright Test gives every test a new context. A new context has no cookies and an empty storage.

```diagram
 test 1: new context -> logs in -> context closed
 test 2: new context -> NOT logged in (clean)
 test 3: new context -> NOT logged in (clean)
```

This is good for you:

- A test cannot break another test by leaving a mess.
- Tests can run at the same time and in any order.
- When a test fails, you know that it failed alone.

Starting a new browser is slow (seconds). A new context is very fast (milliseconds). That is why Playwright reuses the browser and makes a new context for each test.

> **Common mistake:** "Test 2 needs the login from test 1, so I will keep the order." That works until the order changes. Make each test log in for itself.

In plain English: every test gets a clean context, so tests do not share a login or any saved data.

{{check:s06-browser-context-page-quiz:q2}}

{{check:s06-browser-context-page-quiz:q5}}

## Debug mission

The second test expects a login that it never made. This test runs in a real browser. Read the failure and fix the test.

{{exercise:s06-browser-context-page-debug}}

The fix is a **helper**: a small function that holds repeated steps. Every test that needs a login calls it. Later you will learn `beforeEach`, which runs a helper before every test, and fixtures that do this for you.

## Concept 3: the built-in fixtures

You have seen `{ page }`. A test can ask for more fixtures by name:

```js
test('example', async ({ page, context, browser }) => {
  const second = await context.newPage(); // a second tab in the same context
});
```

| Fixture | What it is |
|---|---|
| `page` | a new tab, ready to use |
| `context` | the clean context that holds the page |
| `browser` | the shared browser program |

The second tab shares the cookies of the first tab, because both are in one context.

In plain English: fixtures are ready-made objects. Ask for the ones you need by name.

{{check:s06-browser-context-page-quiz:q3}}

{{check:s06-browser-context-page-quiz:q4}}

## Mini boss

Predict what three different tests can see. Answer four true or false questions.

{{exercise:s06-browser-context-page-boss}}

> **Interview connection:** "What is test isolation in Playwright?" A good answer: each test gets its own context, so cookies and storage are not shared. It makes tests safe to run in parallel and in any order. The browser is shared, because it is slow to start.

## What you just unlocked

You know the three layers, why tests stay apart, and how to give a test its own login. Next you will run tests from the command line.
