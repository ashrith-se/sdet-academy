> **Mission:** By the end you can catch console errors and failed requests with listeners, and attach evidence to a test result.

**Time:** about 20 minutes. **Needs:** `s14-trace-screenshots`.

## Hook

A teammate says: "The report test is green, but users see a broken report." You open the page. The table is empty. The test only checked that the page loaded.

Behind the scenes, the page asked the server for data and got an error. The page printed that error in its console. Nobody listened. In this lesson you listen.

## Code you will see

| You will see | It means |
|---|---|
| `page.on('console', (message) => { ... })` | run my code each time the page prints a message |
| `message.type()` | the kind of message: `log`, `warning`, `error` |
| `response.status()` | the number the server answered with, such as 200 or 500 |
| `badResponses.push('text')` | add one item to the end of a list |

## Concept 1: console messages and page errors

The **console** is the place where a web page prints messages. Developers call `console.log` and `console.error` to write there. You can see it in the browser developer tools.

Playwright lets your test listen. A **listener** is a small function that runs each time something happens. Here it runs for every console message.

```diagram
  page.on('console', (message) => {
    message.type()   ->  'log' | 'warning' | 'error' | ...
    message.text()   ->  the words that were printed
  });
```

The practice report page prints this when the server fails:

```diagram
  error   Failed to load resource: the server responded with a status of 500
  error   Report request failed with status 500
```

A different kind of problem is a **page error**. This is an exception that the page code did not handle. You listen with `page.on('pageerror', (error) => { ... })`. The `error` has a `message`.

Important: Playwright does **not** fail your test when the page prints an error. You must listen and decide.

> **Analogy:** the console is the page's diary. A test that never reads the diary misses what the page admits.

Register the listener **before** the action that causes the message. A listener added after the click misses messages that came earlier.

In plain English: add a listener, collect the errors, then check the list at the end.

{{check:s14-console-network-diagnostics-quiz:q1}}

{{exercise:s14-console-network-diagnostics-console-quickwin}}

## Concept 2: failed requests

A **request** is a question the page sends to a server. A **response** is the answer. Every response has a **status**: a number that says how it went.

```diagram
   200 OK                 everything is fine
   302 / 304              redirect / not changed: fine
   404 Not Found          the thing does not exist
   500 Server Error       the server broke
```

You listen to responses with `page.on('response', (response) => { ... })`. Use `response.status()` and `response.url()`.

There is a second event, `page.on('requestfailed', ...)`. It fires when a request could not finish at all: the connection was refused, the request was cancelled, or the network dropped.

A response with status 500 is **not** a failed request in this sense. The server did answer. So:

| Problem | Event to use |
|---|---|
| The server answered 404 or 500 | `response`, check `status() >= 400` |
| The request never got an answer | `requestfailed` |

In plain English: use `response` for error statuses and `requestfailed` for no answer at all.

{{check:s14-console-network-diagnostics-quiz:q2}}

## Debug mission

A helper should list failed requests. It returns nothing on a list that has a 404 and a 500. Fix it.

{{exercise:s14-console-network-diagnostics-requests-debug}}

Root cause: the test was `status > 500`. A status of exactly 500 is not greater than 500, and 404 is smaller. The first error status is 400, so the right test is `status >= 400`.

## Concept 3: attachments and TestInfo

Every test can ask for a second value named `testInfo`. It holds facts about the running test, such as its title, its status and which retry it is.

```diagram
  test('name', async ({ page }, testInfo) => {
    ...
    await testInfo.attach('bad-responses', {
      body: JSON.stringify(list),
      contentType: 'application/json',
    });
  });
```

An **attachment** adds a file or text to the result of one test. The HTML reporter and the JSON reporter show it. When a test fails in the pipeline, a person can read your attached list without running anything.

Use attachments for facts that help to diagnose: failed responses, console errors, the data used. Do not attach secrets.

In plain English: an attachment is a note stapled to the test result.

{{check:s14-console-network-diagnostics-quiz:q3}}

## Boss challenge

Write the listener that collects failed responses. The starter attaches the list for you.

{{exercise:s14-console-network-diagnostics-responses-boss}}

## Check yourself

{{check:s14-console-network-diagnostics-quiz:q4}}

> **Interview connection:** "How do you find errors that the user interface hides?" A strong answer: "I listen to console errors and page errors, and to responses with status 400 or more. I register listeners before the action. I attach the collected list to the result so the report shows it." Add that you decide which messages are allowed, so the test is not noisy.

## What you just unlocked

You can see what the page says in its console and what the server answered. Next you use this to find the cause of flaky tests.
