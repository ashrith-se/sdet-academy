> **Mission:** By the end you can make code choose between paths with `if` and `switch`, repeat work with `for`, `for...of` and `while`, and stop loops early.

A test run finishes with 200 results. You do not want to read them yourself. You want code that goes through them one by one and finds the first failure. It should also label each HTTP status code as success or error. A status code is the three-digit number a server sends back, like `200` for "OK". That is control flow: code that decides and repeats.

## Concept 1: choosing with `if`, `else` and `switch`

An `if` runs a block of code only when its condition is truthy. `else if` and `else` give extra branches. Code is checked top to bottom and the **first** matching branch wins.

```js
if (code >= 500) {
  label = "server-error";
} else if (code >= 400) {
  label = "client-error";
} else {
  label = "ok";
}
```

> **Analogy:** An airport security lane. Each person is checked at the first gate they match and then walks through; they never visit the later gates.

```diagram
 code = 404
   code >= 500 ? --no--> code >= 400 ? --yes--> "client-error"
                                          (later branches skipped)
```

When you compare ONE value against many exact options, `switch` reads better:

```js
switch (browser) {
  case "chrome":
  case "edge":            // stacked cases share the code below
    return "blink";
  case "firefox":
    return "gecko";
  default:                // nothing matched
    return "unknown";
}
```

Each case must end (usually with `return` or `break`), otherwise execution "falls through" into the next case. `switch` compares with strict `===`.

Order matters. Put the narrowest condition first, or a wide one will swallow it.

{{exercise:s02-control-flow-classify}}

> **Common mistake:** `if (x = 5)` assigns instead of comparing. Use `===`. Also `if (count)` fails for 0; write what you mean.

{{check:s02-control-flow-quiz:q1}}

{{check:s02-control-flow-quiz:q2}}

## Concept 2: repeating with `for`, `for...of` and `while`

Three loop styles, one job: do something many times.

```js
for (let i = 0; i < 3; i++) { console.log(i); }   // 0 1 2
for (const result of results) { ... }             // each item, in order
while (attempts < 3) { attempts++; }              // while condition is true
```

A classic `for` has three parts: start (`let i = 0`), keep-going test (`i < 3`), step (`i++`, meaning "add one"). `for...of` hands you each item directly with no counter: prefer it whenever you do not need the index. `while` fits "keep trying until..." situations, such as polling.

> **Analogy:** `for...of` is walking down a row of mailboxes opening each one. `for` with a counter is the same walk where you also call out the box number. `while` is "keep knocking until someone answers", and if nobody ever answers you knock forever (an **infinite loop**, so always make sure something inside changes the condition).

Two controls: `break` leaves the loop now; `continue` skips to the next round. Inside a function, `return` also exits the loop.

```diagram
 index:   0       1       2       3
 item:  "pass"  "pass"  "FAIL"  "pass"
                           ^
              for...of + return i  -> stops here, answer: 2
```

{{exercise:s02-control-flow-loops}}

Your next case is a crash. Read the message: it names what was undefined and which line caused it.

{{exercise:s02-control-flow-off-by-one}}

> **Common mistake:** The **off-by-one error**: an array of length 3 has indexes 0, 1, 2. Looping with `i <= length` touches index 3, which does not exist.

## Boss challenge: flaky streaks

Teams track the longest run of consecutive passes to see how stable a suite is. Build it yourself; the hidden tests cover empty input, no passes, ties and a streak at the very end (a common place to forget the final tally).

{{exercise:s02-control-flow-boss}}

## Check yourself

> **Interview connection:** "When would you choose `switch` over `if/else`?"

- Answer: When you compare one value to several fixed options. Remember `break` or `return`, and a `default`.

"What is the difference between `for...of` and `for...in`?"

- Answer: `of` walks the values of a list such as an array. `in` walks the property names of an object. It is rarely what you want for arrays.

## What you just unlocked

You can branch and loop, exit early, and read an off-by-one crash. Next: packaging this logic into reusable functions.
