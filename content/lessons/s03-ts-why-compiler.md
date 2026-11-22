> **Mission:** By the end you can explain what TypeScript adds to JavaScript. You can say what "compiling" does. You can read a compiler message and fix the bug.

**Welcome to the TypeScript track!** This track stands on its own: if you have only done JavaScript basics (variables, functions, arrays, objects) you are ready.

## The hook: the 3 a.m. surprise

A teammate writes `totalPrice("5", 3)`. JavaScript quietly turns `"5"` into a number and returns `15`. Everyone is happy until another day when someone passes `"five"` and the checkout page shows `NaN` (JavaScript's "not a number" value) to a customer. Nobody noticed before release because nothing *complained*.

TypeScript is like a colleague who reads your code **before it runs**.

The colleague says: "That function wants a number. You gave it text."

## Concept 1: TypeScript is JavaScript plus labels

TypeScript (TS) is JavaScript with an optional **type layer**. The type layer is a set of labels. Each label says what kind of value a variable, parameter or result holds. A program called the **compiler** (`tsc`, the TypeScript compiler) reads the labels and checks that your code respects them.

```diagram
 JavaScript:   [ 5 ]   a box with something in it, no label
 TypeScript:   [ 5 ]   label: number     <- checked before running

 total("5", 3)   ->  label says number, box holds text
                     =====> compiler error, before anyone runs it
```

> **Analogy:** Types are **labels on storage boxes**. A box labelled "screws" should not contain a sandwich. JavaScript lets you put anything in any box and finds out at lunch. TypeScript checks the labels while you pack.

Things TypeScript is good at: catching typos (`user.nme`), wrong argument counts, wrong kinds of values, and forgotten `null` cases. It also powers editor autocomplete. Things it cannot catch: a server being down, a button hidden by CSS, a wrong business rule. That is why testing still matters.

{{check:s03-ts-why-compiler-quiz:q2}}

> **Common mistake:** "TypeScript makes my code safe, so I do not need tests." The compiler checks that values fit their labels, not that the program does the right thing.

## Concept 2: compiling, transpiling and running here

Browsers and Node run JavaScript. So TypeScript must become JavaScript first. Converting TS to JS is **transpiling**. This is a kind of compiling: source code goes in, and other source code comes out. The labels are **erased**:

```diagram
  price.ts                      tsc / type stripping           price.js
 +--------------------------+                              +----------------------+
 | const n: number = 5;     |  --- check, then erase --->  | const n = 5;         |
 | function f(a: string) {} |                              | function f(a) {}     |
 +--------------------------+                              +----------------------+
        types live here                                       no types at runtime
```

These are two separate jobs. Beginners often mix them up:

| Job | Tool | Reports type errors? |
|---|---|---|
| **Type checking** | `tsc --noEmit` (check only, write nothing) | yes |
| **Stripping types and running** | Node 24 can run simple `.ts` files by erasing the labels | no |

In this academy every TypeScript exercise gets **both** jobs.

1. Your file is checked with `tsc --strict`. Strict mode is the set of checks that finds the most problems.
2. Your file is run against hidden tests.

A run can work correctly and still be **not validated**, if the compiler reports errors. Your goal is always: *the tests pass and the compiler reports zero errors*.

> **Why only some TypeScript?** Node's built-in type stripper can only erase labels. It cannot *generate* code. So features that need generated code (such as `enum`, covered later) are not available in these exercises. Real projects with `tsc`, Playwright or a bundler can use them.

{{exercise:s03-ts-why-compiler-happy}}

## Concept 3: reading compiler messages like a detective

Compiler messages look scary, but they all have the same parts. Here are four real messages from `tsc`:

```
a.ts(2,33): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
a.ts(3,7): error TS2322: Type 'number' is not assignable to type 'string'.
a.ts(6,61): error TS2551: Property 'nme' does not exist on type '{ name: string; }'. Did you mean 'name'?
a.ts(7,1): error TS2554: Expected 2 arguments, but got 1.
```

```diagram
 a.ts(2,33): error TS2345: Argument of type 'string' ...
 |    | |      |      |     |
 |    | |      |      |     +-- the explanation (read it twice!)
 |    | |      |      +-------- code you can search for
 |    | |      +--------------- severity
 |    | +---------------------- column
 |    +------------------------ line
 +----------------------------- file
```

How to read one:

1. Go to the line and column.
2. Read "Type X is not assignable to type Y" as "I found X, but the label says Y".
3. Decide which side is wrong: the value or the label.

Fix the first error first. Later errors are often echoes of it.

> **Analogy:** The compiler is a proof-reader with a red pen. The mark shows the page, the line and the word. It does not rewrite your story.

{{check:s03-ts-why-compiler-quiz:q4}}

## Debug mission: three red squiggles

`cart.ts` would run, but the compiler found three problems. One would show `Mug: $undefined` on a customer's screen. Read each message. Then fix the code.

{{exercise:s03-ts-why-compiler-diagnostics}}

> **Root causes, now that you solved it:**
> 1. `item.nam` is a typo. In plain JavaScript it silently gives `undefined`.
> 2. `toFixed` returns **text**, but the function promised a number.
> 3. `"9.50"` is text, but the `Item` label says number.
>
> Each one was a real bug. TypeScript reported it before any test ran.

## Boss challenge: the typed toolbox

Now write code from scratch, with a label on everything. In strict mode, a parameter with no type is an error. The message says "implicitly has an 'any' type".

{{exercise:s03-ts-why-compiler-boss}}

## Check yourself

Five quick questions, then you are done with lesson one.

> **Interview connection:** "Why would you use TypeScript for test automation?"
> A good answer:
> - It finds typos, wrong arguments and forgotten `null` cases before the code runs.
> - It documents helper functions and API response shapes.
> - Changes are safer, because the compiler lists everything a change breaks.
> - It does not replace tests, because types are erased when the code runs.

## What you just unlocked

You can now explain the compile step, read a `tsc` diagnostic, and fix simple type errors. Next you will learn to **label things yourself**: annotations, inference and the basic types.
