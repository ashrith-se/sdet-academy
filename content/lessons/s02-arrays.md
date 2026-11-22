> **Mission:** By the end you can store a list of test data in an array, change it with `map` and `filter`, and add it up with `reduce`.

Your suite produced 500 test results, each with a name, a status and a duration. Your manager asks: "How many failed? Which was slowest? Did everything in the smoke group pass?" You answer each question in one line of code. That is the power of arrays plus their built-in methods.

## Concept 1: array basics

An **array** is an ordered list. Each item has an **index** starting at 0.

```js
const browsers = ["chromium", "firefox", "webkit"];
browsers[0]            // "chromium"
browsers.length        // 3
browsers.at(-1)        // "webkit" (negative counts from the end)
browsers.push("edge")  // adds to the end, returns the new length
browsers.includes("firefox") // true
browsers.indexOf("webkit")   // 2 (-1 when missing)
browsers.slice(1, 3)   // ["firefox", "webkit"] (copy of a part)
browsers.join(", ")    // "chromium, firefox, webkit, edge"
```

> **Analogy:** An array is a row of numbered lockers, numbered from 0. `length` is how many lockers, so the last locker is `length - 1`.

```diagram
 index:     0          1         2         3
 value: "chromium" "firefox" "webkit"   "edge"
```

Some methods **mutate** (change the array itself): `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`. Others return a new array and leave the original alone: `map`, `filter`, `slice`, `concat`. Mutation causes many hard-to-find test bugs, so know which kind you are calling. If you are not sure, copy the array first: `[...list]`.

A big trap: `sort()` with no argument sorts as **text**, so numbers go wrong: `[10, 9, 1].sort()` gives `[1, 10, 9]`. Pass a comparison function: `nums.sort((a, b) => a - b)` (negative means "a first").

{{exercise:s02-arrays-sorting}}

## Concept 2: map, filter, find, some, every

Each of these takes a callback and walks the array for you. Choose by the question you are asking:

```diagram
 question                          method     returns
 --------------------------------  ---------  -------------------
 change every item?                map        new array, same length
 keep only some items?             filter     new array, shorter
 give me the first match           find       one item or undefined
 where is the first match?         findIndex  index or -1
 is there at least one match?      some       true / false
 do ALL items match?               every      true / false
```

```js
const tests = [
  { name: "login", status: "pass", ms: 120 },
  { name: "cart",  status: "fail", ms: 340 },
];
tests.map((t) => t.name);                        // ["login", "cart"]
tests.filter((t) => t.status === "fail");        // [ { cart... } ]
tests.find((t) => t.name === "cart");            // { cart... }
tests.some((t) => t.status === "fail");          // true
tests.every((t) => t.status === "pass");         // false
```

> **Analogy:** A conveyor belt of parcels. `map` repaints every parcel. `filter` pulls off the parcels that do not match. `find` grabs the first matching parcel and stops. `some` shouts "yes!" when it sees one match. `every` shouts "stop!" when it sees one parcel that does not match.

> **Common mistake:** `every` on an empty array is `true` ("nothing broke the rule") and `some` on an empty array is `false`. Also, a `map` callback with `{ }` braces needs an explicit `return`, otherwise you get an array of `undefined`.

{{exercise:s02-arrays-search}}

## Concept 3: reduce, many values into one

`reduce` walks the array while carrying an **accumulator** (a running result), and returns that final result. You provide a starting value.

```js
[120, 340, 90].reduce((sum, ms) => sum + ms, 0); // 550
```

```diagram
 start 0
   + 120 -> 120
   + 340 -> 460
   +  90 -> 550   <- result
 reduce((acc, item) => newAcc, startValue)
```

> **Analogy:** A snowball rolling down a hill. It starts as `startValue` and grows with each item it meets.

The accumulator does not have to be a number. Count how many of each status appear by building an object:

```js
results.reduce((counts, r) => {
  counts[r.status] = (counts[r.status] ?? 0) + 1;
  return counts;
}, {});
// { pass: 2, fail: 1 }
```

Always supply the starting value: without it, an empty array makes `reduce` throw a TypeError.

{{exercise:s02-arrays-reduce}}

Now a mystery: two helpers that look right but return junk.

{{exercise:s02-arrays-wrong-method}}

## Boss challenge: the run summary

Combine everything: one function that summarises a whole test run. The hidden tests include empty runs, ties for slowest, and check that you did not change the input.

{{exercise:s02-arrays-boss}}

## Check yourself

> **Interview connection:** "What is the difference between `map` and `forEach`?"

- Answer: `map` returns a new array of results. `forEach` returns nothing. Use it to do an action for each item.

"When would you use `reduce`?"

- Answer: To turn a list into one value, such as a sum or a count per status. A `filter` and `map` chain is often easier to read.

## What you just unlocked

You can now work with any list of test data. Next: objects, destructuring, spread and safe access to nested data.
