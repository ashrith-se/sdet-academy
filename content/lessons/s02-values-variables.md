> **Mission:** By the end you can name every basic kind of JavaScript value, choose between `const` and `let`, and explain why changing a copy sometimes changes the original too.

Your teammate's test says `const passed = 0;` and then crashes halfway through with a red error you have never seen before. Nothing is wrong with the computer. JavaScript is telling you something precise about how variables work, and by the end of this lesson you will be able to read that message like a friend's handwriting.

Every challenge below runs for real: you write a little code, press Run, and a hidden test checks your function. If a check fails you get a message that explains what it expected. Mistakes are information, not failure.

## Concept 1: values, expressions and statements

A **value** is a piece of data: `42`, `"hello"`, `true`. An **expression** is any code that produces a value: `2 + 3` produces `5`. A **statement** is a complete instruction that *does* something, like `const total = 2 + 3;` or an `if` (a yes/no decision, covered fully in lesson 3).

> **Analogy:** Think of a kitchen. Values are ingredients. An expression is a recipe step that yields a new ingredient ("whisk two eggs" gives whisked eggs). A statement is a whole instruction on the order sheet ("put the whisked eggs on a plate named `breakfast`").

```diagram
 expression              value it produces
 ------------------      ------------------
 2 + 3                -> 5
 "Log" + "in"         -> "Login"
 5 > 3                -> true
 typeof "hi"          -> "string"

 statement (does something, ends with ;)
 const total = 2 + 3;
```

You can ask any value what kind it is with `typeof`. Try it in your head first.

```js
typeof 42        // "number"
typeof "hi"      // "string"
typeof true      // "boolean"
typeof undefined // "undefined"
```

JavaScript has seven **primitive** types. A primitive is a simple value. These are the seven:

- `string` is text.
- `number` is a number.
- `boolean` is `true` or `false`.
- `undefined` means a variable has no value yet.
- `null` means "nothing here" on purpose.
- `bigint` is a huge whole number, written like `10n`.
- `symbol` is a unique label. It is rare in tests.

Everything else is an **object**. Arrays and functions are objects too.

> **Common mistake:** `typeof null` is `"object"`. This is a famous 30-year-old bug that can never be fixed because the web depends on it. `typeof [1, 2]` is also just `"object"`. To detect an array use `Array.isArray(value)`.

Your first micro-challenge: write a function that names the type honestly, fixing both of those quirks.

{{exercise:s02-values-variables-typename}}

## Concept 2: `const`, `let` and `var`

A **variable** is a labelled box that holds a value. You create one with a keyword:

```js
const name = "Ada";   // cannot be re-assigned
let attempts = 0;     // can be re-assigned
attempts = attempts + 1;
var old = 1;          // the 1995 way: avoid
```

> **Analogy:** `const` is a label glued permanently to a jar. `let` is a label on a whiteboard that you can rub out and rewrite. `var` is the old whiteboard that also lets anybody in the whole room scribble on it (it ignores `{ }` block boundaries and gets "hoisted", which makes bugs hard to find).

The rule for this academy and for most professional teams: **start with `const`; switch to `let` only when you must re-assign; never write `var`.**

```diagram
 const x = 1;   x = 2;   -> TypeError: Assignment to constant variable.
 let   y = 1;   y = 2;   -> fine, y is now 2
 var   z = 1;   works, but leaks out of { } blocks. Avoid.
```

Notice that `const` freezes the *label*, not the contents: `const list = []; list.push(1);` is perfectly legal. More on that in concept 3.

{{check:s02-values-variables-quiz:q2}}

Now a mystery. A test helper is supposed to count how many results passed. Run it and read the error carefully; the message names the exact problem.

{{exercise:s02-values-variables-const-crash}}

## Concept 3: primitives are copied, objects are shared

Primitives (numbers, strings, booleans...) are **copied** when you assign them. Objects and arrays are **shared**: two variables can point at the same one.

```js
let a = 5;  let b = a;  b = 9;       // a is still 5
const list1 = [1, 2];  const list2 = list1;  list2.push(3);
// list1 is now [1, 2, 3] too!
```

> **Analogy:** A primitive is a sticky note: copy it and you have two independent notes. An array is a shared Google Doc: sending someone the *link* means you both edit the same document. To get your own document you must make a copy.

```diagram
 primitives                 objects / arrays
 a [ 5 ]   b [ 5 ]          list1 --\
 (two separate boxes)                 +--> [ 1, 2, 3 ]
                            list2 --/    (one shared array)
```

A quick way to make a shallow copy of an array is the spread syntax `[...list]` (you will study it properly in the arrays lessons). In a test suite this matters: if a helper changes the shared "base data" array, every later test sees the damage.

{{exercise:s02-values-variables-backup}}

> **Common mistake:** `===` on two arrays compares the *link*, not the contents. `[1] === [1]` is `false` because they are two different arrays.

{{check:s02-values-variables-quiz:q1}}

## Boss challenge: describe any value

A logging helper must turn any value into a one-line description for a test report. No step-by-step help this time: read the rules in the exercise and build it. The hidden checks include the odd values (`null`, `undefined`, empty array) that tempt shortcuts.

{{exercise:s02-values-variables-boss}}

## Check yourself

Seven quick questions are waiting below. The checkpoints above used the same quiz, so you may already have seen two of them.

> **Interview connection:** "What is the difference between `let`, `const` and `var`?"

- Answer: `const` and `let` only exist inside their block. `const` cannot be given a new value, but you can still change the inside of a `const` object. `var` belongs to the whole function and is hoisted. So we use `const` by default.

A common follow-up: "What does `typeof null` return?"

- Answer: `"object"`. This is an old bug in the language.

## What you just unlocked

You can now explain a value, an expression and a statement. You can read `typeof` results and know its two surprises. You can choose `const` or `let` on purpose. You can avoid the shared-array trap. Next up: strings, numbers and the surprising ways JavaScript converts between them.
