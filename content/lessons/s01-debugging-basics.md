> **Mission:** By the end you can read the first line of an error, find the line number in a stack trace, and name the common kinds of error.

## Hook: the wall of red text

Your script crashes and the screen fills with red. Most beginners freeze, or close the window. But that red text is a **letter from the computer**, written to help you. It says what went wrong and where. In this lesson you learn to read that letter in about ten seconds.

## Code you will see

| What it looks like | What it means |
|---|---|
| `price * 2` | Take `price` and multiply it by 2 |
| `return x;` | "The answer of this function is x" |
| `user.profile.name` | From `user` take `profile`, then `name` |
| `// note` | A note for humans |

## Concept 1: how an error message is built

Here is a real error, produced by a small script:

```
C:\project\app.js:3
  return prise * 2;
  ^

ReferenceError: prise is not defined
    at double (C:\project\app.js:3:3)
    at Object.<anonymous> (C:\project\app.js:5:13)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)
```

Read it in this order:

1. **The first lines**: the file and line that crashed (`app.js:3`) and an arrow to the place.
2. **The error line**: the type and the message. Here the type is `ReferenceError` and the message is `prise is not defined`.
3. **The stack trace**: the lines starting with `at`. They list which function was running, newest first. The first `at` line is usually yours. Lines that mention `node:internal` are Node's own and you can ignore them.

Each `at` line ends with `file:line:column`. The first number is the **line**, the second is the **column** (the position in the line).

> **Analogy:** A stack trace is a trail of footprints. The last footprint is where the crash happened. The earlier ones show the road that led there.

{{exercise:s01-debugging-basics-line-number}}

**In plain English:** read the error line first, then the first `at` line that is in your own file.

{{check:s01-debugging-basics-quiz:q4}}

## Concept 2: common kinds of error

| Error | Usual meaning | First thing to check |
|---|---|---|
| `SyntaxError` | The code is not valid. Nothing runs at all | A missing bracket, quote or comma, on or just above the named line |
| `ReferenceError: x is not defined` | A name does not exist | Spelling. Was it created before use? |
| `TypeError: Cannot read properties of undefined` | You used `.something` on a missing value | Is the thing before the dot really there? |
| `Error: ENOENT` | A file or folder was not found | The path and the working directory |

> **Analogy:** The error type is the colour of a warning light. Red engine, yellow fuel. The colour tells you which part of the car to check first.

Find the type in this one.

{{exercise:s01-debugging-basics-error-type}}

{{check:s01-debugging-basics-quiz:q2}}

**In plain English:** the type tells you where to look first.

## Concept 3: from message to fix

Work like a detective:

1. Read the first line of the error.
2. Find the first `at` line from your own file, and open that line.
3. Compare the spelling of names with their source.
4. Change one thing. Run again. Read the new message.

Many "new" errors after a fix are a sign of progress. The code got further before it crashed.

> **Common mistake:** changing five things at once. Then you cannot tell which change helped.

A first mystery:

{{exercise:s01-debugging-basics-trace-debug}}

{{check:s01-debugging-basics-quiz:q3}}

## Boss challenge

A `TypeError` says it cannot read `name` of `undefined`. Find the small spelling difference that causes it.

{{exercise:s01-debugging-basics-boss}}

## Check yourself

The quiz covers SyntaxError, ENOENT and the line numbers in a trace.

> **Interview connection:** "A test fails with TypeError: Cannot read properties of undefined. How do you start?" A good answer: I read the message. I find the first stack line in my own code. I check what is undefined and why (a wrong key, data that did not load, a missing await). I fix one thing at a time.

## What you just unlocked

You can read an error, name its type and find its line. Next: **debugging with logs and the inspector**, for the bugs that do not crash at all.
