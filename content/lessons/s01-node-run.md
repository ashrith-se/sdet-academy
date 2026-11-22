> **Mission:** By the end you can explain what Node.js is, check its version, and run a small script and read what it prints.

## Hook: the code that worked in the browser but not here

Lee copies a one-line helper from a web tutorial: `console.log(document.title)`. In the browser it prints the page title. In a terminal, `node helper.js` crashes with `ReferenceError: document is not defined`. Is JavaScript broken? No. Lee ran the same language in a different **place**. The place decides which tools are available.

From this lesson on, the **Run** button in the academy does something real. It starts a genuine Node process on your computer, runs your code, and checks the result.

## Code you will see

JavaScript is a language for giving instructions. You do not need to learn it yet, only to recognise four things:

| What it looks like | What it means |
|---|---|
| `console.log('Hi');` | "Print Hi on the screen." The `;` ends the instruction |
| `'Hi'` (quote marks) | Text |
| `24` (no quotes) | A number |
| `[ 'a', 'b' ]` | A list. Item 0 is `'a'`, item 1 is `'b'`. Counting starts at 0 |

## Concept 1: what Node.js is

**JavaScript** is a programming language: a set of rules for writing instructions. A language alone does nothing. Something has to read it and carry it out. That something is a **runtime**.

- In a **browser**, JavaScript runs with page tools: `document`, `window`, clicks.
- In **Node.js**, the same JavaScript runs with computer tools: files, folders, networks and processes.

> **Analogy:** JavaScript is a recipe language. A browser is a kitchen with a pizza oven. Node is a kitchen with a workshop. A recipe that says "use the pizza oven" fails in the workshop.

```diagram
        your JavaScript code
          /              \
   +------v-----+   +-----v------------+
   |  Browser   |   |     Node.js      |
   |  document, |   |  files, paths,   |
   |  window    |   |  network, process|
   +------------+   +------------------+
```

**Why Playwright needs Node.** Playwright is a Node program. Your test file is JavaScript (or TypeScript) that Node runs. Playwright, inside Node, controls a real browser from outside.

> **Try it on your computer:** open a terminal and type `node --version`. You should see something like `v24.22.1`. The three numbers are major, minor and patch.

{{exercise:s01-node-run-version}}

**In plain English:** Node runs JavaScript on your computer. Browsers run it inside pages.

{{check:s01-node-run-quiz:q1}}

## Concept 2: run a file and read the output

A script is a text file with instructions. Make a file called `hello.js` with one line:

```js
console.log('Hello from Node');
```

Run it from a terminal in the same folder:

```
node hello.js
```

You see:

```
Hello from Node
```

`node` is the command. `hello.js` is the argument: the file to run. `console.log` writes to stdout, as you learned.

Now you try. The check below runs your script for real and reads what it printed.

{{exercise:s01-node-run-hello}}

> **Common mistake:** copying browser-only code such as `document` or `alert` into a Node script. When you see "X is not defined", ask: "Which world is my code running in?"

Here is Lee's mystery.

{{exercise:s01-node-run-document-debug}}

**In plain English:** `node file.js` runs the file, and `console.log` shows its words.

{{check:s01-node-run-quiz:q3}}

## Concept 3: arguments, errors and how Node runs tools

**Arguments.** A script can read the words you type after its name. They arrive in a list called `process.argv`. For `node greet.js Sam`, the list is:

```
item 0: node          (the program)
item 1: greet.js      (the script)
item 2: Sam           (your first extra word)
```

**Errors.** If a script crashes, Node prints the error and a **stack trace** (the chain of steps that led to the crash) on stderr. Then it exits with a non-zero code, usually 1. You will practise reading these in the debugging lessons.

**Tools are Node scripts too.** When you type `npx playwright test`, a Node script starts, reads your words from that same list, runs your tests and sets an exit code. Almost every tool in this course works like this.

> **Analogy:** Node is a power socket. Every tool you plug in, from test runners to servers, takes its power from it.

{{check:s01-node-run-quiz:q5}}

**In plain English:** a script reads the words after its name, and tools are scripts too.

## Boss challenge

Pretend you typed `node greet.js Sam`. Fill in the list that Node would build, and the greeting appears.

{{exercise:s01-node-run-boss}}

## Check yourself

The quiz asks why Playwright needs Node, and what exit code an uncaught error gives.

> **Interview connection:** "What is the difference between JavaScript and Node.js?" A good answer: JavaScript is the language. Node.js is a runtime that runs it outside the browser, with access to files, processes and the network. Playwright tests run on Node.

## What you just unlocked

You can say what Node is, read its version, run a file and see what it prints. Next: **built-in modules**, ready-made tools that come with Node for working with files and paths.
