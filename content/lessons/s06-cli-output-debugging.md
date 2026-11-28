> **Mission:** By the end you can read a test run, explain the exit code, and choose the right tool when a test fails.

**Time:** about 18 minutes. **Needs:** `s06-cli-running`.

**What is real here.** The run exercise in this lesson starts a real browser and shows you the real output. The editor tools (VS Code and the Inspector) are explained with words, because the academy cannot open them for you.

## Hook

A test fails in the pipeline at 2 a.m. You see a wall of red text. Where do you look first?

This lesson gives you a simple reading order. Then you learn the tools that show you what the browser did.

## Code you will see

| You will see | It means |
|---|---|
| `0` or `1` | a number: the exit code |
| `'npx playwright ...'` | a command, written as text |
| `Expected` / `Received` | what the test wanted, and what the page had |

## Concept 1: read the output

Here is a run with one failure. It is shortened.

```text
Running 3 tests using 1 worker

  ok  1 [chromium] > tests/login.spec.js:4:5 > login works (1.2s)
  ok  2 [chromium] > tests/shop.spec.js:3:5 > search shows results (1.9s)
  X   3 [chromium] > tests/cart.spec.js:6:5 > adds an item (5.3s)

  1) [chromium] > tests/cart.spec.js:6:5 > adds an item
     Error: expect(locator).toHaveText(expected)
     Expected string: "1"
     Received string: "2"

  1 failed
    [chromium] > tests/cart.spec.js:6:5 > adds an item
  2 passed (9.0s)
```

Read it in this order:

1. The last lines: how many passed and failed.
2. The failed test name and its file and line (`cart.spec.js:6`).
3. The message. `Expected` is what your check asked for. `Received` is what the page had.

In plain English: start at the summary, then the test name, then Expected and Received.

{{exercise:s06-cli-output-debugging-read}}

## Concept 2: exit codes

When a program ends, it gives a number to the system. This is the **exit code**. Other tools, such as a CI pipeline, look at this number and not at the text.

| Situation | Exit code |
|---|---|
| every test passed | 0 |
| at least one test failed | 1 |
| no tests were found | 1 |
| a test failed, then passed on a retry | 0 (it is reported as "flaky") |

Zero means success. Anything else means a problem. A flaky test passes only after a retry. The run still succeeds, but the report warns you. You can make flaky tests fail the run with `--fail-on-flaky-tests`.

> **Common mistake:** thinking that the exit code counts failures. It does not. It is `1` for "something failed".

In plain English: exit code 0 is green. Exit code 1 is red.

{{check:s06-cli-output-debugging-quiz:q1}}

{{check:s06-cli-output-debugging-quiz:q2}}

{{check:s06-cli-output-debugging-quiz:q3}}

## Debug mission

This test fails. It runs in a real browser, and the result panel shows the real exit code. Read the output and fix the test.

{{exercise:s06-cli-output-debugging-debug}}

{{check:s06-cli-output-debugging-quiz:q4}}

## Concept 3: tools for when you need to see more

| Tool | How to start it | What it gives you |
|---|---|---|
| HTML report | `npx playwright show-report` | a web page with every test, its steps and errors |
| Inspector | `npx playwright test tests/login.spec.js --debug` | a window where you step through the test one action at a time |
| UI mode | `npx playwright test --ui` | a window to run tests and replay each step |
| Trace | `npx playwright test --trace on`, then `npx playwright show-trace <file>` | a recording with a picture after each step |
| Rerun failures | `npx playwright test --last-failed` | runs only the tests that failed last time |

You can also stop a test at one line by writing `await page.pause();`. The Inspector opens there.

**VS Code** has an extension named "Playwright Test for VS Code". It shows a green triangle next to each test. You click it to run that test, and you can tick "Show browser" to watch. You can also set a red dot (a breakpoint) on a line and step through the test. The academy cannot open VS Code for you, so try this on your own machine when you set up.

### What you would see in VS Code

**Honest note.** The academy cannot open VS Code. The list below only describes steps. You do them on your own computer, not here. The academy never ran them, so a button name can be a little different in your version of the extension. If your organization limits installs, ask before you add the extension.

1. Open the Extensions panel (Ctrl+Shift+X). Search for "Playwright Test for VS Code". Install the one from Microsoft.
2. Open your project folder. Click the **Testing** icon in the left bar. It looks like a small flask. The **Test Explorer** opens. It lists your test files and the tests inside them.
3. Hold the mouse over a test. A green triangle appears. It is also in the gap next to the line of the test in the editor. Click it to run that test. This is the "Run Test" button.
4. After the run, each test has a green tick or a red cross. Click a red one to read the error.
5. Tick **Show browser** in the Testing panel. The next run opens a real browser window that you can watch.
6. Click in the gap to the left of a line number. A red dot appears. This is a breakpoint. Run the test with the debug option, and it stops on the dot. You can then step line by line.

The same run is available in the terminal with `npx playwright test`. The extension only gives you buttons for it.

In plain English: use the report for the big picture, the Inspector to step, and the trace to replay a failure later. VS Code gives you buttons for the same jobs.

{{check:s06-cli-output-debugging-quiz:q8}}

{{check:s06-cli-output-debugging-quiz:q5}}

{{check:s06-cli-output-debugging-quiz:q6}}

{{check:s06-cli-output-debugging-quiz:q7}}

## Mini boss

Write the exit codes and two commands from the table.

{{exercise:s06-cli-output-debugging-boss}}

> **Interview connection:** "A test fails only in CI. What do you do?" A good answer: read the error first, download the trace or report from the CI run, open it with the trace viewer, and compare screenshots. Mention headless mode, timing and data as common causes.

## What you just unlocked

You can read a run, explain exit codes, and pick a debugging tool. Stage 6 is complete. Next you will meet locators in depth: CSS, XPath, chaining and strictness.
