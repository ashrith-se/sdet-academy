> **Mission:** By the end you can label values and functions yourself, know when TypeScript labels them for you, and handle `null`/`undefined` and fixed-shape tuples without compiler errors.

**Hook:** Your teammate's test helper reads `users.find(...)` and calls `.toUpperCase()` on the result. It works for weeks. Then one day the user list is empty, `find` returns `undefined`, and the whole suite dies with `Cannot read properties of undefined`. TypeScript can flag exactly this line before you ever run it. First you need the vocabulary: **annotations**, **inference** and the **basic types**.

## Concept 1: annotation vs inference

An **annotation** is a label you write: `let retries: number = 3`. **Inference** is TypeScript reading your value and labelling the box for you: `let retries = 3` is already a `number`.

```diagram
  you write            TypeScript sees        label on the box
  -------------------  ---------------------  ----------------
  let a: number = 3    you said it            number
  let b = 3            3 is a number          number     (inferred)
  const c = 3          can never change       3          (exact value)
  function f(x) {}     no clue what x is!     any  <- strict says: ERROR
  function f(x: string): number {}            labelled, safe
```

> **Analogy:** Inference is a **label-maker that reads what you put in the box**. Put a screw in and it prints "screw". It cannot read minds, so for an *empty* box (a function parameter that has not received anything yet) you write the label yourself.

Rule of thumb: let inference label local variables; write annotations on **function parameters** and (usually) return types. They are the contract other code relies on.

The primitive (basic) types you will use daily: `string` (text), `number` (all numbers, whole or decimal), `boolean` (`true`/`false`), `null` and `undefined` ("nothing here"). Functions that do not return a useful value are labelled `void`.

{{exercise:s03-types-annotations-infer}}

> **Common mistake:** writing `: string` on everything "to be safe". Redundant labels add noise and can go stale. Label the boundaries, trust inference inside.

## Concept 2: null, undefined and the "maybe" label

With `strict` on, TypeScript treats "nothing" honestly. `names.find(...)` does not return a `string`; it returns `string | undefined` (read: "a string **or** undefined"). Strict mode will not let you use the value until you have checked.

```diagram
  find(...)  ----->  [ string ]      found it
                \->  [ undefined ]   nothing matched

  hit.toUpperCase()   ->  ERROR: 'hit' is possibly 'undefined'
  if (hit === undefined) return "(none)";   // handle the empty case
  hit.toUpperCase()   ->  OK, TypeScript now knows hit is a string
```

> **Analogy:** A `string | undefined` is a **gift box that might be empty**. TypeScript makes you open it and look before you put a bow on whatever is inside.

The check that makes the error disappear is called **narrowing**: you will master it in the Narrowing lesson. For now remember: *check before you use*.

{{exercise:s03-types-annotations-maybe}}

{{check:s03-types-annotations-quiz:q3}}

## Concept 3: arrays and tuples

An **array** is a list of the same kind of thing: `string[]` (or `Array<string>`, same thing). Pushing a number into a `string[]` is an error.

A **tuple** is a list with a **fixed length and a type for each position**: `[string, number]` is exactly "one text, then one number". Great for small pairs such as `[min, max]` or `[email, password]`.

```diagram
  string[]            [ "a" ][ "b" ][ "c" ][ ... any length ]
  [string, number]    [ "a" ][  7  ]   exactly two, in this order
  [number, number]    [ 3 ][ 4 ]       ok      [ 3 ]  -> ERROR (needs 2)
```

> **Analogy:** An array is a **row of identical egg-box slots, any length**. A tuple is a **ticket with named boxes**: "seat number, then row letter". Order matters.

A plain `number[]` is not assignable to `[number, number]`: TypeScript cannot prove it has two items. Pick the items out explicitly.

{{exercise:s03-types-annotations-tuples}}

> **Real SDET use:** `[min, max]` boundaries for boundary-value tests, `[input, expected]` pairs in table-driven tests.

## Debug mission: the sneaky string

Three compiler errors, three values in the wrong box. One is a bug waiting to happen: `"85"` sorted or added as text behaves nothing like `85`.

{{exercise:s03-types-annotations-debug}}

## Boss challenge: tiny test-data helpers

Fully typed helpers, including one that can return "nothing". Decide the return types yourself.

{{exercise:s03-types-annotations-boss}}

## Check yourself

> **Interview connection:** "What is the difference between type inference and annotation, and when do you write types explicitly?" A good answer: inference labels values from what you assign; I annotate function parameters, exported function return types and anything TypeScript cannot infer (empty arrays, values filled in later); I do not annotate obvious locals.

## What you just unlocked

Strings, numbers, booleans, `null`/`undefined`, arrays and tuples; annotations versus inference; the first taste of narrowing. Next: the four "special" types, `any`, `unknown`, `never` and `void`, and why one of them is a trap.
