> **Mission:** By the end you can model things with objects, copy and unpack data with spread and destructuring, and read nested data safely.

An API answers with a user: sometimes it has an address, sometimes `address` is missing, sometimes the whole user is `null`. A careless line like `user.address.city` blows up with a red TypeError at 2 a.m. In this lesson you learn the modern syntax that makes such code short and crash-proof.

## Concept 1: objects

An **object** groups related values under names (**properties**). Where an array is a numbered row, an object is a labelled drawer cabinet.

```js
const user = { name: "Ada", role: "admin", tags: ["qa", "api"] };
user.name            // "Ada"          (dot access)
user["role"]         // "admin"        (bracket access, key can be a variable)
user.active = true;  // add or update a property
delete user.role;    // remove one
"name" in user       // true
Object.keys(user)    // ["name", "tags", "active"]
Object.values(user)  // ["Ada", ["qa","api"], true]
Object.entries(user) // [["name","Ada"], ...]  (pairs, great with map)
```

> **Analogy:** An object is a contact card: labelled fields instead of numbered slots. You ask for a field by its label.

```diagram
 user --> +----------------------+
          | name : "Ada"         |
          | tags : [ "qa","api" ]|   dot:      user.name
          | active: true         |   brackets: user["name"]
          +----------------------+
```

Objects are shared, not copied (remember the Google Doc analogy), and `const` only locks the label, so you can still change properties.

Turn an object into text with `Object.entries`: each entry is a `[key, value]` pair.

{{exercise:s02-objects-modern-query}}

## Concept 2: destructuring, spread and rest

**Destructuring** unpacks values from an object or array into variables in one line. Here is an example.

```js
const { name, role = "guest" } = user;       // name = "Ada", role default
const [first, second] = ["a", "b", "c"];     // first = "a", second = "b"
function show({ name, status = "pending" }) {} // unpack parameters
```

**Spread** (`...`) copies items out of an array or object into a new one. Here is an example.

```js
const base = { retries: 0, timeout: 5000 };
const config = { ...base, timeout: 1000 };  // { retries: 0, timeout: 1000 }
const all = [...listA, ...listB, "extra"];
```

Later properties win, so put the overrides last. **Rest** (`...` in a parameter or destructuring list) *gathers* the leftovers. Here is an example.

```js
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);  // sum(1,2,3)
const [head, ...tail] = [1, 2, 3];   // head = 1, tail = [2, 3]
```

> **Analogy:** Spread is emptying a box onto the table. Rest is sweeping the leftovers into a new box.

> **Common mistake:** Spread is a **shallow** copy: nested objects and arrays are still shared. `{ ...test }` gives a new outer object, but `copy.tags` is still the SAME array as `test.tags`. Copy nested parts too: `{ ...test, tags: [...test.tags] }`.

{{exercise:s02-objects-modern-config}}

{{check:s02-objects-modern-quiz:q2}}

## Concept 3: optional chaining and nullish coalescing

Reading a property of `undefined` or `null` throws a TypeError. **Optional chaining** `?.` stops and gives `undefined` instead. Here is an example.

```js
user.address.city          // TypeError if address is missing
user?.address?.city        // undefined if user or address is missing
user.getName?.()           // call only if the method exists
list?.[0]                  // safe index access
```

**Nullish coalescing** `??` supplies a fallback ONLY for `null` or `undefined`. Here is an example.

```js
const city = user?.address?.city ?? "unknown";
const retries = config.retries ?? 3;
```

The older `||` replaces ANY falsy value, which breaks real values such as `0`, `""` and `false`. Here is an example.

```diagram
 config.retries = 0
   config.retries || 3   ->  3   WRONG (0 is falsy, replaced!)
   config.retries ?? 3   ->  0   right (0 is a real value)
```

> **Analogy:** `?.` is checking each door is real before walking through it, instead of walking into a wall. `??` is "if the answer is genuinely missing, use the spare".

{{exercise:s02-objects-modern-safe}}

A debugging case with the two classic traps from this lesson:

{{exercise:s02-objects-modern-traps}}

## Boss challenge: clean up messy API data

Real responses are untidy. Normalise a messy user record into a predictable shape. The hidden tests throw `null`, missing sections and empty names at it.

{{exercise:s02-objects-modern-boss}}

## Check yourself

> **Interview connection:** "What does the spread operator do, and is it a deep copy?"

- Answer: It copies the properties or items into a new object or array. It is a shallow copy, so nested objects stay shared.

"What is the difference between `||` and `??`?"

- Answer: `||` uses the fallback for any falsy value. `??` uses it only for `null` and `undefined`.

## What you just unlocked

Objects, destructuring, spread/rest and crash-proof access: the everyday toolkit for test data and API responses. Next: splitting code across files with modules, and converting data to JSON.
