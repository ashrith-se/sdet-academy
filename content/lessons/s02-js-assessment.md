> **Mission:** Prove, with real code that runs against hidden tests, that you can combine the JavaScript fundamentals: data handling, async control, text and dates, and classes with error handling.

This is the graduation checkpoint for Stage 2. There is no hand-holding: four functions, each mixing several skills from the stage, validated by hidden tests that include edge cases (empty input, `null`, ties, failures). Then a short quiz asks you to **explain your approach**. You choose the best explanation. An SDET must say *why* the code is built that way, not only write it.

How to work:

- Read the requirements twice. Note every edge case they mention (the tests will too).
- Start from the simplest version that handles the main case, run, then add the edge cases one at a time. The failing messages tell you what to fix next.
- Use anything from the stage. Hints are available, but each hint costs you the satisfaction of figuring it out: try first.
- Mistakes are information. A red test tells you exactly what the program must do.

## Part 1: data handling (arrays, objects, optional chaining)

Test results arrive from several tools in a messy shape. Summarise them.

{{exercise:s02-js-assessment-report}}

## Part 2: async control (promises, closures, errors)

Run a suite of async tests with a concurrency limit and retries, without ever overloading the "server".

{{exercise:s02-js-assessment-runner}}

## Part 3: text and time (regex, dates, parsing)

Read a log and extract what a human needs first.

{{exercise:s02-js-assessment-log}}

## Part 4: design (classes, composition, errors)

Build the core of a tiny test framework: a registry with plugins and a custom error.

{{exercise:s02-js-assessment-registry}}

## Explain your approach and check yourself

The quiz below mixes concept questions with "explain your approach" questions. Pick the explanation that a strong engineer would give in a code review or an interview. Finishing all four parts and the quiz is what records the **JavaScript fundamentals assessment** evidence.

> **Interview connection:** Be ready to explain any of these functions aloud. Expect questions like these:

- What are the edge cases?
- What could fail?
- How would you test it?
- What would you change if the data were 100 times bigger?

A calm, clear explanation matters as much as the code. Cover the inputs, the outputs and the edge cases.

## What the academy can and cannot check

The academy checks your code with hidden tests. It also checks your multiple-choice reasoning. It cannot grade a free-text explanation that you write in your own words.

You can still practise explaining. Answer each prompt out loud or on paper, as if you were talking to a teammate. Then compare your answer with the code you wrote.

**Explain it to a teammate: checklist**

- [ ] Pick one of your four functions. Explain in three sentences what it takes in and what it gives back.
- [ ] Name two edge cases you handled, such as empty input or `null`. Say what happens without them.
- [ ] Say which part was hardest to get right, and what you changed after a test failed.
- [ ] Say how you would test the function again if the input were 100 times bigger.

## What you just unlocked

JavaScript fundamentals are done. If you finished this assessment you can write, debug and explain real JavaScript, which is the foundation for TypeScript (next) and for Playwright.
