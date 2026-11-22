> **Mission:** By the end you can read an error message and a stack trace, find the first line of your own code in it, name the error category, use `console.log` to find wrong values, and explain what a debugger does.

## Hook: the wall of red text

Your script prints ten lines of red text and stops. Beginners panic and scroll; experienced engineers smile, because an error message is the most helpful thing a program ever tells you: **what** went wrong, **where** it happened and **who called whom** to get there. This lesson teaches you to read that message in under a minute. Every mistake you make from now on becomes a clue, not a failure.

## Concept 1: anatomy of an error and its stack trace

This is the real output of Node 24 for a small script that reads `user.address.city` when one user has no address:

```
file:///C:/work/app.mjs:2
  return user.address.city;
                      ^

TypeError: Cannot read properties of undefined (reading 'city')
    at getCity (file:///C:/work/app.mjs:2:23)
    at main (file:///C:/work/app.mjs:7:38)
    at file:///C:/work/app.mjs:10:1
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)
    at async node:internal/modules/esm/loader:647:26

Node.js v24.22.1
```

Read it from three angles:

```diagram
 file:///C:/work/app.mjs:2          <- WHERE it stopped (file, line 2)
   return user.address.city;        <- the offending line, with a ^ marker
                         ^
 TypeError: Cannot read properties  <- WHAT: error TYPE + MESSAGE
   of undefined (reading 'city')       (user.address was undefined)
     at getCity (...app.mjs:2:23)   <- the STACK TRACE: who was running
     at main    (...app.mjs:7:38)      (top = where it happened,
     at <module> (...app.mjs:10:1)      below = who called it, and so on)
     at ModuleJob.run (node:internal...)  <- Node's own machinery: ignore
```

> **Analogy:** A stack trace is a trail of breadcrumbs. The top crumb is where you fell; each crumb below is the room you came from. The `at file:line:column` parts are map coordinates.

A strategy that works every time:
1. Read the **type and message** first: what kind of problem?
2. Find the **first frame that is your code** (skip `node:internal` and `node_modules`). Open that file at that line.
3. Ask: which value on that line could be wrong? The message often names it (`undefined`).
4. If the value is bad because of an argument, walk **down** the stack to the caller.

{{exercise:s01-debugging-basics-stack}}

{{check:s01-debugging-basics-quiz:q1}}

## Concept 2: the common error categories

| Type | Meaning | Typical cause | Example message |
|---|---|---|---|
| `SyntaxError` | the code is malformed, found **before** anything runs | missing bracket, stray `;`, invalid JSON | `Unexpected token ';'` |
| `ReferenceError` | a name does not exist | typo, missing import, wrong scope | `nmae is not defined` |
| `TypeError` | the value cannot do that | property of `undefined`/`null`, calling a non-function, changing a `const`, missing `await` | `Cannot read properties of undefined (reading 'x')`, `x is not a function`, `Assignment to constant variable.` |
| `RangeError` | a number outside its allowed range | negative array length, infinite recursion (`Maximum call stack size exceeded`) | `Invalid array length` |
| `Error` with a code | a system problem | `ENOENT` (no such file), `EACCES` (permission), `ECONNREFUSED` (nobody listening), `ERR_MODULE_NOT_FOUND` (bad import path) | `ENOENT: no such file or directory, open 'a.json'` |
| `AssertionError` | a test check failed | expectation not met | `Expected values to be strictly equal` |

> **Common mistake:** Reading only the last line of the output. The message may be 10 lines above. Scroll to the **first** error: later ones are often consequences.

Try the next three missions on your own. Each is a real beginner scenario.

**Mission 1: follow the trace.** A loop runs one step too far.

{{exercise:s01-debugging-basics-trace-debug}}

Next comes a bug with no crash at all. Wrong answers have no stack trace, so you must create the evidence yourself.

## Concept 3: debugging by printing, and the debugger

**Console debugging** is the simplest tool: print values where you are unsure.

```js
for (const n of numbers) {
  console.log('n is', typeof n, JSON.stringify(n), 'sum so far', sum);
  sum += n;
}
```

Run, read what really happens, fix, **delete the logs**. Print *types* as well as values: `"10"` and `10` look alike on screen. `console.table(array)` prints objects as a table, `console.error` writes to stderr, `JSON.stringify(x)` shows nested objects fully.

The professional step up is the **inspector** (debugger). `node --inspect-brk script.js` starts your script paused and waits for a debugging client (Chrome DevTools, or VS Code's *Run and Debug* panel, which can do it with one click). You then **set a breakpoint** (click left of a line number), **step** line by line, and **watch** variable values live. Printing is quicker for small problems, the debugger wins when you do not know where to look. (Playwright later adds its own tools on top, such as the trace viewer and UI mode.)

**Mission 2: print your way to the truth.**

{{exercise:s01-debugging-basics-log-debug}}

{{check:s01-debugging-basics-quiz:q3}}

{{check:s01-debugging-basics-quiz:q4}}

## Concept 4: errors hide behind errors

When you fix one error, the program runs further and may hit the next. That is progress, not failure. Keep the loop: **read, hypothesise, change one thing, run**.

**Mission 3: two errors in a row.**

{{exercise:s01-debugging-basics-error-debug}}

> **Common mistake:** "Fixing" by wrapping code in `try/catch` and ignoring the error. That hides the clue. Catch errors only when you know what to do about them.

{{check:s01-debugging-basics-quiz:q6}}

## Boss challenge

Be the triage desk for a team: for any stack trace, name the category and point at the first line of the team's own code. Hidden checks include traces with only internal frames, library frames, async frames and Windows paths.

{{exercise:s01-debugging-basics-boss}}

## Check yourself

Quiz time: reading a trace, categories, printing, the inspector and a module error.

## Interview connection

> **Interview connection:** "A test fails in CI but passes locally. How do you debug it?" A good answer: read the error type and message and the first frame in your code; compare environments (Node version, environment variables, working directory, timing, data); reproduce with the same command and settings; add targeted logging or use a trace; change one variable at a time; confirm the fix; and add a test or guard so it cannot silently come back.

## What you just unlocked

You can read errors and traces, categorise them, find the first line of your code, debug with logs and explain the inspector. That completes the **Getting Started** section: you can use the terminal, understand the web, run Node, manage npm packages, read JSON and diagnose errors. Next up: JavaScript itself.
