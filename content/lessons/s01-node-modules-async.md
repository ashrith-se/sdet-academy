> **Mission:** By the end you can use Node's built-in modules for paths and files, write and read simple asynchronous code with `async/await`, explain what a local server is, and describe how Node runs tools and test commands.

## Hook: the test that started too early

Dana's test run prints `ECONNREFUSED 127.0.0.1:4320` on the very first line. The server *is* starting, but the tests began one second too soon: the server was not listening yet. The cure is to wait for readiness, and to do that you must understand **asynchronous** code: things that take time, and how Node waits for them without freezing.

## Concept 1: built-in modules, files and paths

Node comes with a toolbox of **built-in modules**. You load them with `import` and the `node:` prefix:

| Module | What it is for | Example |
|---|---|---|
| `node:path` | build and take apart file paths | `path.join('a', 'b.txt')` |
| `node:fs` / `node:fs/promises` | read, write, list files | `await readFile('a.txt', 'utf8')` |
| `node:os` | facts about the computer | `os.platform()` |
| `node:http` | create and call HTTP servers | `http.createServer(...)` |
| `node:assert`, `node:test` | assertions and a test runner | what the academy's hidden checks use |

> **Analogy:** The built-in modules are the tools in the workshop that came with the kitchen: you don't buy them (npm), you just open the drawer.

Packages from npm are different: they are installed into `node_modules` and imported by name without `node:`. You study them in the next lessons.

Files: `fs` reads text with `await readFile(path, 'utf8')`. Remember the working directory: a relative path is relative to where Node was **started**. For a path anchored to the current file use `import.meta.dirname`.

```js
import path from 'node:path';
const p = path.parse('src/tests/login.spec.ts');
console.log(p.name, p.ext);
```
Output: `login.spec .ts`

{{exercise:s01-node-modules-async-path}}

Now read a real file:

{{exercise:s01-node-modules-async-lines}}

> **Common mistake:** Running a script from another folder and getting `ENOENT: no such file or directory`. `ENOENT` is the code for "error, no entry": the path is wrong relative to the cwd.

## Concept 2: async operations

Some operations are slow: reading a file, asking a server, waiting a second. Node does **not** stand still while they finish. It starts the operation, moves on, and comes back when the answer is ready.

> **Analogy:** One waiter serves twenty tables. He takes an order (starts the operation), hands it to the kitchen, and serves other tables rather than staring at the kitchen door. When a dish is ready (the Promise resolves), he picks it up. He never blocks, but he also does one thing at a time.

A **Promise** is the ticket for a future result. It is *pending*, then *fulfilled* (a value) or *rejected* (an error). `async`/`await` lets you write it as if it were in order:

```js
async function main() {
  const text = await readFile('notes.txt', 'utf8');   // wait for the ticket
  console.log(text.length);
}
main();
```

Rules: `await` only works inside an `async` function (or at the top level of an ES module); every async function returns a Promise; a rejected Promise becomes a thrown error you can `try/catch`.

```diagram
 time -->
 code:    A ......... start slow thing .... C (runs now!) ........ B (result arrives)
                          |                                         ^
                          `--- Node does other work meanwhile ------'
 console.log("A"); setTimeout(() => console.log("B"), 0); console.log("C");   prints A C B
```

{{check:s01-node-modules-async-quiz:q2}}

{{check:s01-node-modules-async-quiz:q3}}

{{exercise:s01-node-modules-async-delay}}

Next, a detective case with a very common bug: a missing `await`, here against the real practice app.

{{exercise:s01-node-modules-async-await-debug}}

> **Common mistake:** Forgetting `await` gives you `Promise { <pending> }` or errors like `res.json is not a function`. In Playwright, a missing `await` makes tests flaky, because the next line runs before the browser finished the previous action.

## Concept 3: what a local server is, and how Node runs tools

A **server** is a program that keeps running, **listens** on a port and answers requests. Node can create one in a few lines:

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.end('hello from ' + req.url);
});

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  const reply = await fetch('http://127.0.0.1:' + port + '/demo');
  console.log(await reply.text());
  server.close();
});
```

Output: `hello from /demo`. Port `0` means "pick any free port". The address `127.0.0.1` keeps the server private to your computer. `server.close()` is important: while a server listens, the process stays alive, which is why an unclosed server makes a terminal look "stuck" (stop it with Ctrl+C).

The academy's practice app is exactly such a server. Every end-to-end test run follows the same chain:

```diagram
 npm test
    |  npm reads package.json "scripts.test"
    v
 node / npx playwright test      <- a Node process (the runner)
    |  1. starts the server(s)  (a local server on a port)
    |  2. WAITS until the server answers
    |  3. runs your test files (more Node code)
    |  4. closes everything
    v
 exit code 0 (all passed) or 1 (something failed)  -> terminal / CI
```

Step 2 is the one that bites. Write it yourself:

{{exercise:s01-node-modules-async-boss}}

{{check:s01-node-modules-async-quiz:q5}}

## Check yourself

Questions about the event loop, async functions and the chain from `npm test` to the exit code.

## Interview connection

> **Interview connection:** "How does Playwright know when the server is ready, and what goes wrong if you do not wait?" A good answer: the config can start the web server and poll a URL until it answers (Playwright's `webServer` option), tests must not start before readiness, fixed `sleep`s are fragile, a health endpoint is a clean signal, and failures show up as `ECONNREFUSED`. Bonus: explain `async/await` and why a missing `await` creates flaky tests.

## What you just unlocked

You can use `node:path` and `node:fs`, reason about Promises and `await`, run a server and wait for it. Next: **npm**, the package manager that brings other people's code (such as Playwright) into your project.
