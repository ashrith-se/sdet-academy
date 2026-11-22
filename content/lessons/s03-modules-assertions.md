> **Mission:** By the end you can split code into modules with imports and exports. You can explain why namespaces are old. You can replace risky `as` and `!` with checks the compiler can trust.

**Hook:** A teammate writes `const user = await res.json() as User`. The tests are green for a month. The API changes, `user.email` becomes `undefined`, and the failure shows up three files away as "Cannot read properties of undefined". The compiler was told "trust me", and it did. This lesson is about **where code lives (modules)** and **how to avoid lying to the compiler (assertions)**.

## Concept 1: modules, imports and namespaces

A **module** is a file that uses `import` or `export`. Everything in it is private unless you `export` it: that is the file's public API.

```ts
// fileutils.ts
export interface FileInfo { name: string; ext: string }   // types can be exported too
export function fileInfo(p: string): FileInfo { /* ... */ }
const secretHelper = () => 1;                            // not exported: private to the file

// other file
import { fileInfo, type FileInfo } from "./fileutils.ts";
import * as utils from "./fileutils.ts";                   // everything under one name
import { basename } from "node:path";                      // a built-in Node module
```

```diagram
   fileutils.ts                        spec file
   +--------------------+              +----------------------------+
   | export fileInfo ---+---import---> | import { fileInfo } ...    |
   | export type FileInfo --import--> | import type { FileInfo } ...|
   |  secretHelper      |  (hidden)    |                            |
   +--------------------+              +----------------------------+
```

> **Analogy:** A module is a **shop with a shop window**. Only what you put in the window (`export`) can be seen and bought; the stockroom stays private.

Details worth knowing:
- `import type { X }` imports only a type. It is erased completely, which makes your intent clear and keeps type-only imports from becoming runtime imports.
- **Named exports** (`export function f`) are usually better than `export default`: the name is the same everywhere, and autocomplete works.
- **File extensions.** Node's ESM loader needs the extension in the path, and when Node runs `.ts` files directly you write `./file.ts`. Projects compiled by `tsc` often write `./file.js` or use a bundler setting; the tsconfig lesson explains the options.
- **CommonJS vs ES modules.** Older Node code uses `require` and `module.exports` (CommonJS). New code uses `import`/`export` (ES modules). Your `package.json` `"type": "module"` selects the second.

**Namespaces** (`namespace Utils { export function ... }`) are TypeScript's *older* way to group things before ES modules existed. Today modules replace them, and `namespace` is also not erasable syntax, so Node cannot run it. If you want a named group, export an object: `export const Format = { upper, kebab }`. You will still meet namespaces in old code and in type declaration files (`declare namespace`).

{{exercise:s03-modules-assertions-modules}}

{{check:s03-modules-assertions-quiz:q2}}

## Concept 2: type assertions, their risks and safer alternatives

A **type assertion** is a promise to the compiler. You write `value as Type`, or the non-null form `value!`. The compiler treats the value as that type, even though it cannot prove it.

The assertion is **erased** when the code runs. There is no check and no conversion.

```diagram
   JSON.parse(text) as Order
        |
        +-- compiler:  "OK, it is an Order"        (you promised)
        +-- runtime :  still whatever the text said (nobody checked)
```

> **Analogy:** An assertion is **signing a form that says "I checked"** without checking. If the form is wrong, the signature is on your name, and the damage shows up later.

The risks, in order of how often they bite:
1. `x as Type` on data from outside (API, JSON, environment): it hides a wrong shape.
2. `value!` (non-null assertion): "this is not undefined, trust me". If it is, you get a crash instead of a helpful message.
3. `x as unknown as Type`: the double cast bypasses even the compiler's "these types do not overlap" safety net.

Safer alternatives:

| Instead of | Use |
|---|---|
| `data as User` | a **type guard** or validation that checks the shape (narrowing lesson) |
| `list.find(...)!` | check `=== undefined` and throw a clear Error, or an **assertion function** |
| `{...} as Config` to "check" an object literal | **`satisfies Config`** (checks shape, keeps exact types) |
| widening literals (`"GET"` becomes `string`) | **`as const`** (a special, safe assertion on your own literals) |

An **assertion function** is a check that also teaches the compiler: `function assertDefined<T>(v: T | undefined, name: string): asserts v is T`. If it returns normally, `v` is a `T` from then on. When it is not, it throws a readable error.

> **Common mistake:** adding `as` or `!` to make a red squiggle go away. Ask what the squiggle is protecting you from first: usually the answer is a real bug.

{{exercise:s03-modules-assertions-assertions}}

## Debug mission: the compiler believed every word

This file compiles perfectly, and lies in three places. Hunt the assertions and replace each with a real check.

{{exercise:s03-modules-assertions-debug}}

> **Root causes:** `as Order` did not verify anything; `!` assumed `find` would always succeed; `as unknown as number` kept the string at runtime. In each case the **type** said one thing and the **value** another.

## Boss challenge: settings from the environment, no assertions

Environment variables are always `string | undefined`: a perfect place to practise validation with an assertion function.

{{exercise:s03-modules-assertions-boss}}

## Check yourself

> **Interview connection:** "When is a type assertion acceptable?"
> A good answer:
> - Use it only when you know something the compiler cannot. For example, you just created a DOM element and you know its type.
> - Use it only on a value you control.
> - Never use it to hide an error about outside data.
> - Prefer type guards, `satisfies`, `as const` and assertion functions.
>
> "Are namespaces still used?" Rarely. Modules replaced them. You still see them in old code and in `declare namespace` in type definitions.

## What you just unlocked

Imports and exports, `import type`, the namespace question, and a toolkit that replaces risky `as` and `!`. Next: how a whole project is configured, **tsconfig and strict mode**, and how to read the compiler errors you will meet.
