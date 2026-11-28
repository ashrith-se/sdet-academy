> **Mission:** By the end you can add useful log lines, stop a test on a line with a breakpoint, and choose between logs, breakpoints and browser developer tools.

**Time:** about 15 minutes. **Needs:** `s14-failure-reading`.

## Hook

A test fails with `Expected: 3, Received: 2`. The message tells you what is wrong. It does not tell you why.

Somewhere in your code a value changed on the way. You need to watch the value as it moves. You have three ways to watch: a log line, a breakpoint, and the browser developer tools.

**Honest note:** a breakpoint stops a program and shows it to you. VS Code and the browser tools run on your own computer. The academy cannot open them for you. So this lesson teaches them with pictures in text and with exercises about logs and choices. The exercises really run.

## Code you will see

| You will see | It means |
|---|---|
| `` `total is ${total}` `` | text with a value placed inside it |
| `JSON.stringify(x)` | turns a value into plain text you can print |
| `for (const price of prices) { ... }` | do the lines inside once for each item |
| `console.log('text')` | print a line in the terminal |

## Concept 1: log lines

A **log line** is a short line of text that your code prints while it runs. It works like a trail of bread crumbs. You read the trail after the run.

Compare two log lines. The first is weak. The second is useful.

```diagram
  weak:    console.log(total)
           -> 30

  useful:  console.log('after adding', price, 'total is', total)
           -> after adding 20 total is 30
```

A good log line has a **label** (what is this?) and a **value** (what does it hold?). Objects and lists need `JSON.stringify`. Without it they print as `[object Object]`.

Playwright adds two more helpers.

- `test.step('log in', async () => { ... })` groups lines of a test under a name. The name shows in the report and in the trace.
- `page.on('console', ...)` collects messages that the web page prints. You will use this in a later lesson.

> **Common mistake:** leaving 30 log lines in a finished test. Remove noisy logs. Never print passwords or tokens, even fake ones. Real ones in a log are a security problem.

In plain English: print the label and the value, then read the trail.

{{check:s14-logging-breakpoints-quiz:q1}}

{{exercise:s14-logging-breakpoints-log-label}}

## Debug mission

A function adds up prices and prints one log line for each item. The answer is wrong. The log shows you where.

{{exercise:s14-logging-breakpoints-log-debug}}

Root cause: the line `total = price` replaces the total. It should add to it: `total = total + price`. The log made this easy to see. After the second item the total went down to 20, not up to 30.

## Concept 2: breakpoints

A **breakpoint** is a mark on a line of code. When the program reaches the mark, it stops. Then you look at every value and move forward one line at a time.

In VS Code you click in the gap to the left of a line number. A red dot appears. The Playwright extension for VS Code can then run a test in debug mode. It stops on your dot.

```diagram
   11 |   const price = await getPrice();
 ● 12 |   total = total + price;      <- red dot: the run stops here
   13 |   console.log(total);

   Buttons while stopped:
   Continue   run until the next breakpoint
   Step over  run this line, stop on the next one
   Step into  go inside the function on this line
   Watch      type a name, see its value
```

You can also write the word `debugger;` on a line in your code. When a debugger is attached, the run stops there.

> **Analogy:** a breakpoint is a pause button on a video. You stop on the exact frame and look at everything on the screen.

Use a breakpoint when a log line is not enough. For example, use it when you do not know which value to print.

### What you would see in VS Code

**Honest note.** The academy cannot open VS Code. The list below only describes steps. You do them on your own computer, not here. The academy never ran them, so a button name can be a little different in your version of the extension. Labels such as "Debug Test" can change between versions.

1. In the **Testing** panel (the flask icon), find your test in the Test Explorer.
2. Open the test file. Click in the gap left of a line number. A **red dot** appears. That is the breakpoint.
3. Hold the mouse over the green triangle next to the test. Right-click it and choose **Debug Test**. A normal click on the triangle runs the test without stopping.
4. The run stops on the red dot. The line is highlighted. A small bar appears with the buttons Continue, Step over and Step into.
5. Look at the **Variables** panel. It shows the value of every name in your code at this moment.
6. Click Step over. The next line runs, and the run stops again. Click Continue to run until the next dot or until the end.

In plain English: a breakpoint stops the code so you can look around. Run with "Debug Test", not the plain green triangle.

{{check:s14-logging-breakpoints-quiz:q5}}

{{check:s14-logging-breakpoints-quiz:q2}}

## Concept 3: the browser developer tools

Every modern browser has **developer tools**. You open them with the F12 key in Chrome and Edge. Three tabs matter most for a tester.

| Tab | What you see | A tester uses it to |
|---|---|---|
| Elements | the HTML tree and CSS styles | check a locator, see if something is hidden or covered |
| Console | messages and errors the page printed | find a hidden error |
| Network | every request and its status | find a request with status 404 or 500 |

Playwright can run a test with a visible browser. Add `--headed` to the command. Then you can open the developer tools in that browser window and look at the page while the test runs.

Developer tools show the page. A breakpoint shows your test code. You often need both.

In plain English: developer tools show the page, a breakpoint shows your code.

{{check:s14-logging-breakpoints-quiz:q3}}

## Boss challenge

Five situations. Choose the tool that fits each one.

{{exercise:s14-logging-breakpoints-boss}}

## Check yourself

{{check:s14-logging-breakpoints-quiz:q4}}

> **Interview connection:** "How do you debug a failing test?" A strong answer names a path: "I read the message first. Then I add labelled logs or set a breakpoint. For page problems I look at the console and network tabs. For failures in a pipeline I open the trace." It shows you do not guess.

## What you just unlocked

You can follow a value through your code and look inside a page. Next you meet the Playwright Inspector and codegen. They give you more power than a plain breakpoint.
