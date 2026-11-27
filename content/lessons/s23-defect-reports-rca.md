> **Mission:** By the end you can write a defect report that a developer can use, and explain the root cause apart from the symptom.

**Time:** about 20 minutes. **Needs:** `s05-defect-reports` and `s14-failure-reading`.

## Hook

You find a bug and write: "Checkout is broken!!!". The developer replies: "Which browser? Which steps? What did you expect?" Two days pass. A good report gets the bug fixed on the same day. This lesson shows you how to write one.

## Code you will see

| You will see | It means |
|---|---|
| `{ browser, browserVersion, os }` | an object with three named values |
| `['step one', 'step two']` | a list of texts |
| `report.expected !== report.actual` | the two values are different |
| `'L4'` | the id of a log line |

## Concept 1: the parts of a defect report

A **defect report** is a short note that lets another person repeat and understand a bug. It has six parts.

| Part | Question it answers | Example |
|---|---|---|
| Title | What is broken, in one line? | Paying with a valid card fails with a server error |
| Environment | Where did it happen? | chromium 141.0, Windows 11, app 2.4.1 |
| Steps | How do I repeat it? | 1. Log in. 2. Add a mug. 3. Pay |
| Expected | What should happen? | Status 201 and an order number |
| Actual | What did happen? | Status 500 |
| Evidence | How can I see it? | trace-checkout.zip, run.log |

Add a **severity**: how serious the bug is. Use the team list: `critical` (money or data is lost, no workaround), `major` (a main feature is broken), `minor` (a small problem with a workaround), `trivial` (looks wrong, no harm).

Good steps are short, numbered, and start from a known place. Good evidence is a file name that a developer can open, such as a trace or a log.

> **Analogy:** a defect report is a map to a treasure. If a step is missing, nobody finds it.

In plain English: say where, how, what you wanted, what you got, and how to see it.

{{exercise:s23-defect-reports-rca-report-quickwin}}

{{check:s23-defect-reports-rca-quiz:q1}}

## Concept 2: symptom and root cause

A **symptom** is what you see go wrong. A **root cause** is the first thing that went wrong. It explains the symptom.

Example. The test fails: "expected total 90.00 but got 80.00". That is the symptom. Reading the log, you see the promo code was applied twice. The server never checked that the code was already used. That is closer to the root cause.

```diagram
 log:  L2 promo applied
       L4 promo applied AGAIN        <-- first thing wrong (cause)
       L5 total = 80.00
       L6 TEST FAILED                <-- what you saw (symptom)
```

Method: the **five whys**. Ask "why?" and answer with a fact. Then ask again, up to five times.
1. Why was the total 80? A second discount was applied.
2. Why? The server did not check for a used code.
3. Why? The rule was never written down or tested.

Stop when you reach something the team can change. Point to a log line id for each claim, so the cause is proof, not opinion.

> **Common mistake:** writing the symptom again with the word "because". "The test failed because the total was wrong" is not a cause.

In plain English: the symptom is the last thing you see. The cause is the first thing that went wrong.

{{check:s23-defect-reports-rca-quiz:q2}}

## Concept 3: report cause and fix, not blame

When you share a root cause, say what happened. Do not say who did it. "The server accepted the code twice" helps. "The backend developer forgot" does not.

Also say what you know and what you do not know. If you are not sure, write "Likely cause" and say what you checked. A developer trusts a report that is honest about its limits.

A last check before you send:
- Can a stranger repeat the bug from the steps alone?
- Do expected and actual differ?
- Is the severity fair? An honest severity gets taken seriously.
- Is the evidence attached?

The academy checks the structure of your report and the facts it points to. It cannot judge how well you write. Ask a teammate to read it too.

In plain English: describe what happened, never who is to blame.

{{check:s23-defect-reports-rca-quiz:q3}}

## Debug mission

A teammate wrote a root-cause note that only repeats the failure. Read the log, find the first thing that went wrong, and rewrite the note.

{{exercise:s23-defect-reports-rca-rca-debug}}

Keep this habit: a different text for the cause, and a log id as proof.

## Boss challenge

Write a complete defect report from a failed test run. Copy the facts from the run. Give the symptom, the cause, and the log lines that prove them.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

{{exercise:s23-defect-reports-rca-defect-boss}}

## Check yourself

{{check:s23-defect-reports-rca-quiz:q4}}

Finish the quiz at the end of the page.

> **Interview connection:** "What goes in a good defect report?" A good answer: a clear title, environment with versions, numbered steps, expected and actual results, evidence such as a trace or log, and a fair severity.

> **Interview connection:** "What is the difference between a symptom and a root cause?" A good answer: the symptom is what you observe. The root cause is the first thing that went wrong. Give a short example and say how a log line proves it.

## What you just unlocked / next

You can write a defect report and separate the symptom from the cause. Next: code review, coverage talks and presenting your strategy.
