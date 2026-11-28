---
title: SyntaxError - Unexpected token, await is only valid in async
tags: error, syntax, await, async, node
---
Purpose: read the two syntax errors that beginners meet most.

Real messages (Node 24):

```text
const a = ;
          ^
SyntaxError: Unexpected token ';'
```
The caret `^` points to where Node got stuck. The mistake is often just before it: a missing value, a missing comma, a missing closing bracket or quote. Look at the line above too.

```text
const r = await 1; function f(){ await 2 }
          ^^^^^

SyntaxError: await is only valid in async functions and the top level bodies of modules
```
Cause: `await` was used in a normal function, or at the top of a CommonJS file.

Fix:
- Add `async` to the function: `async function f() { await 2; }`.
- For top-level `await`, use an ES module (`.mjs`, or `"type": "module"` in `package.json`).
- Playwright tests are already `async ({ page }) => { ... }`. Keep `async` on helper functions that use `await`.

In plain English: the code does not follow the grammar of the language. Node shows you the place where it first got lost.

Lessons: s02-async-await, s01-debugging-basics, s02-stack-traces.
