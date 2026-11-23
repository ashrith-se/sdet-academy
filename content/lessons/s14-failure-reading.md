> **Mission:** By the end you can read a Playwright failure message, find the line in your own code, and name the cause in one short sentence.

**Time:** about 15 minutes. **Needs:** `s02-stack-traces` and `locators-login`.

## Hook

On Monday morning a teammate pastes 40 lines of red text into the team chat. The message says only "it broke".

You do not need to read all 40 lines. A failure message has a fixed shape. Once you know the shape, you find the answer in about 30 seconds.

The text in this lesson was copied from real runs on the practice app. You only read it here. You do not need a browser for this lesson.

## Code you will see

| You will see | It means |
|---|---|
| `'Hello'` | text, written inside quote marks |
| `{ a: 'x', b: 'y' }` | an object: a small list of named values |
| `export const answers = { ... }` | a value the checker can read |
| `function f(text) { ... }` | a small piece of code you can run |

## Concept 1: the parts of a failure message

Here is a real failure. A test typed a wrong password and checked the error text.

```diagram
 Error: expect(locator).toHaveText(expected) failed   <- 1. WHAT check failed
                                                      
 Locator:  getByRole('alert')                         <- 2. WHERE it looked
 Expected: "Invalid email or password"                <- 3. what the test wanted
 Received: "Something went wrong"                     <- 4. what the page showed
 Timeout:  5000ms                                     <- 5. how long it tried
 Call log:                                            <- 6. a diary of the tries
   - waiting for getByRole('alert')
   14 x locator resolved to <p role="alert">...</p>
```

Read it from the top. Line 1 names the check. Lines 3 and 4 give the two values to compare. The diary at the bottom shows how many times Playwright tried.

The test did not break by accident. The page showed different words from the words the test wanted. This is a **wrong value** failure.

> **Analogy:** a failure message is a receipt. It lists what you ordered (Expected), what arrived (Received) and where it was checked (Locator).

In plain English: find Expected and Received first, then compare them.

{{check:s14-failure-reading-quiz:q1}}

Now try it with the real message.

{{exercise:s14-failure-reading-quickwin}}

> **Common mistake:** deciding the app is broken before reading Received. Sometimes the test is wrong. Maybe the page shows the right words and the test expects old words.

## Concept 2: the stack trace

A **stack trace** is a list of lines that start with `at`. Each line is one **frame**. A frame names a function, a file and a line number.

Example frame: `at /work/tests/cart.spec.ts:14:22`. It means file `cart.spec.ts`, line 14, column 22.

```diagram
 Error: expect(received).toBe(expected)
     at assertCount  (node_modules/playwright/...)   <- library code
     at checkCart    (node_modules/playwright/...)   <- library code
     at tests/cart.spec.ts:14:22                     <- YOUR code: start here
     at node_modules/playwright/lib/worker/...       <- library code again
```

The top frame is where the error began. Often it sits inside a library. You cannot change a library. So look for the first frame inside your own folder, such as `tests/`.

Playwright also prints a **code frame**: a few lines of your file with an arrow `>` on the failing line. This is the fastest way to see the line.

```diagram
     12 |   await page.getByRole('button', { name: 'Login' }).click();
  >  13 |   await expect(page.getByRole('alert')).toHaveText('Invalid ...');
        |                                         ^
     14 | });
```

In plain English: skip the library lines, then read the first line that is yours.

{{check:s14-failure-reading-quiz:q2}}

## Debug mission

A teammate wrote a helper that should return the first frame in your own code. It returns a library frame instead. Find out why and fix it.

{{exercise:s14-failure-reading-stack-debug}}

Root cause: the helper keeps the first line that contains `MY_CODE_FOLDER`. An empty text is part of every line. So the first line always matched. A good filter text appears only in your own frames.

## Concept 3: four common kinds of failure

Most failures you see in the first months are one of these four.

| Kind | What the message says | Usual reason |
|---|---|---|
| Wrong value | `Expected` and `Received` are both texts | the page, or the test, has the wrong words |
| Element missing | `element(s) not found` after a timeout | wrong locator, or the page never got there |
| Too many matches | `strict mode violation ... resolved to 2 elements` | the locator is too general |
| Action timeout | `Test timeout of 4000ms exceeded` while waiting to click | the thing to click never appeared |

**Strict mode** means a locator must match exactly one element when you act on it. If it matches two, Playwright stops. It does not guess.

Here is a real strict mode failure. It had two buttons, `Save` and `Save draft`. The name `Save` matches both.

```diagram
 Error: locator.click: Error: strict mode violation:
   getByRole('button', { name: 'Save' }) resolved to 2 elements:
     1) <button>Save</button>
     2) <button>Save draft</button>
```

The fix is a more exact locator, for example `{ name: 'Save', exact: true }`.

In plain English: the first line of the message tells you which kind of failure you have.

{{check:s14-failure-reading-quiz:q3}}

## Boss challenge

Four failures. Name the cause of each one.

{{exercise:s14-failure-reading-boss}}

## Check yourself

{{check:s14-failure-reading-quiz:q4}}

{{check:s14-failure-reading-quiz:q5}}

> **Interview connection:** "A test failed in the pipeline. What do you do first?" A strong answer says: "I read the first lines of the message. I find Expected and Received. I find the first frame in my own code. Then I decide if it is a wrong value, a missing element or a timeout." Then add that you look at the trace if the message is not enough.

## What you just unlocked

You can break a failure message into parts and find the line to fix. Next you learn to add your own clues with logging and breakpoints, for the times when the message is not enough.
