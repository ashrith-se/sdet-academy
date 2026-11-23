> **Mission:** By the end you can use the Library for API calls and events. You can build a reusable page-check tool with an exit code. You can decide when to use Playwright Test and when not to.

**Time:** about 20 minutes. **Needs:** `s17-library-first-script`.

## Hook

Your team wants a nightly check: "Do all our main pages still open?" You could write a test suite. But the job is small: open some pages, say OK or FAIL, and tell the build server by exit code.

This lesson shows three more parts of the Library, and then helps you choose the right tool.

**Honest note:** the exercises really run a browser or send real requests to the practice app. The command-line part is practised as a function that returns the exit code. The academy never gives a page a real shell.

## Code you will see

| You will see | It means |
|---|---|
| `request.newContext({ baseURL })` | make an HTTP client with no browser |
| `page.on('response', (response) => { ... })` | run my code for each response |
| `process.argv.slice(2)` | the words typed after the command |
| `results.every((r) => r.ok)` | true when every item has `ok` set to true |

## Concept 1: APIRequestContext

An **API request context** is an HTTP client that comes with Playwright. It sends requests and reads answers. It starts **no browser**. So it is fast.

```diagram
  import { request } from 'playwright';

  const api = await request.newContext({ baseURL: 'http://127.0.0.1:4320' });
  const res = await api.get('/api/products');
  console.log(res.status(), (await res.json()).total);
  await api.dispose();           <- close it, like a browser

  Output:  200 24
```

Use it to prepare data, to check an API, or to log in without clicking. A request context from a browser page shares the cookies of that page.

You must call `dispose()` when you are done, in a `finally` block, just like closing a browser.

In plain English: it is Playwright's own `fetch`, with cleanup.

{{check:s17-library-services-quiz:q1}}

{{exercise:s17-library-services-api-quickwin}}

## Concept 2: event-driven automation

Pages send **events**: a response arrived, a message was printed, a dialog opened, a new tab appeared. With `page.on(name, handler)` your script reacts to them.

```diagram
  page.on('response', (response) => { ... })   a response arrived
  page.on('console',  (message) => { ... })    the page printed something
  page.on('dialog',   (dialog) => { ... })     an alert or confirm opened
  page.on('pageerror', (error) => { ... })     an unhandled page error
```

One rule decides everything: a handler only hears events that happen **after** you add it. Add it before the action that causes the event.

> **Common mistake:** adding the listener at the end, next to the code that uses the list. By then the events are over.

In plain English: add the listener first, then do the action.

{{check:s17-library-services-quiz:q2}}

## Debug mission

A script should list failed responses. It returns an empty list although the server answers with status 500.

{{exercise:s17-library-services-events-debug}}

Root cause: the listener was added after the script had already waited for the page to finish. The response came earlier. Moving the listener above the click lets the script hear it.

## Concept 3: reusable services and command-line tools

When you write a script twice, turn the repeated part into a **function** that other code can call. A function that does one job for others is a small **service**. `checkPage(baseUrl, path)` is one: it opens a page and says `{ ok, title }`.

A command-line tool is a script that reads its arguments from `process.argv` and tells the computer how it ended with an **exit code**.

```diagram
  node check-pages.mjs /report.html /login.html
                       ^^^^^^^^^^^^^^^^^^^^^^^^
                       process.argv.slice(2) = ['/report.html', '/login.html']

  Output:   OK   /report.html (Sales report)
            OK   /login.html (Sign in)
  Exit code: 0        <- 0 means success
  
  If one page fails:   FAIL /nope.html ()   -> exit code 1
```

The last line of such a script is `process.exit(await main(base, paths))`. Build servers read the exit code. Code `0` is a pass. Any other number is a fail. That is how a plain script can fail a pipeline.

In plain English: put the work in functions, and end the tool with an honest exit code.

{{check:s17-library-services-quiz:q3}}

## Concept 4: when to use Playwright Test and when not to

You now know both tools. Choose by the job.

| Job | Better tool | Why |
|---|---|---|
| Check that features work, many tests, many people | Playwright Test | checks, reports, retries, parallel runs |
| One-time or nightly data collection from pages | Library script | no framework needed |
| Take screenshots of 30 pages | Library script | simple loop |
| Prepare data through the API before tests | Library request context, or the `request` fixture in tests | fast, no browser |
| A shared tool for the team with options | Library service and command-line tool | reusable, exit code |

**Practical outcome: a script compared with a suite.** A suite and a script can open the same pages. The suite gives you a report, a trace and retries without extra code. The script gives you full control and no extra weight, but you write the checks, the failures and the cleanup yourself.

Do not use a script to replace tests that the team needs to trust. A script that never fails is not a test.

In plain English: tests for proof, scripts for chores.

{{check:s17-library-services-quiz:q4}}

## Boss challenge

Finish a page-check tool so that it ends with the right exit code.

{{exercise:s17-library-services-cli-boss}}

## Check yourself

{{check:s17-library-services-quiz:q5}}

> **Interview connection:** "How do you use Playwright outside a test suite?" A strong answer: "With the library: launch a browser, do the work and close it in finally. I use the request context for API calls and page.on for events. I put repeated work in functions and give command-line tools a correct exit code. For tests the team must trust, I use Playwright Test."

## What you just unlocked

You can use Playwright for scripts, services and API calls, and choose the right tool. Next you look at other tools in the testing world, and at how AI fits in.
