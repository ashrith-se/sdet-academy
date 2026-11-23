> **Mission:** By the end you can open the Playwright Inspector, record a test with codegen, and explain what a recording cannot do for you.

**Time:** about 15 minutes. **Needs:** `s14-logging-breakpoints`.

## Hook

A test clicks a button, and nothing happens. The error says the element was not found. You look at the code for ten minutes. The code looks fine.

What you really want is to stop the test, look at the real page, and try locators by hand. The Playwright Inspector does exactly that.

**Honest note:** the Inspector and codegen open a window on your own computer. The academy cannot open a window like that. So this lesson shows you what the windows look like in text. The exercises check your understanding of the commands and fix a recorded test. They really run.

## Code you will see

| You will see | It means |
|---|---|
| `npx playwright test --debug` | a command typed in a terminal |
| `await page.pause();` | a line of code inside a test |
| `true` and `false` | the two yes-or-no values |
| `expect(...).toHaveText('...')` | a check that waits until the text appears |

## Concept 1: the Playwright Inspector

The **Playwright Inspector** is a small window that opens next to the browser. It stops your test and lets you move through it one step at a time.

There are three ways to open it.

```diagram
 1. A flag on the command:
      npx playwright test --debug
    (This also shows the browser, uses one worker, and has no
     time limit, so you can think.)

 2. An environment variable (a setting for one run):
      PWDEBUG=1 npx playwright test          (Git Bash)
      $env:PWDEBUG=1; npx playwright test    (PowerShell)

 3. A line in your test:
      await page.pause();
    The test stops here, and the Inspector opens.
```

What you see in the Inspector window (this is a sketch in text, not a screenshot):

```diagram
 +----------------------------------------------+
 | [Resume] [Step over]            Pick locator |
 |----------------------------------------------|
 |  1  page.goto('/login.html')          done   |
 |  2  getByLabel('Email').fill(...)     done   |
 |> 3  getByRole('button', {name:'Log in'}) ... <- paused here
 |----------------------------------------------|
 |  Locator: getByRole('button', {name:'Log in'}) |
 |  0 elements found                              |
 +----------------------------------------------+
```

- **Step over** runs the next action and stops again.
- **Resume** runs until the next pause or the end.
- **Pick locator** lets you click an element on the page. Playwright shows the locator that finds it. It also highlights matches while you type.

In plain English: the Inspector is a pause button for a browser test, with a locator helper.

> **Common mistake:** leaving `await page.pause();` in a test you commit. In a pipeline there is nobody to press Resume. The test waits until it times out.

{{check:s14-inspector-codegen-quiz:q1}}

{{exercise:s14-inspector-codegen-commands}}

## Concept 2: codegen

**Codegen** is short for "code generator". You run one command. A browser opens. You click through the page. Playwright writes the test code for you as you click.

```diagram
  npx playwright codegen http://127.0.0.1:4320
        |
        v
  [ browser window ]   [ code window ]
   you click here  -->  await page.goto(...);
                        await page.getByLabel('Email').fill(...);
```

The toolbar has a button to pick a locator. It also has buttons to add a check: "assert visibility", "assert text" and "assert value". You can save the code with `-o file`. You can choose the language of the code with `--target`.

The code that you get is a **recording**. It is a good start. It has real limits.

- It records what you did. It does not know what you wanted to check. A recording without checks can never fail.
- It names the test `test`. You choose a real name.
- It writes test data into the code. You decide where data belongs.
- It records one path. It does not know about errors, waits or other users.
- It tries to use roles and labels, but you must still review every locator.

> **Analogy:** codegen is a dictation tool. It writes down every word you say. It does not know what you meant to say.

In plain English: codegen gives you a first draft. You turn it into a real test.

{{check:s14-inspector-codegen-quiz:q2}}

## Debug mission

A recorded login test is green. The welcome message is broken in the app, and the test stays green. Find out why and fix it.

{{exercise:s14-inspector-codegen-recording-debug}}

Root cause: the recording ends with the click. No line checks the page. A test with no check passes whatever the page does. The academy proves your fix by running the test on a broken copy of the app. It must fail there.

## Concept 3: the right tool at the right time

You now have four tools. Each answers a different question.

| Question | Tool |
|---|---|
| What does the page look like right now, and which locator finds it? | Inspector with Pick locator |
| What steps would a user take here? | codegen, then review |
| What is the value of this variable on this line? | breakpoint in VS Code |
| What happened in a run that I did not watch? | trace (next lesson) |

Codegen and the Inspector are tools for **writing and fixing** tests. Neither one replaces thinking. You still choose the checks.

In plain English: pick the tool that matches your question.

{{check:s14-inspector-codegen-quiz:q3}}

## Boss challenge

Five statements about codegen. Say which are true.

{{exercise:s14-inspector-codegen-limits-boss}}

## Check yourself

{{check:s14-inspector-codegen-quiz:q4}}

> **Interview connection:** "Do you use codegen?" A strong answer: "Yes, to get a first draft and to find locators fast. I never commit it as it is. I add checks, a clear test name, and move data out of the code." This shows you know both its value and its limits.

## What you just unlocked

You can pause a test, find locators by hand and turn a recording into a real test. Next you learn the Trace Viewer, which helps when you cannot watch the run.
