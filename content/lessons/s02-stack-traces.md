> **Mission:** By the end you can read a stack trace from the top, match common error messages to their causes, and follow a short debugging routine.

A red wall of text appears in the terminal. Beginners see noise. Senior engineers see a **map** that says "this function, in this file, on this line, called by that one". Reading it takes ten seconds once you know the layout, and it is the single most valuable debugging habit.

## Concept 1: reading a stack trace

When an error is created, JavaScript records the **call stack**: the chain of functions that were running, innermost first. Printed, it is the **stack trace**.

```js
function checkout(cart) { return total(cart.items); }
function total(items) { return items.map(price).join(","); }
function price(item) { return item.cost.toFixed(2); }
checkout({ items: [{ name: "pen" }] });
```

```diagram
 TypeError: Cannot read properties of undefined (reading 'toFixed')
     at price    (shop.js:3:37)      <- 1. WHERE it blew up (read here first)
     at Array.map (<anonymous>)      <- 2. library code in between
     at total    (shop.js:2:34)      <- 3. who called price
     at checkout (shop.js:1:34)      <- 4. who called total
     at shop.js:4:1                  <- 5. the starting call
 ^ first line: error TYPE and MESSAGE
 file:line:column tells you exactly where to look
```

How to read it:

1. **Line 1** is the error name and message. Say it out loud in plain words: "Something undefined was used with `.toFixed`."
2. **The first `at` line** is where it blew up. Open that file at that line. The mistake is usually here or just above it.
3. Lower lines show *how we got here*. They help when the bad value came from a caller (here `item.cost` was missing, produced by whoever built the cart).
4. Ignore lines that mention `node:internal` or `node_modules` until you have checked your own code.

> **Analogy:** A stack of plates, but each plate is a function call. The top plate (first line) is the one that cracked; the plates under it are everyone who handed it down.

The stack is also available in code as `error.stack`, a string with those lines. In test reports, Playwright prints a similar trace with a code frame.

{{exercise:s02-stack-traces-trace}}

{{check:s02-stack-traces-quiz:q1}}

## Concept 2: the usual suspects (diagnosing common errors)

Most errors you will see fall into a small set. Learn the message, learn the cause:

```diagram
 message                                    usual cause
 -----------------------------------------  ----------------------------------
 Cannot read properties of undefined        you read .x of a missing value:
   (reading 'x')                              wrong name, data not loaded yet,
                                              array index out of range
 x is not a function                        typo, forgot to import, called a
                                              value that is not a function
 x is not defined (ReferenceError)          typo, missing import, or variable
                                              lives in another scope
 Assignment to constant variable            re-assigned a const; use let
 Unexpected token / JSON ... position N     invalid JSON text or a code typo
 Cannot find module './x.js'                wrong path or missing file extension
 x is not iterable                          for...of or spread on a non-array
 Maximum call stack size exceeded           function calls itself forever
```

A good read of "Cannot read properties of **undefined** (reading **'name'**)" says: *the thing before the dot was undefined*. Work backwards: who should have set it? Was it an async value you forgot to `await` (a later lesson)? Was the array empty?

{{exercise:s02-stack-traces-diagnose}}

## Concept 3: debugging techniques

Debugging is detective work, not guessing. A reliable routine:

1. **Reproduce** it reliably, with the smallest example you can (a **minimal reproduction**).
2. **Read** the error and trace fully before touching code.
3. **Form a hypothesis**: "I think `items` is empty here".
4. **Check the hypothesis** with evidence: `console.log("items:", items)` (label your logs!), `console.table(rows)` for lists of objects, `typeof`, or a `debugger;` statement with the debugger attached. To attach it, run `node --inspect-brk file.js`, then open the browser DevTools. VS Code can do the same with breakpoints.
5. **Fix one thing**, then re-run. If it did not help, undo, and go back to step 3.
6. **Divide and conquer**: halve the code (comment out half, or log in the middle) until the bad value is isolated.

> **Analogy:** A doctor does not operate on a hunch: symptoms, hypothesis, test, treatment. Changing five things at once is like taking five medicines and not knowing which one worked.

```diagram
 input --> step A --> step B --> step C --> output (wrong!)
              log here:  ok?  ->  log here: ok?  -> log here: BAD
                                                       ^ the bug is between B and C
```

Two bonus habits help a lot. First, add a failing test BEFORE you fix a bug. Then the bug cannot come back without anyone noticing. Second, read the *whole* error message. It often names the exact property.

Use the routine on a real chain of three functions:

{{exercise:s02-stack-traces-hunt}}

> **Common mistake:** Fixing the place where the error *appears* instead of the place where the bad value was *created*. The top of the trace tells you where it crashed; ask who produced the bad data.

## Boss challenge: build an error reporter

Write a helper that a test framework needs. It runs a function. It turns whatever the function throws into a tidy report with the call chain. Strings, objects and `null` can be thrown too, so the hidden tests try those.

{{exercise:s02-stack-traces-boss}}

## Check yourself

> **Interview connection:** "A test fails with 'Cannot read properties of undefined'. What do you do?"

- Answer: Read the trace from the top to the first line of my own code. Find what was undefined. Check what produced it. Reproduce it with the smallest example. Add a log or breakpoint to confirm. Fix the source and add a test.

"How do you debug a flaky failure?"

- Answer: Reproduce it under the same conditions. Capture the logs and the trace. Look for timing problems and shared state. The async lessons cover these.

## What you just unlocked

You can read a stack trace, name the common errors, and follow a debugging routine, which earns the `debugging-trace` skill evidence. Next: why some code runs "later", the event loop.
