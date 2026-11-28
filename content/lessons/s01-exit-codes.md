> **Mission:** By the end you can say what an exit code is. You can name the code for success and for failure. You can explain why test tools and build servers depend on it.

## Hook: the green build that was really broken

A build server runs the team's tests every night. Last Friday it showed a green tick, but three tests had failed. The script printed "FAILED" on the screen, but a server cannot read the screen. It reads one number. That number said "success". This lesson is about that number.

**How this lesson is practised:** the academy does not let your code start other programs. So you will not run a real command here. You will write the small function that decides the number. The "Try it on your computer" boxes show the real thing in your own terminal.

## Code you will see

| What it looks like | What it means |
|---|---|
| `return 0;` | Give back the number 0 |
| `if (failedCount > 0) { ... }` | Do the part in braces only when the question is true |
| `'passed'` (quotes) | Text |
| `// note` | A note for humans |

## Concept 1: every program ends with a number

When a program stops, it hands one number back to whoever started it. That number is the **exit code**.

- `0` means "all went well".
- Any other number means "something went wrong". Most tools use `1`.

Make a file `ok.js` with one line:

```js
console.log('ok');
```

Run it, then ask the terminal for the last exit code:

```
node ok.js
ok
echo $?
0
```

In Git Bash, `echo $?` prints the last exit code. In PowerShell, type `$LASTEXITCODE`. In the old Windows prompt, type `echo %ERRORLEVEL%`.

Now a file `boom.js` with `throw new Error('boom')`. Node prints the error, and the exit code is `1`:

```
node boom.js
Error: boom
echo $?
1
```

> **Analogy:** An exit code is the thumbs-up or thumbs-down a teacher gives when you hand in homework. The text on the page can be long. The server only looks at the thumb.

> **Try it on your computer:** make the two files above. Run each one, then read the exit code with the command for your terminal.

**In plain English:** exit code 0 means success. Any other number means failure.

{{check:s01-exit-codes-quiz:q1}}

## Concept 2: set the code with process.exitCode or process.exit

Your own script can choose its exit code. Node has an object called `process`. It stands for the program that is running now. It has two ways to set the code.

**`process.exitCode`** stores a number. The program keeps running to the end, then stops with that number:

```js
console.log('A');
process.exitCode = 3;
console.log('B');
```

```
A
B
```

The exit code is `3`. Both lines ran.

**`process.exit(2)`** stops the program at once. Lines after it never run:

```js
console.log('A');
process.exit(2);
console.log('B');
```

```
A
```

The exit code is `2`. The word `B` is never printed.

Prefer `process.exitCode`. It lets the program finish its cleanup first. Use `process.exit` only when you must stop right now.

> **Common mistake:** printing "FAILED" and then finishing without setting an exit code. The text is for people. The build server still sees `0`, which means success.

**In plain English:** `process.exitCode = 1` says "end with failure, but finish first". `process.exit(1)` says "stop now".

{{check:s01-exit-codes-quiz:q2}}

## Concept 3: why test tools and build servers depend on it

A **build server** (also called **CI**, for continuous integration) runs your tests on a machine without a person watching. It cannot read your eyes. It reads the exit code.

```diagram
  your test tool          build server
  ---------------         -----------------
  all tests pass   --->   exit 0  --->  green tick
  3 tests fail     --->   exit 1  --->  red cross, stop
```

Playwright works this way. It ends with `0` when all tests pass. It ends with a non-zero number when a test fails. The build server then marks the run as failed.

This is also how the academy decides your result. Pass or fail comes from the real exit code of the real process. It never comes from the words printed on the screen.

So a script that runs tests must end with the right code. Here is the idea as a small function. It gets the number of failed tests and gives back the exit code:

```js
function exitCodeFor(failedCount) {
  if (failedCount === 0) return 0;
  return 1;
}
```

```
exitCodeFor(0)  ->  0
exitCodeFor(3)  ->  1
```

The first exercise gives you a version with a mistake. Find it and fix it.

{{exercise:s01-exit-codes-inverted}}

**In plain English:** a build server reads the exit code, not the text. Pass means 0. Fail means non-zero.

{{check:s01-exit-codes-quiz:q3}}

## Boss challenge: map outcomes to codes

A tool has four outcomes. Each gets its own number, so that a person reading the build log can find the cause. Fill in the table. An unknown outcome must never look like success.

{{exercise:s01-exit-codes-boss}}

{{check:s01-exit-codes-quiz:q4}}

> **Interview connection:** "How does a CI pipeline know that your tests failed?" A good answer: the test command ends with a non-zero exit code. The pipeline reads that code and marks the step as failed. It does not read the printed text.

## What you just unlocked

You can explain exit codes, set them with `process.exitCode`, and say why a build server trusts them. Next, you will use **values and variables** to write more of your own JavaScript.
