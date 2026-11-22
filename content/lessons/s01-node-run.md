> **Mission:** By the end you can explain what Node.js is and why Playwright needs it, check the installed version, run a JavaScript file, and predict its output, error and exit code.

## Hook: the code that ran in the browser but not in the terminal

Lee copies a nice helper from a web tutorial: `console.log(document.title)`. In the browser console it works. In a file run with `node helper.js` it explodes with `ReferenceError: document is not defined`. Is JavaScript broken? No: Lee ran the same *language* in a different *place*, and the place decides which tools are available. Understanding "where does my code run?" is the foundation of everything in the test automation world.

From this stage on, the **Run** button in the academy does something real: it starts a genuine Node.js process on your computer, runs your code against hidden checks, and reports the real exit code.

## Concept 1: JavaScript, Node.js and runtimes

**JavaScript** is a programming language: a set of rules for writing instructions. A language alone does nothing; something must read and execute it. That something is a **runtime**: an engine plus the "extras" around it.

- In a **browser**, the engine runs JavaScript with extras for pages: `window`, `document`, `fetch`, clicks.
- In **Node.js**, the *same engine* (Google's V8) runs JavaScript with extras for your computer: files (`node:fs`), paths, processes, networking, command-line arguments.

> **Analogy:** JavaScript is a recipe language. A browser is a kitchen with a pizza oven (page tools); Node is a kitchen with a workshop (files and processes). Same recipe language, different equipment, so a recipe that says "use the pizza oven" fails in the workshop.

```diagram
        your JavaScript code
        /                  \
  +-----v------+       +----v--------------+
  |  Browser   |       |     Node.js       |
  |  engine +  |       |  engine (V8) +    |
  |  window,   |       |  process, files,  |
  |  document  |       |  paths, network   |
  +------------+       +-------------------+
```

**Why does Playwright use Node?** Playwright is a Node program. Your test file is JavaScript (or TypeScript) that Node executes; Playwright's library inside Node drives a real browser from outside. Node is also what runs `npm` scripts, build tools and servers. So Node.js is the engine of your whole tool chain.

Check it is there, in any terminal (this is read-only and safe):

```
node --version
v24.22.1
```

The numbers are *major.minor.patch*. Tools state a minimum ("Node 20 or newer").

{{exercise:s01-node-run-version}}

{{exercise:s01-node-run-where}}

> **Common mistake:** Copying browser-only code (`document`, `window`, `alert`) into a Node script, or Node-only code (`fs`) into browser code. When you see "X is not defined", ask: *which world am I in?*

{{exercise:s01-node-run-document-debug}}

{{check:s01-node-run-quiz:q1}}

## Concept 2: running a file, output, errors and exit codes

Create a file `hello.js` (in your project folder) with:

```js
console.log('Hello from Node');
console.log(2 + 3);
```

Run it from a terminal in that folder: `node hello.js`. Output:

```
Hello from Node
5
```

`node` is the command, `hello.js` the argument (a path relative to your working directory, as you learned). You can try small snippets without a file: `node -p "2 + 3"` prints `5`.

Things to know:

- `console.log(...)` writes to **stdout**; `console.error(...)` writes to **stderr**.
- Text and numbers: `"Hi " + 2 + 3` gives `Hi 23` (text wins). Predict before you run, then check.
- **Errors:** when code throws an error nobody catches, Node prints the error, the **stack trace** (the chain of calls that led there) on stderr and exits with code **1**.
- **Exit:** a script ends when there is nothing left to do (code 0). You can set the code yourself: `process.exitCode = 2` (finish normally, with that code) or `process.exit(2)` (stop right now).

Try the classic mistake. With `"type": "module"` in `package.json` (as in the academy and most new projects), a file using `require('node:fs')` fails with:

```
ReferenceError: require is not defined in ES module scope, you can use import instead
```

Node has two **module systems**: CommonJS (`require`) and ES modules (`import`). Write `import fs from 'node:fs';` in ES module files.

{{check:s01-node-run-quiz:q3}}

{{check:s01-node-run-quiz:q4}}

## Concept 3: arguments, `process` and "how Node runs tools"

Your script receives its command line in `process.argv`, an array: `[node program, your script, ...your arguments]`. For `node tool.js --name=Sam -v file.txt` that is five entries. Test runners and CLIs (command-line tools) are just Node scripts that parse exactly this array. When you type `npx playwright test --headed`, a Node script starts, reads `--headed` from `process.argv` and decides what to do; at the end it sets the exit code to 0 or 1, and your terminal or CI reads that.

```diagram
 npm test  --->  npm starts  node  ----> runner script (Node)
                                              |
                  reads process.argv ---------+
                  runs your test files
                  process.exitCode = 0 or 1  ---> terminal / CI decides
```

Build your own small version of that parser:

{{exercise:s01-node-run-boss}}

> **Common mistake:** Forgetting that every argument arrives as a **string**. `--port=4320` gives `"4320"`; use `Number(...)`.

## Check yourself

Predict-the-output and "which world" questions, plus a version scenario.

## Interview connection

> **Interview connection:** "What is the difference between Node.js and a browser's JavaScript, and why does an SDET care?" A good answer: same language and engine, different runtime APIs. Playwright test code runs in Node (full access to files, environment variables, network), while code passed to `page.evaluate` runs inside the browser page (access to `document`, not to your files). Knowing which side a line runs on explains many beginner errors.

## What you just unlocked

You can explain what Node.js is, check versions, run files, read exit codes and parse arguments. Next: Node's built-in modules, async code and what a local server is.
