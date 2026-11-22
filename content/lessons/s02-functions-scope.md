> **Mission:** By the end you can write functions with parameters, defaults and return values, convert them to arrow functions, and explain which variables a piece of code can see.

You keep copying the same four lines to build a URL in every test. Change one copy and forget the others, and half your tests break. A **function** is a named, reusable recipe: write it once, use it everywhere. In this lesson you build the vocabulary every later lesson relies on.

## Concept 1: functions, parameters and return values

```js
function makeUrl(base, path = "/") {   // base and path are PARAMETERS
  return base + path;                  // return hands the answer back
}
makeUrl("http://app.test", "/login");  // "http://app.test/login" (arguments)
makeUrl("http://app.test");            // "http://app.test/"  (default used)
```

The names inside the brackets in the definition are **parameters**; the actual values you pass when calling are **arguments**. `path = "/"` is a **default value**, used when the argument is missing (`undefined`). The `return` keyword sends a value back *and ends the function*.

> **Analogy:** A function is a vending machine. Parameters are the buttons you press, `return` is the snack that drops out. If the machine has no `return`, the snack slot stays empty: you get `undefined`.

```diagram
   arguments           +-----------------+          result
 ("http://x", "/a") -> |  makeUrl(b, p)  | -> "http://x/a"
                       |  return b + p   |
                       +-----------------+
```

> **Common mistake:** Forgetting `return`. The function runs fine, does the maths, and quietly gives back `undefined`. Also, code after a `return` never runs.

## Concept 2: arrow functions

Modern JavaScript has a shorter syntax, the **arrow function**:

```js
const double = (n) => n * 2;           // one expression: returned automatically
const full = (first, last) => `${first} ${last}`;
const makeUser = (name) => ({ name, active: true }); // wrap {} in ( ) to return an object
const log = (msg) => {                 // block body: you must write return yourself
  console.log(msg);
};
```

`(params) => expression` returns the expression's value. `(params) => { ... }` is a block, so use `return` if you want a value. Arrow functions are everywhere in Playwright tests: `test("...", async () => { ... })`.

```diagram
 function double(n) { return n * 2; }
 const double = (n) => { return n * 2; }
 const double = (n) => n * 2;          <- same thing, shortest
 const double = n => n * 2;            <- one parameter: ( ) optional
```

{{exercise:s02-functions-scope-arrows}}

{{check:s02-functions-scope-quiz:q2}}

## Concept 3: scope, what code can see

**Scope** is the area of code where a variable is visible. There are three levels you need:

- **Global**: outside everything; visible everywhere (keep it nearly empty).
- **Function**: variables declared inside a function are invisible outside it.
- **Block**: `let` and `const` inside `{ }` (an `if`, a loop) stay inside those braces.

```js
const site = "shop";                  // global
function check(score) {
  const limit = 50;                   // function scope
  if (score > limit) {
    const msg = "ok";                 // block scope: dies at the }
  }
  // console.log(msg)  -> ReferenceError: msg is not defined
}
```

> **Analogy:** Scope is a set of nested rooms with one-way glass: from an inner room you can see out to the outer rooms, but from outside you cannot see in. If two rooms have a variable with the same name, the nearest room wins (**shadowing**).

```diagram
 +-- global: site ---------------------------+
 |  +-- function check: limit -------------+ |
 |  |  +-- block { }: msg --------------+  | |
 |  |  | sees: msg, limit, site        |  | |
 |  |  +-------------------------------+  | |
 |  |  sees: limit, site (not msg)        | |
 +--+--------------------------------------+-+
```

JavaScript looks for a name in the current room and then walks outward ("**lexical scope**": the rooms are fixed by where you wrote the code, not where you call it). Functions are also values, so you can store them in variables and pass them around; the next lesson builds on that.

Time for a debugging case with a classic scope error and a forgotten `return`.

{{exercise:s02-functions-scope-scope-bugs}}

## Boss challenge: the price calculator

A reusable helper with defaults, validation and rounding. Hidden tests probe defaults, bad input and boundaries.

{{exercise:s02-functions-scope-boss}}

## Check yourself

> **Interview connection:** "What is the difference between a parameter and an argument?"

- Answer: A parameter is the name in the function definition. An argument is the value you pass in the call.

"How do arrow functions differ from normal ones?"

- Answer: They have shorter syntax and can return a value without the word `return`. They also handle `this` differently. You meet that in the classes lesson.

## What you just unlocked

Reusable functions, arrow syntax, defaults, and a mental map of scope. Next: the superpower that scope makes possible, closures, and functions that take other functions.
