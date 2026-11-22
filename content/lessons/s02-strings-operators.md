> **Mission:** By the end you can predict what JavaScript does when it mixes text and numbers, build text with template literals, and compare values with `===`.

A cart page shows the total as the text `"$10.10"`. Your test reads it, adds a second price, and the result is `"10.1020.20"`. No error, no crash, just quietly wrong data. This lesson teaches you why, so you can find it quickly.

## Concept 1: type conversion and coercion

**Type conversion** is turning one kind of value into another on purpose: `Number("42")` gives `42`. **Coercion** is JavaScript doing it *automatically*, behind your back, usually when you mix types.

> **Analogy:** Coercion is an overly helpful waiter who "corrects" your order without asking. You say "five plus three" and, because one of them arrived written as text, he serves you "53".

```diagram
 "5" + 3     ->  "53"   + with any string means: glue text
 "5" - 3     ->   2     - only works on numbers, so convert
 "5" * "2"   ->  10
 true + 1    ->   2     true counts as 1, false as 0
 Number("")  ->   0
 Number("12px") -> NaN  (NaN = "Not a Number", a number-typed failure)
```

The main troublemaker is `+`, because it means both "add" and "join text". The cure is to convert on purpose: `Number(text)`, `String(n)`, `Boolean(x)`. Check for a failed conversion with `Number.isNaN(x)`. Do not use `===` for this, because `NaN === NaN` is `false`. It is not even equal to itself.

Predict first, then let the real engine judge you.

{{exercise:s02-strings-operators-predict}}

> **Common mistake:** `parseInt("12px")` is `12` (it reads until it chokes) but `Number("12px")` is `NaN`. Prefer `Number` when the whole text must be a number.

## Concept 2: strings and template literals

A **string** is text in quotes. A **template literal** uses backticks. You can plug values into it with `${ }`, even whole expressions. Here is an example.

```js
const user = "Ada";
const tries = 3;
`Hello ${user}, you have ${tries + 1} tries left`
// "Hello Ada, you have 4 tries left"
```

Strings come with ready-made tools called **methods**. A method is a function attached to a value, and you call it with a dot. Here are some examples.

```diagram
 const s = "  Login Works  ";
 s.length                  -> 15
 s.trim()                  -> "Login Works"     (cut edge spaces)
 s.toLowerCase()           -> "  login works  "
 s.trim().includes("Log")  -> true
 "a-b-c".split("-")        -> ["a", "b", "c"]
 "a-b-c".replaceAll("-","+") -> "a+b+c"
 "login".slice(0, 3)       -> "log"
 "5".padStart(3, "0")      -> "005"
 "login".startsWith("lo")  -> true
```

> **Analogy:** Strings are *immutable*, like words printed on paper. `s.trim()` does not erase the original; it hands you a *new* trimmed copy. Forgetting to keep the result (`s.trim();` on its own line) is a classic slip.

Chain methods left to right, each working on the previous result.

{{exercise:s02-strings-operators-slug}}

## Concept 3: numbers, booleans and operators

JavaScript has one number type for whole numbers and decimals alike. Computers store decimals in binary, so some answers are slightly off. Here is an example.

```js
0.1 + 0.2            // 0.30000000000000004
(0.1 + 0.2).toFixed(2) // "0.30" (note: returns a STRING)
Math.round(0.1 + 0.2) // 0
Math.round((0.1 + 0.2) * 100) / 100 // 0.3
```

You will use these operators all the time:

- Arithmetic: `+ - * / %` and `**` (power). `%` is the remainder, so `7 % 3` is `1`.
- Assignment shortcuts: `+=` and `++`.
- Logic: `&&` (and), `||` (or) and `!` (not).
- Comparison: `< > <= >=`.

**Equality: always use `===` and `!==`.** The strict versions never convert. The loose `==` coerces: `0 == false` and `null == undefined` are both `true`. Be careful with `<` on text: `"10" < "9"` is `true` (alphabetical!) while `10 < 9` is `false`.

Booleans and **truthiness**: in a condition JavaScript treats exactly these as "falsy": `false`, `0`, `""`, `null`, `undefined`, `NaN` (and `0n`). Everything else is truthy, including `"0"`, `[]` and `{}`.

```diagram
 falsy:  false  0  ""  null  undefined  NaN
 truthy: everything else ("0", "false", [], {} all truthy!)

 a ? b : c      "ternary": if a is truthy give b, else give c
```

{{check:s02-strings-operators-quiz:q2}}

Now a debugging mystery: a total that goes wrong in two different ways. Fix both.

{{exercise:s02-strings-operators-cart-total}}

> **Common mistake:** `if (count)` is false when `count` is `0`, even though 0 is a perfectly valid value. When 0 is legitimate, compare explicitly: `count !== undefined`.

## Boss challenge: the report line

Build a function that turns raw numbers (that may arrive as text!) into a tidy report line. The hidden tests include empty runs, text input and garbage. No hand-holding.

{{exercise:s02-strings-operators-boss}}

## Check yourself

> **Interview connection:** "What is the output of `'5' + 3` and `'5' - 3`?"

- Answer: `"53"` and `2`. `+` prefers to join text. `-` always turns the values into numbers.

"Why use `===`?"

- Answer: It does no hidden type conversion, so you get fewer surprises.

"Why is `0.1 + 0.2 !== 0.3`?"

- Answer: Decimals are stored in binary, so the result is slightly off. Compare with a small tolerance, or round first.

## What you just unlocked

You can predict coercion, tame text with methods and template literals, compare safely, and round money correctly. Next: making decisions and repeating work with conditions and loops.
