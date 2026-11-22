> **Mission:** By the end you can split code into files with `export` and `import`, name the two module types, and turn data into text and back with JSON.

Your test file is 900 lines long and three people edit it. A login helper is copy-pasted into five files. The fix is **modules**: one file per idea, each sharing only what it chooses to. And when tests read fixtures or API responses from disk or network, the data arrives as text called **JSON**. Both are daily tools for an SDET.

## Concept 1: import and export

A **module** is just a JavaScript file that shares some of its contents. Everything in it is private unless you `export` it. Another file brings it in with `import`.

```js
// math.js
export const TAX = 0.2;                 // named export
export function add(a, b) { return a + b; }
export default function format(n) { return n.toFixed(2); } // one default per file
const secret = 42;                      // not exported: private to this file
```

```js
// app.js
import format, { add, TAX } from "./math.js";   // default without braces, named with braces
import { add as plus } from "./math.js";        // rename on import
import * as math from "./math.js";              // everything, as an object
```

> **Analogy:** A module is a shop with a front counter. Only goods placed on the counter (`export`) can be taken by customers (`import`). The stockroom (everything else) stays private.

```diagram
  math.js                         app.js
 +----------------+  export    +-----------------------+
 | add     [pub]  | ---------> | import { add } ...    |
 | TAX     [pub]  |            +-----------------------+
 | secret  [priv] |  (stays inside)
 +----------------+
```

Rules to remember:

- A relative path starts with `./` or `../`.
- In Node you write the file extension, such as `./math.js`.
- Import a named export with the *same name*, or rename it with `as`. Playwright test files are modules too: `import { test, expect } from "@playwright/test"` is a named import of a package.

{{exercise:s02-modules-json-exports}}

> **Common mistake:** `import add from "./math.js"` (no braces) asks for the *default* export. If `add` is a named export you get "does not provide an export named 'default'". Match braces to the kind of export.

## Concept 2: CommonJS versus ES modules (awareness)

JavaScript had no modules for 20 years, so Node invented its own: **CommonJS** (CJS). Modern JavaScript added official **ES modules** (ESM). You will meet both.

```diagram
              CommonJS (old)               ES modules (modern)
 share:   module.exports = { add }      export function add() {}
 use:     const { add } = require("./m")  import { add } from "./m.js"
 loaded:  synchronously                  statically analysed, can be async
 file:    .cjs, or .js by default        .mjs, or .js with "type": "module"
 globals: __dirname, __filename          import.meta.url instead
```

Which one a `.js` file is depends on the nearest `package.json`: `"type": "module"` makes `.js` files ESM, otherwise they are CommonJS. This academy and new Playwright projects use ES modules. You cannot use `require` inside an ES module. An `import` statement in a CommonJS file is a syntax error ("Cannot use import statement outside a module"). When you see that error, check `"type"` and the file extension. There is also dynamic import for loading on demand: `const mod = await import("./math.js")`.

{{check:s02-modules-json-quiz:q2}}

## Concept 3: JSON, data as text

**JSON** (JavaScript Object Notation) is a text format for data. It looks like a JavaScript object but is stricter: keys and strings need double quotes, no comments, no trailing commas, no functions, no `undefined`.

```js
const text = JSON.stringify({ name: "Ada", tags: ["qa"] });
// '{"name":"Ada","tags":["qa"]}'   <- a STRING
const data = JSON.parse(text);
// { name: "Ada", tags: ["qa"] }    <- a real object again
JSON.stringify(data, null, 2)        // pretty print with 2-space indent
```

> **Analogy:** `stringify` packs a model into a flat-pack box (text you can ship or save). `parse` unpacks the box back into the model. Some parts do not survive the trip.

What does NOT survive the round trip:

```diagram
 original value             after stringify + parse
 undefined / function    -> dropped (or null inside arrays)
 Date                    -> ISO string "2024-05-17T00:00:00.000Z"
 NaN, Infinity           -> null
 {a: undefined}          -> {}
```

`JSON.parse` throws a `SyntaxError` when the text is not valid JSON (single quotes, a trailing comma, empty text). To survive bad input you wrap it in `try { ... } catch { ... }`, a safety net explained fully in the errors lesson. For now, the skeleton is given to you.

A tiny trick: `JSON.parse(JSON.stringify(x))` makes a **deep copy** of plain data. You can also pass a *replacer* to `stringify` to drop fields (a function `(key, value) => ...` returning `undefined` removes a key) and a *reviver* to `parse` to rebuild values such as dates.

{{exercise:s02-modules-json-json-basics}}

A mystery: a date comes back from JSON and the code calls a Date method on it.

{{exercise:s02-modules-json-date-trap}}

## Boss challenge: save and load test results

Write an export/import pair for a results file. It must hide secrets, survive broken files, and bring dates back as real `Date` objects. The hidden tests are picky.

{{exercise:s02-modules-json-boss}}

## Check yourself

> **Interview connection:** "What is the difference between `require` and `import`?"

- Answer: `require` belongs to CommonJS. It is a function that runs one step at a time, and it pairs with `module.exports`. `import` belongs to ES modules and is fixed syntax. The `"type"` in `package.json`, or the file extension, chooses which one a file uses.

"How do you deep-copy a plain object?"

- Answer: Use `structuredClone(x)`. A JSON round trip also works, but it has limits.

## What you just unlocked

Splitting code into modules, reading module errors, and safely converting data to and from JSON. Next: what to do when things go wrong, with exceptions and stack traces.
