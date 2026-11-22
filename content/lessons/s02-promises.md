> **Mission:** By the end you can create a promise, chain steps with `then` and `catch`, and turn a callback function into a promise.

You order a coffee and get a numbered ticket. The ticket is not the coffee, but it is a **promise** that coffee will arrive, or that the barista will tell you why it cannot. You can hand the ticket to a friend ("collect it when it is ready") while you do other things. JavaScript promises work exactly like that, and they are what fixes the callback pyramid from the last lesson.

## Concept 1: what a promise is

A **Promise** is an object representing a value that is not available yet. It is always in one of three states. It settles only once. Here are the states:

```diagram
                 +--> fulfilled (resolved) : has a VALUE
   pending ------+
 (waiting...)    +--> rejected             : has an ERROR (reason)

 settled = fulfilled or rejected. Once settled it never changes.
```

You create one with `new Promise`. You give it a function with two buttons. `resolve(value)` means success. `reject(error)` means failure.

```js
const delay = (ms, value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

delay(100, "ready");   // a Promise that is pending now, fulfilled with "ready" in 100 ms
```

> **Analogy:** The numbered coffee ticket. Pending: the barista is working. Fulfilled: your coffee is ready. Rejected: "sorry, we ran out of oat milk". The ticket itself is a real object you can pass around right away.

Remember: a promise is **not** its value. `delay(100, "ready")` is a ticket, not the string `"ready"`. Mixing those up is the number one async bug, and a whole lesson of this course covers it.

Playwright is full of promises: `page.goto(...)`, `locator.click()` and `expect(...)` all return promises. A tiny `delay` helper like this is also the best way to write deterministic async practice, as in these exercises.

{{exercise:s02-promises-delay}}

{{check:s02-promises-quiz:q1}}

## Concept 2: consuming promises with then, catch and finally

You attach follow-up work to the ticket:

```js
delay(100, 5)
  .then((n) => n * 2)          // runs when fulfilled; gets 5; returns 10
  .then((n) => n + 1)          // gets 10; returns 11
  .catch((err) => -1)          // runs if ANY step above rejected
  .finally(() => console.log("done")); // always runs, gets no value
```

Each `.then(...)` returns a **new promise**. Whatever your callback returns becomes the next value; if it returns *another promise*, the chain waits for it. That is what flattens the pyramid:

```diagram
 getUser(1) --then--> getOrders(user.id) --then--> orders.length
              ^ return the promise!           ^ gets the orders array
```

> **Analogy:** A relay race. Each runner (`then`) takes the baton (the value), does their leg, and passes a baton on. If a runner drops the baton (throws or the promise rejects), every later `then` is skipped until someone with a `catch` picks it up.

**Error propagation:** a rejection (or a `throw` inside a `then`) skips the remaining `then`s and lands in the nearest `.catch`. After a `catch` that returns a value, the chain is healthy again.

```diagram
 p.then(A).then(B).catch(C).then(D)
   A fails -> B skipped -> C runs -> D runs with C's return value
```

> **Common mistake:** Forgetting to `return` inside a `then` callback. Without `return`, the next step receives `undefined` and does not wait for your inner promise.

{{exercise:s02-promises-chain}}

A mystery next: a chain whose next step gets `undefined`.

{{exercise:s02-promises-lost-return}}

## Concept 3: from callbacks to promises

Old-style APIs take error-first callbacks. You can wrap one so that it returns a promise instead (**promisify**):

```js
function readLater(id, callback) { /* callback(err, data) */ }

const readLaterPromise = (id) =>
  new Promise((resolve, reject) => {
    readLater(id, (err, data) => (err ? reject(err) : resolve(data)));
  });
```

```diagram
 callback style:   fn(arg, (err, data) => ...)
 promise style:    fn(arg).then(data => ...).catch(err => ...)
 the bridge:       reject(err) if err, otherwise resolve(data)
```

Node ships this ready-made as `util.promisify`, but writing it once yourself shows what it does.

{{exercise:s02-promises-promisify}}

## Boss challenge: timeouts and sequences

Build two tools that every test framework needs. The first is a promise that gives up after a time limit. The second runs async tasks strictly one after another. The hidden tests include rejections, empty lists and a task that must never start after a failure.

{{exercise:s02-promises-boss}}

## Check yourself

> **Interview connection:** "What are the states of a promise?"

- Answer: Pending, fulfilled and rejected. A promise settles only once.

"What does `.then` return?"

- Answer: A new promise. That is why chaining works.

"How does error handling work in a chain?"

- Answer: A rejection skips every `then` until the next `catch`.

## What you just unlocked

Promises, chains and error propagation. Next: `async/await`, which makes promise code read like plain top-to-bottom code, plus running work in parallel with `Promise.all`.
