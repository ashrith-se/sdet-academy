> **Mission:** By the end you can spot a missing `await` in seconds, never confuse a Promise with the value inside it, avoid the `async` callback traps in `forEach`/`filter`, and make sure no rejection is left unhandled.

Here is the plot of a thousand flaky test suites. A test clicks a button and checks the result; it passes on the developer's fast laptop and fails on the CI server. The cause is rarely "the app is slow". It is usually *a promise nobody waited for*. This lesson is your field guide. Each pitfall comes with its symptom, so you can recognise it from the failure message alone.

## Concept 1: the missing await

Forget `await`, and the code does not stop. It **starts** the work and races ahead with a Promise in its hand.

```js
async function checkTotal() {
  const total = getTotal();          // forgot await: total is a PROMISE
  console.log(total);                // Promise { <pending> }
  console.log(total + 1);            // "[object Promise]1"
  console.log(total > 10);           // false (a promise is not a number)
  if (total) { /* ALWAYS runs: a Promise is truthy */ }
}
```

> **Analogy:** You order a pizza, then immediately open the box on the counter. You are holding the *receipt*, not the pizza. The receipt is "truthy" (it exists!) but not edible.

Symptoms that scream "missing await":

```diagram
 symptom                                   what happened
 ----------------------------------------  -----------------------------------
 prints Promise { <pending> }              you logged the ticket, not the value
 "[object Promise]" inside text            promise converted to string
 NaN from arithmetic                       promise used as a number
 an `if` is always true                    promise objects are truthy
 test passes, but the thing never happened the test finished before the work did
 "Cannot read properties of undefined"     you read .name of a promise (it has no .name)
 works on fast machines, fails on slow     lucky timing hid the missing await
```

The cure is mechanical: if a function returns a promise (it is `async`, or its docs say so), put `await` in front of it. Linters can enforce this: the ESLint rule `@typescript-eslint/no-floating-promises` flags promises that are neither awaited nor handled. You will see it in the Playwright stage.

Practice the rule on a function whose only job is to filter by an async question:

{{exercise:s02-async-pitfalls-await-filter-async}}

{{check:s02-async-pitfalls-await-quiz:q1}}

## Concept 2: a Promise is not its value (and async callbacks do not wait)

Array methods like `forEach`, `map` and `filter` know nothing about promises. When you hand them an `async` callback, they call it, receive a promise, and **move on without waiting**:

```js
let total = 0;
prices.forEach(async (p) => { total += await fetchPrice(p); });
console.log(total);  // 0 ! forEach did not wait for any of the callbacks

const checks = ids.map(async (id) => isOk(id));  // an array of PROMISES, not booleans
const good = ids.filter(async (id) => isOk(id)); // keeps EVERYTHING: promises are truthy!
```

```diagram
 forEach(async cb):   cb(1) starts --+
                      cb(2) starts --+--> forEach returns immediately
                      cb(3) starts --+    (nobody awaits the three promises)

 fixes:
  sequential, in order : for (const x of xs) { await work(x); }
  parallel, all results: const rs = await Promise.all(xs.map(work));
```

> **Analogy:** `forEach` is a manager who hands out three tasks and walks out of the door without waiting for anybody to report back. `Promise.all(xs.map(...))` is the manager who stays until all three have reported.

Rule: **in a loop that must wait, use `for...of` with `await`; to run in parallel use `Promise.all` over `map`. Never `forEach(async ...)`.**

> **Common mistake:** Also remember `return` and `await` inside a `.then`: a callback that starts a promise but does not return it is a "floating" promise too (the chain does not wait for it).

Time for the first mystery pack: five tiny broken functions, each with a different async bug. Read the symptom list, find the culprit, fix them all.

{{exercise:s02-async-pitfalls-await-five-bugs}}

## Concept 3: unhandled rejections

If a promise rejects and nobody attached a `catch` (or awaited it inside a `try`), the rejection is **unhandled**. Modern Node treats it as a serious problem: by default the process **crashes** with the error, and a test runner reports a failing run, often far from the test that caused it, because the rejection surfaces later.

```js
async function save() { throw new Error("disk full"); }

save();                       // floating: unhandled rejection later!
await save();                 // handled by the caller (try/catch above)
save().catch(logError);       // handled here: "fire and forget" but safe
```

```diagram
 save() rejects ---> anybody listening?
                       yes: await in try / .catch / .then(_, onError)  -> handled
                       no : "unhandledRejection" event -> Node prints the error
                            and exits with a failure (default since Node 15)
```

> **Analogy:** A smoke alarm in an empty house. It goes off at 3 a.m., long after you left the room that caused it, and nobody can tell which candle started it.

There is a global safety net (`process.on("unhandledRejection", handler)`) and you will see it used to *log* problems, but it is a last-resort alarm, not a fix. The fix is always to handle the failure where it happens: await it, or attach `.catch`.

{{exercise:s02-async-pitfalls-await-fire-and-forget}}

Note: the academy's test runner itself counts a stray rejection as a failure, so a floating promise in your solution fails the run, just like on a CI server.

## Boss challenge: waitFor

Test frameworks poll: "keep checking until the condition is true or time runs out." Your condition may be sync or async. A missing `await` here makes the condition always truthy (a promise), which is the nastiest kind of flaky test: it never waits. Build it properly.

{{exercise:s02-async-pitfalls-await-boss}}

## Check yourself

> **Interview connection:** "What happens if you forget `await` on an async call in a test?" (The test continues before the action finishes, so assertions run too early and results become timing-dependent; plus an unhandled rejection if it fails.) "Why does `array.forEach(async ...)` not wait?" (`forEach` ignores returned promises; use `for...of` with await, or `Promise.all(map(...))`.)

## What you just unlocked

You can diagnose the number-one async bugs from their symptoms, which earns evidence for `flaky-diagnosis`. Next: race conditions, where two async operations compete.
