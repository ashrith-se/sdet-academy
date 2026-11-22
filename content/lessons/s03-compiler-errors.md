> **Mission:** By the end you can read a common TypeScript error and say what it means. You can choose the right fix. You can clear a whole failing file.

**Hook:** You open a file and see twelve red squiggles. Beginners see twelve problems. Experienced engineers see **three causes** and a bunch of echoes. This lesson is your clinic: the errors you will meet every week, what they mean, and the fix that is *right* rather than merely *quiet*.

## Concept 1: the top errors, in plain words

Every message has a code (`TS2322`). The text is the part to read; the code is for searching. Here is your pocket guide, with real messages from `tsc` 5.9:

| Code | Real message (shortened) | Plain meaning | Usual fix |
|---|---|---|---|
| TS2322 | `Type 'number' is not assignable to type 'string'.` | a value does not fit the label | fix the value, or the label if the label is wrong |
| TS2345 | `Argument of type 'string' is not assignable to parameter of type 'number'.` | wrong kind of argument | pass the right thing, convert it |
| TS2554 | `Expected 2 arguments, but got 3.` | wrong number of arguments | check the signature |
| TS2339 / TS2551 | `Property 'b' does not exist on type '{ a: number; }'.` (2551 adds "Did you mean ...?") | typo, or the type lacks it | fix the name, widen the type, or narrow first |
| TS2304 | `Cannot find name 'foo'.` | unknown identifier | typo or missing `import` |
| TS2307 | `Cannot find module './nope.ts' or its corresponding type declarations.` | bad import path or missing package | fix the path or extension, install the package |
| TS2741 | `Property 'price' is missing in type ... but required in type 'Product'.` | an incomplete object | add the property (or make it optional if that is true) |
| TS7006 | `Parameter 'path' implicitly has an 'any' type.` | no type on a parameter | annotate |
| TS18048 / TS2532 | `'hit' is possibly 'undefined'.` | forgot the "maybe nothing" case | narrow before use |
| TS7053 | `Element implicitly has an 'any' type because expression of type 'string' can't be used to index type ...` | indexing an object with any string | `Record<string, V>`, or `keyof` |
| TS2367 | `This comparison appears to be unintentional because the types ... have no overlap.` | comparing impossible values | fix the literal or the type |
| TS2349 | `This expression is not callable.` | calling something that is not a function | check what you imported or assigned |
| TS2362 / TS2363 | `The left-hand side of an arithmetic operation must be of type 'any', 'number' ...` | arithmetic on text | convert first |

```diagram
   one wrong type
        |
        +--> TS2322 here
        +--> TS2345 three lines later   (echo)
        +--> TS2339 in another function (echo)
   Fix the FIRST, then re-check.
```

> **Analogy:** Compiler errors are **dominoes**. Often only the first one is real; the rest fell over because of it. Stand the first one up and check again.

{{check:s03-compiler-errors-quiz:q1}}

## Concept 2: a repeatable method

1. **Locate**: line and column in `file(line,col)`.
2. **Read both ends**: the first line is the symptom; the last indented line is usually the precise mismatch.
3. **Decide who is wrong**: the value, the label, or the code around it (a missing check).
4. **Choose the right kind of fix:**

| Temptation | Better |
|---|---|
| `as any`, `as unknown as T` | fix the type or validate the data |
| `!` (non-null assertion) | check `=== undefined`, return early or throw |
| `// @ts-ignore` | `// @ts-expect-error` with a reason, only if truly necessary |
| turn off `strict` | turn the specific flag on gradually |

5. **Re-run** and repeat from the first error.

> **Analogy:** It is a **doctor's visit**. Symptom (message), cause (which type is wrong), treatment (the fix), and a follow-up check (re-run). Painkillers (`any`, `!`) hide the symptom and leave the illness.

> **Common mistake:** fixing the error where it *appears* instead of where it *starts*. If `lookup(name)` fails because `scores` is declared too narrowly, the fix belongs on `scores`.

{{exercise:s03-compiler-errors-clinic}}

## Debug mission: a test-report helper that fails strict mode

Six errors in one file. Apply the method: top to bottom, one decision each.

{{exercise:s03-compiler-errors-debug}}

> **Root causes:**
> - `"340"` is a number in quotes.
> - A property is missing in the data.
> - A property name has a typo (`nam`).
> - An optional field is used as if it is always there.
> - A parameter has no type.
> - A call has one argument too many.
>
> Each cause is one row in the table above.

## Boss challenge: parse the compiler's own output

Real tools (CI dashboards, editors) parse `tsc` text. Write a small, typed parser and counter. You will also learn how to treat text you did not generate: never trust, always check.

{{exercise:s03-compiler-errors-boss}}

## Check yourself

> **Interview connection:** "You inherit a project with 200 TypeScript errors after you turn on strict mode. What do you do?"
> A good answer has these steps:
> - Group the errors by code.
> - Fix the root causes first (shared types, API models).
> - Turn flags on one at a time, or fix one folder at a time.
> - Do not hide errors with `any`, `!` or `@ts-ignore`. For the rare case you cannot avoid, use `@ts-expect-error` with a comment.
> - Keep `tsc --noEmit` in CI so the errors do not come back.

## What you just unlocked

A pocket guide to the common errors, a method that always works, and a working parser of compiler output. Next: **typed asynchronous code**: Promises, `async`/`await` and typed API calls.
