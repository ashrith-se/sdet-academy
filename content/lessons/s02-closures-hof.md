> **Mission:** By the end you can write a function that remembers a value (a closure), pass a function into another function, and replace a loop with `map`.

Imagine a helper that hands out unique ids for test users: `user-1`, `user-2`, `user-3`. Where does it keep the count? Not in a global that any test can break, but inside the function itself, like a backpack the function carries around. That backpack is a **closure**, one of the most useful (and most asked about) ideas in JavaScript.

## Concept 1: closures, the function's backpack

A function can read variables from the scope where it was *written*, even after that outer scope has finished running. The function carries those variables with it.

```js
function makeCounter() {
  let count = 0;            // lives in makeCounter's scope
  return () => {            // this inner function remembers `count`
    count = count + 1;
    return count;
  };
}
const next = makeCounter();
next();  // 1
next();  // 2   (count survived between calls)
const other = makeCounter(); // a brand-new backpack
other(); // 1
```

> **Analogy:** `makeCounter()` packs a backpack containing `count`, then hands you a function wearing it. Every call to `makeCounter()` packs a fresh backpack, so two counters never interfere. Nobody else can reach inside: `count` is private.

```diagram
 makeCounter() runs, returns the inner function
        |
        v
   next --> [ function ] + backpack { count: 0 }
   other -> [ function ] + backpack { count: 0 }  (separate!)

 next()  -> backpack.count becomes 1
 next()  -> backpack.count becomes 2
```

In test code you use this for id generators, "only run once" guards, and call counters. Build the classic one yourself.

{{exercise:s02-closures-hof-counter}}

> **Common mistake:** Putting `let count = 0` *inside* the returned function resets it on every call. The variable must live in the outer function.

{{check:s02-closures-hof-quiz:q1}}

## Concept 2: higher-order functions

Functions are values, like numbers. So a function can be given to another function, or returned from one. A function that does either is called a **higher-order function** (HOF).

```js
const makeMultiplier = (factor) => (n) => n * factor; // returns a function
const triple = makeMultiplier(3);
triple(5); // 15

const applyTwice = (fn, x) => fn(fn(x)); // takes a function
applyTwice(triple, 2); // 18
```

> **Analogy:** A factory that builds machines. `makeMultiplier(3)` does not give you a number; it gives you a ready-made tripling machine.

```diagram
 makeMultiplier(3) --> returns --> (n) => n * 3   <- remembers factor = 3
 applyTwice(triple, 2):  2 --triple--> 6 --triple--> 18
```

{{exercise:s02-closures-hof-multiplier}}

## Concept 3: callbacks and replacing loops

A **callback** is a function you hand to another function so it can "call you back" later or for each item. Arrays have built-in HOFs that take callbacks:

```js
const results = [{ name: "login", status: "pass" }, { name: "cart", status: "fail" }];
results.filter((r) => r.status === "pass");  // keep matching items
results.map((r) => r.name);                  // transform every item
// ["login", "cart"]
```

`map` returns a new array with each item transformed; `filter` returns a new array with only items for which the callback returned truthy. Compare the same job written as a loop and as a call:

```diagram
 loop:                              higher-order:
 const names = [];                  const names = results
 for (const r of results) {           .filter(r => r.status === "pass")
   if (r.status === "pass")           .map(r => r.name);
     names.push(r.name);
 }
```

Later lessons use callbacks for timers and for waiting on the network, where the callback runs *later*. Here they run immediately for each item.

{{exercise:s02-closures-hof-callbacks}}

Now the famous closure puzzle. A helper should return one getter per name; every getter returns `undefined`. Why?

{{exercise:s02-closures-hof-loop-closure}}

> **Common mistake:** `var` in a loop shares ONE variable across all rounds, so every closure sees the final value. `let` creates a fresh variable per round, which is what you almost always want.

## Boss challenge: guard and logger

Two utilities that real test suites contain: a `once` wrapper and a step logger whose internals cannot be tampered with. The hidden tests try to break them.

{{exercise:s02-closures-hof-boss}}

## Check yourself

> **Interview connection:** "What is a closure? Give a practical use."

- Answer: A function plus the variables from the place where it was written. Use it for private state, for functions that build other functions, and for callbacks that remember a value.

"Why do all callbacks print the same number in a `var` loop?"

- Answer: They share one variable for the whole function. Using `let` gives each loop turn its own variable and fixes it.

## What you just unlocked

Closures, functions that build functions, and the callback pattern. These are the foundations for events, timers and promises coming up. Next: arrays in depth.
