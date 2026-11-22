> **Mission:** By the end you can read and write JSON, name its six types, dig a value out of nested data, and fix the classic syntax mistakes (trailing commas, wrong quotes).

## Hook: the config that broke the whole team

A teammate adds one new setting to `config.json`, pushes, and now every test run on every machine dies with `SyntaxError: Unexpected token } in JSON at position 25`. The cause: one comma too many. JSON is picky, and it is everywhere: API answers, `package.json`, Playwright reports, test data. Learn to read and repair it quickly and you save yourself hours.

## Concept 1: what JSON is, and its six types

**JSON** (JavaScript Object Notation) is a plain-text format for data, easy for humans to read and for programs to parse. It looks like JavaScript objects but is **stricter**, and it is language-neutral: every language can read it. It is the standard language of web APIs and configuration files.

Everything in JSON is one of **six** kinds of value:

| Type | Looks like | Notes |
|---|---|---|
| object | `{ "name": "Sam", "age": 30 }` | pairs of `"key": value`; keys are always double-quoted strings |
| array | `[1, 2, 3]` | an ordered list; index starts at 0 |
| string | `"hello"` | **double quotes only** |
| number | `42`, `3.14`, `-7` | no quotes; no `NaN`, no `Infinity` |
| boolean | `true`, `false` | lowercase |
| null | `null` | "nothing here, on purpose" |

> **Analogy:** JSON is a **form** with strict rules: every field label must be in double quotes, there are only six kinds of boxes, and no scribbles (comments) in the margins.

```diagram
 {                                   object
   "user": {                           |-- user (object)
     "name": "Sam",                    |     |-- name  : string
     "roles": ["admin", "qa"],         |     `-- roles : array of strings
     "active": true                    `-- active : boolean
   },
   "count": 2                          `-- count : number
 }
```

There is no `undefined`, no function, no date type (dates are written as strings such as `"2025-01-31T10:00:00Z"`), and no comments.

Two built-in helpers convert between **text** and **values**:

```js
const value = JSON.parse('{"a": [1, 2]}');   // text -> value
console.log(value.a[1]);                       // 2
console.log(JSON.stringify({ a: [1, 2] }));    // value -> text: {"a":[1,2]}
console.log(JSON.stringify({ a: 1, b: [1, 2] }, null, 2)); // pretty-printed with 2 spaces
```

> **Common mistake:** `JSON.stringify` silently drops `undefined` and functions: `JSON.stringify({ a: 1, b: undefined })` is `{"a":1}`. A copy through JSON is not always identical.

{{exercise:s01-json-basics-types}}

{{check:s01-json-basics-quiz:q4}}

## Concept 2: the classic mistakes

Almost every JSON error comes from habits learned in JavaScript code:

| Mistake | Wrong | Right |
|---|---|---|
| Trailing comma | `{ "a": 1, }` | `{ "a": 1 }` |
| Single quotes | `{ 'a': 'x' }` | `{ "a": "x" }` |
| Unquoted key | `{ a: 1 }` | `{ "a": 1 }` |
| Comment | `{ "a": 1 } // note` | (none: JSON has no comments) |
| Wrong values | `{ "a": undefined }` | `{ "a": null }` |
| Missing comma | `{ "a": 1 "b": 2 }` | `{ "a": 1, "b": 2 }` |

**Reading the error.** Node 24 tells you where the parser gave up: `Expected double-quoted property name in JSON at position 7 (line 1 column 8)` for `{"a":1,}`. The real mistake is usually **just before** the reported position (here, the comma). In your editor, VS Code underlines JSON mistakes in `.json` files, so you rarely have to guess.

Try it yourself: this text refuses to parse, and there is more than one problem.

{{exercise:s01-json-basics-fix-debug}}

{{check:s01-json-basics-quiz:q1}}

## Concept 3: reading nested values

Real API answers nest objects inside arrays inside objects. Read them step by step, left to right:

```js
const data = JSON.parse('{"users":[{"name":"Ann","address":{"city":"Oslo"}}]}');
console.log(data.users[0].address.city);
```
Output: `Oslo`

`data.users` is an array, `[0]` the first element, `.address` an object, `.city` a string. Asking for a step that does not exist gives `undefined`, and digging *into* `undefined` throws `TypeError: Cannot read properties of undefined (reading 'city')`, one of the most common errors you will see (more in the debugging lesson). Safe reading uses optional chaining: `data.users[5]?.address?.city` is `undefined` without an error.

{{exercise:s01-json-basics-read}}

{{check:s01-json-basics-quiz:q3}}

## Boss challenge

Build the "JSON doctor": given broken text, name the most probable mistake, even when the text contains tricky strings with apostrophes, commas and slashes that are perfectly valid.

{{exercise:s01-json-basics-boss}}

## Check yourself

The quiz covers validity, types, round trips and error messages.

## Interview connection

> **Interview connection:** "How would you check an API response in a test, and what could go wrong with JSON?" A good answer: assert status and content type first, parse the body with `response.json()`, assert specific fields rather than the whole text (key order and whitespace should not matter), handle invalid JSON as a clear failure, and remember that numbers, `null` and missing keys are different things.

## What you just unlocked

You can read, write, parse and repair JSON. That is the language of `package.json`, which is exactly where the next lessons go: npm.
