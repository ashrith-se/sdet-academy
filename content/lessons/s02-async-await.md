> **Mission:** By the end you can write `async` functions with `await`, decide when work should run one-after-another or all-at-once, use `Promise.all`, `allSettled`, `race` and `any`, and handle errors with ordinary `try/catch`.

Every Playwright test you will ever write is an `async` function full of `await`. Learn the rules now, in plain JavaScript where nothing else can confuse you, and the browser world will feel familiar.

## Concept 1: async functions and await

```js
async function userSummary(id) {
  const user = await getUser(id);          // wait for the ticket, get the value
  const orders = await getOrders(user.id);
  return `${user.name} has ${orders.length} orders`;
}
userSummary(1).then(console.log);           // an async function RETURNS A PROMISE
```

Two rules cover almost everything:

1. An `async` function **always returns a promise**. Whatever you `return` becomes the fulfilled value; whatever you `throw` becomes the rejection.
2. `await somePromise` **pauses this function** until the promise settles, then gives you the plain value (or throws the rejection). `await` only works inside `async` functions (and at the top level of ES modules).

> **Analogy:** `await` is "hold my place in the queue": you step out of the line, the world keeps moving (other code runs), and when your ticket number is called you resume exactly where you stopped.

```diagram
 async function f() {            f() called:
   log("A");                       prints A            (sync part)
   const v = await getValue();     f PAUSES here, returns a promise to caller
   log("B");                     caller continues with its own code ...
 }                               later the promise settles: f resumes, prints B
```

Errors work with plain `try/catch`, the same as synchronous code:

```js
try {
  const user = await getUser(99);
} catch (error) {
  console.log("lookup failed:", error.message);
}
```

Everything you wrote with `.then` chains can be flattened this way. Practice by converting:

{{exercise:s02-async-await-convert}}

{{check:s02-async-await-quiz:q1}}

## Concept 2: sequential versus parallel

Awaiting things one after another runs them **sequentially**: the second starts only after the first finishes. If they do not depend on each other that wastes time.

```js
// sequential: 3 x 100 ms = 300 ms
const a = await loadPrice(1);
const b = await loadPrice(2);
const c = await loadPrice(3);

// parallel: start them all, then wait for all = about 100 ms
const [a, b, c] = await Promise.all([loadPrice(1), loadPrice(2), loadPrice(3)]);
```

```diagram
 sequential:  |--1--|--2--|--3--|            total = 1 + 2 + 3
 parallel:    |--1--|
              |--2--|                       total = the slowest one
              |--3--|
```

> **Analogy:** Boiling three pots of pasta. Sequential: boil one pot, finish, then start the next. Parallel: put all three pots on the stove at once and wait for the last one.

`Promise.all(array)` takes an array of promises and returns ONE promise for an array of results, in the same order as the input. If **any** input rejects, `Promise.all` rejects immediately with that error ("fail fast").

The family of **combinators**:

```diagram
 Promise.all(ps)         all fulfil -> array of values; first rejection -> rejects
 Promise.allSettled(ps)  never rejects; array of {status, value | reason}
 Promise.race(ps)        settles like the FIRST one to settle (win or lose)
 Promise.any(ps)         first FULFILMENT wins; rejects only if ALL reject
```

Choose by the question: "I need everything" (`all`), "I want a report of every outcome" (`allSettled`), "whichever settles first, e.g. a timeout" (`race`), "the first success, e.g. mirrors" (`any`).

> **Common mistake:** `await`ing inside a loop (`for (...) { await work(i); }`) is sequential by design. If the items are independent, start them all first (`items.map(work)`) and `await Promise.all(...)`. But when order or rate matters, sequential is the right choice.

In the next exercise a provided fake `getPrice` records `start`/`end` events, so the test can *see* whether your code ran in parallel, without relying on slow clocks.

{{exercise:s02-async-await-parallel}}

{{exercise:s02-async-await-combinators}}

## Concept 3: error propagation in async code

A rejected promise that you `await` becomes a thrown exception at that line. If nobody catches it, the async function's own promise rejects, and the error keeps travelling to whoever awaits *that*. This is **error propagation**: the same fire-alarm idea as before, now across async boundaries.

```diagram
 main() --await--> loadPage() --await--> getUser()  rejects!
   catch here  <------ travels up, each async function rejects in turn
```

A subtle point: `try/catch` only catches rejections you **await inside the try**:

```js
async function bad()  { try { return failingCall(); }       catch { return "fallback"; } }
// the promise is returned, not awaited: the catch never sees the rejection!
async function good() { try { return await failingCall(); } catch { return "fallback"; } }
```

> **Analogy:** The safety net must be under the tightrope walker *while he walks*. `return failingCall()` hands the walker to someone else before the net can catch him.

{{exercise:s02-async-await-lost-catch}}

## Boss challenge: the resilient dashboard

A dashboard needs data from several independent sources. One broken source must not blank the whole page, and the sources must load in parallel. Hidden tests include sources that throw synchronously, reject, and an empty set.

{{exercise:s02-async-await-boss}}

## Check yourself

> **Interview connection:** "What does an `async` function return?" (Always a promise.) "How do you run several independent async calls at once?" (Start them all, then `await Promise.all`.) "Difference between `Promise.all` and `Promise.allSettled`?" (`all` rejects on the first failure; `allSettled` always waits and reports every outcome.)

## What you just unlocked

You can write, combine and protect async code. Next: the classic ways it goes wrong (missing `await`, promises mistaken for values, races, unhandled rejections), with a toolkit to spot them.
