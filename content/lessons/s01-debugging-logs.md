> **Mission:** By the end you can print values to find a bug, explain what the Node inspector is for, and name the category of an error.

## Hook: no error, but the wrong answer

Not every bug crashes. Sometimes a function quietly returns 6 when it should return 5. No red text, no clue. For these, you need to look inside the program while it works. There are two tools: printing values, and the inspector.

## Code you will see

| What it looks like | What it means |
|---|---|
| `console.log('total:', total)` | Print a label and a value |
| `let total = 0;` | Make a box called `total` that holds 0 |
| `total = total + n;` | Add `n` to the box |
| `// note` | A note for humans |

## Concept 1: print debugging

The simplest tool: print the value you are unsure about.

```js
export function checkout(prices) {
  let total = 0;
  for (const price of prices) {
    total = total + price;
    console.log('added', price, 'total is', total);
  }
  return total;
}
```

Calling `checkout([2, 3])` prints:

```
added 2 total is 2
added 3 total is 5
```

Now you can see every step. The first step that looks wrong is where the bug is.

> **Analogy:** It is like asking a student to show their work, not only the final answer. The mistake is easy to find in the steps.

Tips: print a label with the value, so you know which line it came from. And remove the extra prints once the bug is fixed.

{{exercise:s01-debugging-logs-print-total}}

**In plain English:** print values to see what the code really does.

{{check:s01-debugging-logs-quiz:q1}}

## Concept 2: the inspector

Printing is quick, but you have to edit the code each time. The **inspector** is Node's built-in debugger. It lets a tool pause the running program, look at all the variables, and move forward line by line.

Start it with a flag:

```
node --inspect-brk app.js
```

`--inspect-brk` starts the inspector and **breaks** (pauses) before the first line. Then a debugger connects. VS Code has one built in, and so does Chrome. A **breakpoint** is a place where you ask the debugger to pause.

> **Analogy:** Print debugging is leaving notes along a road. The inspector is a pause button, plus a magnifying glass for the whole scene.

You do not need to master it yet. For now, know that it exists, what the flag does, and what a breakpoint is.

{{exercise:s01-debugging-logs-inspector}}

{{check:s01-debugging-logs-quiz:q4}}

**In plain English:** the inspector pauses the program so you can look around.

## Concept 3: find the wrong step

Here is a function that prints its steps, so you can see the mistake. The total should be 5 and it is 6.

{{exercise:s01-debugging-logs-log-debug}}

> **Common mistake:** guessing and changing code before looking at the evidence. First print or inspect, then change one thing.

{{check:s01-debugging-logs-quiz:q3}}

## Boss challenge

Three scripts failed with three different errors. Name the category of each.

{{exercise:s01-debugging-logs-boss}}

## Check yourself

The quiz asks which error can appear before any code runs.

> **Interview connection:** "How do you debug a failing test?" A good answer: read the error, reproduce it, narrow it down with logging or a debugger, fix one thing, and run again. Mention that you check what you assumed against what the code really does.

## What you just unlocked

You finished Getting Started. You can use a computer's files, paths and processes, work in a terminal, understand the web, run Node and npm scripts, read JSON, and debug. Next stop: **JavaScript**, where you start writing code of your own.
