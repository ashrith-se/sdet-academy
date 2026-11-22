> **Mission:** By the end you can raise your own errors with `throw`, handle them with `try / catch / finally`, and decide when to catch an error.

A login helper receives garbage and returns `undefined`. Five steps later a different function explodes with "Cannot read properties of undefined", far from the real cause. Good code **fails loudly and early** with a clear message. This lesson is about errors as a tool, not an enemy: every error is a message telling you what went wrong.

## Concept 1: throwing errors

When code cannot continue sensibly, it **throws** an error. Execution stops at that line and jumps to the nearest `catch` up the call chain; if none exists the program crashes and prints the error.

```js
function requirePositive(n) {
  if (typeof n !== "number" || n <= 0) {
    throw new RangeError(`Expected a positive number, got ${n}`);
  }
  return n;
}
requirePositive(-3); // RangeError: Expected a positive number, got -3
```

An error is an object with a `name` (its type), a `message` and a `stack` (the trail of calls; next lesson). These are the built-in types you will meet:

- `Error` is the general type.
- `TypeError` means the wrong kind of value.
- `RangeError` means a number is out of range.
- `ReferenceError` means the name does not exist.
- `SyntaxError` means code or JSON text cannot be read.

> **Analogy:** Throwing is pulling the fire alarm. Work stops where you are standing and the alarm travels up through the building until someone (a `catch`) handles it. If nobody does, the building evacuates (the program crashes).

```diagram
 main()
  \-- runTest()
       \-- login()
            \-- requirePositive(-3)  throw!  ---+
            <-- no catch here, unwinds         |
       <-- no catch here, unwinds              |
  <-- catch in main handles it  <---------------+
```

Always throw `Error` objects (`throw new Error("...")`), never bare strings: only an `Error` carries a stack trace. Put useful facts in the message: what was expected and what was received.

{{exercise:s02-errors-throwing}}

## Concept 2: try, catch and finally

```js
try {
  const data = JSON.parse(text);     // might throw
  use(data);
} catch (error) {                    // runs only if the try block threw
  console.log("Could not read:", error.message);
} finally {
  cleanUp();                         // ALWAYS runs: success, error, or even return
}
```

`catch (error)` receives the thrown value. `finally` is the place for cleanup you must never skip: closing a file, releasing a lock, logging "done". In test code, think "deleting the temp data even if the assertion failed".

> **Analogy:** `try` is walking a tightrope, `catch` is the net below, `finally` is the bow at the end that you take whether you fell or not.

```diagram
 try block ----- no error ------> finally --> continue
     |
     +-- error --> catch block --> finally --> continue
                   (if no catch: finally, then error keeps travelling up)
```

Catching is not always right. Catch an error only when you can do something useful: recover, retry, or add context. If you cannot, let it travel up. An **empty catch** (swallowing the error) is the worst option, because the failure disappears and you debug blind. If you catch, then rethrow with context: `throw new Error("Could not load config", { cause: error })`. The `cause` keeps the original error attached.

{{exercise:s02-errors-catching}}

{{check:s02-errors-quiz:q2}}

## Concept 3: your own error types

For errors your code expects (bad input, missing item) it helps to have a named type, so callers can react differently to different problems. A custom error is a class that `extends Error`. Classes get a full lesson later, so for now copy this recipe:

```js
class ValidationError extends Error {
  constructor(message, field) {
    super(message);          // runs Error's constructor
    this.name = "ValidationError";
    this.field = field;      // extra detail for the caller
  }
}
try { validate(form); }
catch (e) {
  if (e instanceof ValidationError) showFieldError(e.field);
  else throw e;              // not ours: let it travel on
}
```

`instanceof` checks "is this error of that type (or a child type)?". The last line is an important habit: **handle what you understand, rethrow the rest.**

{{exercise:s02-errors-custom}}

Now a mystery where an error was caught and hidden:

{{exercise:s02-errors-swallowed}}

> **Common mistake:** `catch (e) { console.log("failed"); }` and carrying on. The program now continues with missing data, and the real error is gone. Either handle it properly or rethrow.

## Boss challenge: retry with honest errors

Build a retry helper. It tries a function a limited number of times. When all attempts are used, it fails with a clear error. The hidden tests check bad input, non-Error throws and which attempt succeeds.

{{exercise:s02-errors-boss}}

## Check yourself

> **Interview connection:** "What does `finally` do and when does it run?"

- Answer: It always runs after `try` and `catch`, even when the block returned or threw. Use it for cleanup.

"When should you catch an error?"

- Answer: When you can recover, or when you can add more detail. Otherwise let it pass up to the caller. Never ignore an error silently.

## What you just unlocked

You can fail loudly, handle failure on purpose and design error types. Next: reading the stack trace that comes with every error, and a detective's toolkit for debugging.
