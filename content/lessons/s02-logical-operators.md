> **Mission:** By the end you can combine true and false answers with `&&`, `||` and `!`. You can predict what they give back. You can choose between `||` and `??`.

## Hook: the checkout button that opened too early

A shop has a **Checkout** button. It must work only when the user is logged in **and** the cart has items. A developer wrote "logged in **or** has items". Now a logged-in user with an empty cart can press Checkout. One small word was wrong. This lesson teaches the three small words that join conditions.

## Code you will see

| What it looks like | What it means |
|---|---|
| `true` / `false` | The two answers of a yes-or-no question |
| `a && b` | "a and b" |
| `a \|\| b` | "a or b" |
| `!a` | "not a" |
| `// note` | A note for humans |

## Concept 1: and, or, not

A **boolean** is a value that is either `true` or `false`. A **logical operator** joins booleans into one answer.

- `&&` means **and**. The answer is `true` only when both sides are `true`.
- `||` means **or**. The answer is `true` when at least one side is `true`.
- `!` means **not**. It flips `true` to `false`, and `false` to `true`.

Run these lines in a file. The result is shown after each line:

```js
console.log(true && true);   // true
console.log(true && false);  // false
console.log(false || true);  // true
console.log(false || false); // false
console.log(!true);          // false
```

```diagram
  a      b      a && b   a || b
  true   true   true     true
  true   false  false    true
  false  true   false    true
  false  false  false    false
```

> **Analogy:** `&&` is a door with two locks. You need both keys. `||` is a door with two ways in. One is enough. `!` is a switch that turns the light the other way.

Now fix the checkout button. It must need **both** things.

{{exercise:s02-logical-operators-quickwin}}

**In plain English:** `&&` needs both sides true. `||` needs one side true. `!` flips the answer.

{{check:s02-logical-operators-quiz:q1}}

## Concept 2: truthy, falsy and what they really give back

JavaScript also lets you use other values where it expects a yes or no. A value that counts as `true` is **truthy**. A value that counts as `false` is **falsy**.

Only these values are falsy: `false`, `0`, `''` (empty text), `null`, `undefined` and `NaN`. Everything else is truthy. That includes `'0'`, `[]` and `{}`.

Now the surprise. `&&` and `||` do not always give back `true` or `false`. They give back **one of the two values**:

```js
console.log('' || 'guest');     // guest
console.log('Mo' || 'guest');   // Mo
console.log('Mona' && 'admin'); // admin
console.log(0 && 'admin');      // 0
```

- `||` gives back the first truthy value. If there is none, it gives back the last value.
- `&&` gives back the first falsy value. If there is none, it gives back the last value.

To turn any value into a real `true` or `false`, use `!` twice: `!!'text'` is `true`, and `!!0` is `false`.

> **Common mistake:** thinking `'0'` is falsy. It is text with one character, so it is truthy. The number `0` is falsy.

**In plain English:** `||` picks the first truthy value. `&&` picks the first falsy value. `!!` makes a real true or false.

{{check:s02-logical-operators-quiz:q2}}

## Concept 3: short-circuit

JavaScript reads `&&` and `||` from left to right. It **stops as soon as it knows the answer**. This is called **short-circuit**. The right side may never run.

```js
function loud() { console.log('loud ran'); return true; }
console.log(false && loud()); // false   (loud did not run)
console.log(true || loud());  // true    (loud did not run)
console.log(true && loud());  // loud ran, then true
```

For `false && ...` the answer is already `false`. There is no reason to look right. The same is true for `true || ...`.

This helps you avoid errors. Reading `.name` from `null` crashes. The `&&` stops first:

```js
const user = null;
console.log(user && user.name); // null   (no crash)
```

> **Analogy:** You ask a friend two questions. If the first answer already settles it, you do not ask the second.

**In plain English:** the right side of `&&` and `||` runs only when the left side did not settle the answer.

{{check:s02-logical-operators-quiz:q3}}

## Concept 4: `||` against `??`

A common use of `||` is a default value: `options.retries || 3`. It has a trap. The number `0` is falsy, so a real `0` is replaced by `3`.

The operator `??` (called **nullish coalescing**) is more careful. It uses the right side only when the left side is `null` or `undefined`.

```js
console.log(0 || 3);         // 3   (0 was replaced)
console.log(0 ?? 3);         // 0   (0 is a real value)
console.log('' || 'x');      // x
console.log('' ?? 'x');      // (empty text, kept)
console.log(null ?? 3);      // 3
console.log(undefined ?? 3); // 3
```

Use `??` when `0`, `''` or `false` are real answers. Use `||` when an empty value should also count as missing.

Here is a mystery to solve. A robot should retry a step 0 times, but it still retries three times.

{{exercise:s02-logical-operators-debug}}

**In plain English:** `||` replaces every falsy value. `??` replaces only `null` and `undefined`.

{{check:s02-logical-operators-quiz:q4}}

## Boss challenge: who may delete?

Combine all three operators in two small functions. The rules are in the instructions. Hidden tests try every combination.

{{exercise:s02-logical-operators-boss}}

> **Interview connection:** "What is the difference between `||` and `??`?" A good answer: `||` replaces any falsy value, including `0` and `''`. `??` replaces only `null` and `undefined`. So `??` is safer for numbers and flags.

## What you just unlocked

You can join conditions, predict what `&&` and `||` give back, and choose `??` when `0` is real. Next: **conditions and loops**, where these operators decide which code runs.
