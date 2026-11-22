> **Mission:** By the end you can explain why some code has to wait, use `await` to wait for an answer, and describe what a local server is.

## Hook: the test that started too early

Dana's test run prints `ECONNREFUSED 127.0.0.1:4320` on the very first line. The server IS starting. But the tests began half a second too soon, before the server listened. The cure is to wait until the server is ready. To understand how, you need one idea: some things take time.

## Code you will see

| What it looks like | What it means |
|---|---|
| `await something` | "Wait here until the answer is ready" |
| `async function f() { ... }` | A function that is allowed to wait |
| `fetch(url)` | "Ask this address for something" (takes time) |
| `// note` | A note for humans |

## Concept 1: things that take time

Some operations are slow: reading a big file, asking a server, waiting a second. Node does not stand still while it waits. It starts the slow job, carries on with other work, and comes back when the answer is ready.

> **Analogy:** One waiter serves twenty tables. He takes an order, gives it to the kitchen, and serves other tables while the dish cooks. He does not stare at the kitchen door.

```diagram
 time ->
 A ........ start slow job ........ C ........ B (answer arrives)
                 |                              ^
                 `-- Node does other work ------'

 console.log('A');
 setTimeout(() => console.log('B'), 0);   // later
 console.log('C');
 prints:  A  C  B
```

This is called **asynchronous** (async) code: it does not run strictly line by line.

{{exercise:s01-node-async-order}}

**In plain English:** slow jobs are set aside and finished later, so the order of the output can surprise you.

{{check:s01-node-async-quiz:q1}}

## Concept 2: promises and await

A slow job gives you a **promise**: a ticket for an answer that is not ready yet. A promise is waiting, then done (with a value), or failed (with an error).

`await` means "wait here until the ticket turns into the real answer". It only works inside a function marked `async`.

```js
async function getStatus(url) {
  const response = await fetch(url);   // wait for the real answer
  return response.status;
}
```

> **Analogy:** You order a coffee and get a buzzer. The buzzer is the promise. `await` is waiting until it buzzes, and then picking up the coffee.

> **Common mistake:** forgetting `await`. Then you hold the buzzer, not the coffee. You get `undefined` or `Promise { <pending> }`. In Playwright a missing `await` makes tests flaky, because the next line runs before the browser has finished.

Here is a mystery. It talks to the real practice app on your computer.

{{exercise:s01-node-async-await-debug}}

**In plain English:** `await` waits for the real answer instead of the ticket.

{{check:s01-node-async-quiz:q3}}

## Concept 3: local servers and how tools use them

A **server** is a program that keeps running. It listens on a port and answers requests. Node can make one in a few lines:

```js
import http from 'node:http';

const server = http.createServer((request, response) => {
  response.end('hello from ' + request.url);
});

server.listen(0, '127.0.0.1');   // port 0 = pick any free port
```

Asking it for `/demo` gives `hello from /demo`. The address `127.0.0.1` keeps the server private to your computer. While a server listens, the process stays alive, which is why a terminal looks "stuck": stop it with Ctrl+C.

The academy's practice app is exactly such a server. A test run follows this chain:

```diagram
 npm test
    |
    v
 Node starts the test runner
    |  1. starts the server
    |  2. WAITS until the server answers   <- the step that bites
    |  3. runs your tests
    |  4. closes everything
    v
 exit code 0 (all passed) or non-zero (something failed)
```

Step 2 is Dana's problem. The waiting code is already written below. It knocks on the server again and again. You only decide how many times.

{{exercise:s01-node-async-wait-for-server}}

{{check:s01-node-async-quiz:q5}}

**In plain English:** a server waits for requests. Tests must wait for the server.

## Boss challenge

A tiny server is ready, but its greeting is wrong. Fix the one value, and the check calls the server for real.

{{exercise:s01-node-async-boss}}

## Check yourself

The quiz repeats the order puzzle with new words, and asks which address a local test server should use.

> **Interview connection:** "How do you avoid flaky tests caused by timing?" A good answer: wait for a real signal, such as a server answering or an element appearing, instead of waiting a fixed time. Always `await` async calls.

## What you just unlocked

You know why waiting exists, how `await` works, and what a local server is. Next: **JSON**, the format that servers and config files use to talk.
