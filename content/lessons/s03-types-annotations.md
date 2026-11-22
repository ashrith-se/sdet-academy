> **Mission:** By the end you can label values and functions yourself. You know when TypeScript labels them for you. You can handle `null`, `undefined` and tuples without errors.

**Hook:** Your teammate's test helper reads `users.find(...)` and calls `.toUpperCase()` on the result. It works for weeks. Then one day the user list is empty, `find` returns `undefined`, and the whole suite dies with `Cannot read properties of undefined`. TypeScript can warn you about this exact line before you run it. First you need three words: **annotation**, **inference** and **basic types**.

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

> **Analogy:** Inference is a **label maker that reads what you put in the box**. Put a screw in, and it prints "screw". It cannot read minds. For an *empty* box, such as a function parameter that has received nothing yet, you write the label yourself.

A good habit: let inference label local variables. Write annotations on **function parameters** and, most of the time, on return types. Other code depends on them.

These basic (primitive) types are the ones you will use every day:

- `string`: text.
- `number`: any number, whole or with decimals.
- `boolean`: `true` or `false`.
- `null` and `undefined`: "nothing here".

A function that returns nothing useful is labelled `void`.

{{exercise:s03-types-annotations-infer}}

> **Common mistake:** writing `: string` on everything "to be safe". Redundant labels add noise and can go stale. Label the boundaries, trust inference inside.

## Concept 2: null, undefined and the "maybe" label

With `strict` on, TypeScript is honest about "nothing". `names.find(...)` does not return a `string`. It returns `string | undefined`. Read this as "a string **or** undefined".

Strict mode will not let you use the value until you have checked it.

```diagram
  find(...)  ----->  [ string ]      found it
                \->  [ undefined ]   nothing matched

  hit.toUpperCase()   ->  ERROR: 'hit' is possibly 'undefined'
  if (hit === undefined) return "(none)";   // handle the empty case
  hit.toUpperCase()   ->  OK, TypeScript now knows hit is a string
```

> **Analogy:** A `string | undefined` is a **gift box that might be empty**. TypeScript makes you open the box and look inside before you use what is in it.

The check that removes the error is called **narrowing**. You will learn it in the Narrowing lesson. For now, remember this: *check before you use*.

{{exercise:s03-types-annotations-maybe}}

{{check:s03-types-annotations-quiz:q3}}

## Concept 3: arrays and tuples

An **array** is a list of the same kind of thing: `string[]` (or `Array<string>`, same thing). Pushing a number into a `string[]` is an error.

A **tuple** is a list with a **fixed length and one type for each position**. `[string, number]` means exactly "one text, then one number". Tuples are good for small pairs such as `[min, max]` or `[email, password]`.

```diagram
  string[]            [ "a" ][ "b" ][ "c" ][ ... any length ]
  [string, number]    [ "a" ][  7  ]   exactly two, in this order
  [number, number]    [ 3 ][ 4 ]       ok      [ 3 ]  -> ERROR (needs 2)
```

> **Analogy:** An array is a **row of identical egg-box slots, of any length**. A tuple is a **ticket with named boxes**: "seat number, then row letter". The order matters.

A plain `number[]` cannot be used as a `[number, number]`. TypeScript cannot prove that it has two items. Take the two items out one by one.

{{exercise:s03-types-annotations-tuples}}

> **Real SDET use:** `[min, max]` boundaries for boundary-value tests, `[input, expected]` pairs in table-driven tests.

## Debug mission: the sneaky string

There are three compiler errors. Each one is a value in the wrong box. One is a bug waiting to happen. The text `"85"` behaves very differently from the number `85` when you sort it or add it.

{{exercise:s03-types-annotations-debug}}

## Boss challenge: tiny test-data helpers

Write helpers that are fully typed. One of them can return "nothing". Choose the return types yourself.

{{exercise:s03-types-annotations-boss}}

## Check yourself

> **Interview connection:** "What is the difference between type inference and annotation? When do you write types yourself?"
> A good answer: inference labels a value from what you assign to it. I write annotations on function parameters and on the return types of exported functions. I also write them when TypeScript cannot work out the type, such as an empty array or a value filled in later. I do not annotate obvious local variables.

## What you just unlocked

You know strings, numbers, booleans, `null`, `undefined`, arrays and tuples. You know the difference between annotation and inference. You have seen your first narrowing. Next: the four special types `any`, `unknown`, `never` and `void`. One of them is a trap.
