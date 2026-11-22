> **Mission:** By the end you can predict the order in which normal code, timers and promise callbacks run, and explain it with three queues.

A test clicks "Save", then immediately checks the result, and fails. Run it again: it passes. Nothing changed except timing. Almost every flaky test traces back to one question: **what runs now, and what runs later?** The answer is the event loop, and once you can see it, a whole family of mysteries stops being mysterious.

## Concept 1: callbacks, code to run later

You met callbacks as functions passed to `map`. Those run immediately. An **asynchronous callback** runs *later*, when something finishes: a timer fires, a file is read, a server answers.

```js
console.log("A");
setTimeout(() => console.log("B"), 1000);   // "call me back in 1 second"
console.log("C");
// prints: A, C, B   (B comes last even though it is in the middle)
```

JavaScript does not wait at `setTimeout`. It registers the callback and moves on. Node's own APIs follow the **error-first** convention: the callback receives `(error, result)`, and you check `error` first:

```js
getUser(1, (error, user) => {
  if (error) { console.log("failed:", error.message); return; }
  console.log(user.name);
});
```

> **Analogy:** A restaurant. You order (start the work) and the waiter gives you a buzzer (the callback). You do not stand at the kitchen door; you sit down, and when the buzzer rings you collect your food.

The weakness: when step 2 depends on step 1, and step 3 on step 2, callbacks nest deeper and deeper (the "callback pyramid" or "callback hell"). Promises, next lesson, fix that. First you need to see the machinery.

{{exercise:s02-event-loop-callbacks}}

## Concept 2: the event loop

JavaScript runs your code on **one thread** (one worker doing one thing at a time). So how can it wait for a timer *and* keep running? The runtime has helpers: timers and network are handled outside your code, and when they finish they drop a callback into a **queue**. The **event loop** is the little supervisor that moves the next waiting callback onto the stack, but only when the stack is empty.

```diagram
   CALL STACK              MICROTASK QUEUE          TASK QUEUE (timers, I/O)
  (running now)          (promise .then, await,    (setTimeout, setInterval,
 +-------------+          queueMicrotask)           network results)
 | your code   |         +------------------+      +--------------------+
 +-------------+  <----  | then-callback #1 |      | timer callback A   |
        ^                | then-callback #2 |      | timer callback B   |
        |                +------------------+      +--------------------+
   EVENT LOOP:  1. run everything on the stack until it is empty
                2. run ALL microtasks (until the microtask queue is empty)
                3. run ONE task from the task queue, then go to step 2
```

> **Analogy:** One chef (the stack) works through the order tickets in front of him. Between every dish, he first clears every "quick" sticky note on the side counter (microtasks), and only then takes the next ticket from the long order rail (tasks).

Two consequences:

- `setTimeout(fn, 0)` does NOT run immediately. It means "as soon as the stack is empty and the microtasks are done".
- A long piece of synchronous code **blocks** everything: no timers fire, nothing else happens, until it finishes.

## Concept 3: ordering sync, microtasks and timers

The golden order, which you can recite:

1. **Synchronous code**, top to bottom (including the *start* of async functions up to their first `await`).
2. **Microtasks**: promise `.then`/`.catch`/`.finally` callbacks, code after `await`, `queueMicrotask`.
3. **Timers/tasks**: `setTimeout`, `setInterval` (lower delay first, then the order they were registered).

```js
const log = [];
log.push("A");
setTimeout(() => log.push("B"), 0);
Promise.resolve().then(() => log.push("C"));
log.push("D");
// final log: A, D, C, B
```

```diagram
 sync:        A  D
 microtasks:        C
 timers:               B        ->  A D C B
```

Puzzles are the best practice. In each exercise the code is already written; your job is to predict the final `log` array and put it in `prediction`. A hidden test then runs the real code and compares.

{{exercise:s02-event-loop-order-basic}}

{{check:s02-event-loop-quiz:q1}}

Now a harder one with nested microtasks, an async function and several timers. Take it slowly, step by step. First write the synchronous lines. Then write the microtask queue in order. New microtasks join the END of the queue. Last, run each timer, and empty the microtasks after each one.

{{exercise:s02-event-loop-order-hard}}

> **Common mistake:** Believing `await` pauses the whole program. It pauses only the async function it is in: everything after the `await` becomes a microtask, and the caller carries on immediately.

A mystery now: the function returns before its callbacks finished.

{{exercise:s02-event-loop-early-return}}

## Boss challenge: your own event emitter

Browsers and Playwright are full of events: `page.on("response", cb)`. Build the mechanism yourself, with callbacks and a dash of microtask ordering. The hidden tests probe removal during emit, once-only listeners and ordering.

{{exercise:s02-event-loop-boss}}

## Check yourself

> **Interview connection:** "What is the output of this snippet with `setTimeout` 0 and a resolved promise?"

- Answer: Normal code first. Then the promise microtask. Then the timer. Explain it with the three queues.

"Is JavaScript single-threaded? How does it handle async work?"

- Answer: Yes, one thread runs your code. The runtime handles timers and input and output on its own. The event loop sends each callback back when the call stack is empty.

## What you just unlocked

You can predict execution order, which is the foundation for promises, `async/await` and diagnosing flaky timing. Next: promises, the order ticket for work that will finish later.
