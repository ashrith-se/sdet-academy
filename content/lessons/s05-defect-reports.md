> **Mission:** By the end you can write a defect report that a developer can reproduce on the first try, and explain what test coverage can and cannot tell you.

## Hook

Two reports arrive for the same bug. The first says: "Cart broken. Pls fix." The second lists the user, the exact steps, what should have happened and what did happen.

The developer fixes the second one in ten minutes. The first comes back with "cannot reproduce" and loses two days.

It is the same bug and the same tester skill. The outcome is very different. Your report is your product.

## Concept 1: the parts of a reproducible defect report

A defect report is a small piece of **evidence**. You write it for someone who was not there.

To reproduce a bug means to make it happen again by following the same steps.

```diagram
 Title        what is wrong, and where   (not "Cart broken")
 Environment  app, build, interface, browser, data used
 Preconditions  what must be true first (a logged-in user, an empty cart)
 Steps        1. ...  2. ...  3. ...      (numbered, exact, one action each)
 Expected     what the requirement says should happen
 Actual       what really happened (exact values, texts, status codes)
 Evidence     logs, response bodies, screenshots, trace
 Severity     technical impact          (+ short reason)
 Priority     proposed urgency
```

Five habits make a report good.

1. **One defect per report.** If a report holds two problems, you cannot close them separately.
2. **Exact words and numbers.** Write "Total shows 24 instead of 1". Do not write "wrong total".
3. **Few steps.** Remove everything that the bug does not need. Keep the login step if the bug needs a logged-in user.
4. **Facts, not opinions.** Expected and actual are facts. "The developer was lazy" does not belong in a report.
5. **Reproduce it twice** before you file the report. Say how often it happens, for example "every time" or "2 of 5 times".

> **Analogy:** a good defect report is a treasure map. If the reader has to guess where the X is, they will dig in the wrong place.

> **Common mistake:** writing only the actual result ("the count is wrong"). Without the expected result, nobody knows what *right* means. You might even have misread the requirement.

{{check:s05-defect-reports-quiz:q1}}

Now try the real thing. The hidden checker replays your steps against the shop, once when it is healthy and once with the bug on. A report is only as good as its steps.

{{exercise:s05-defect-reports-search}}

## Debug mission

The next report came back with "cannot reproduce". Find out why, then write a version that works.

{{exercise:s05-defect-reports-debug}}

Root cause: the report left out the **precondition**. The cart only works for a logged-in user. A developer who followed the steps without logging in got a `401` and saw no bug.

Always write down the state you silently relied on: who was logged in, what data existed, and which build you used.

## Concept 2: test coverage and what it does not tell you

**Test coverage** measures how much of something your tests touch. There are several kinds.

- **Requirement coverage**: how many requirements or acceptance criteria have at least one test.
- **Code coverage**: which lines or branches of code ran during the tests. A tool measures this.
- **Risk coverage**: how many of the high-risk areas are tested in depth.

```diagram
   function discount(qty) {
     if (qty >= 50) return 10;    <- 100% line coverage reached by qty = 60 ...
     if (qty >= 10) return 5;     <- ... and qty = 20 and qty = 3,
     return 0;                       but if the bug is "qty > 50" on the first
   }                                 line, only qty = 50 reveals it.
```

Remember two limits.

1. **High coverage does not mean high quality.** Coverage says the code *ran*. It does not say whether the test *checked* the result. A test with no check can still reach 100% coverage.
2. **Coverage cannot see what is missing.** If nobody built a requirement, there is no code to cover. Code coverage cannot see boundary values, missing validation or bad requirements.

Use coverage to find *areas with no tests*. Do not use it to prove that the tested areas are good.

This course checks your tests in a different way. It runs them against planted bugs, called mutants. That shows whether a test can really fail, which coverage cannot show.

In plain English: coverage shows what ran, not what was checked well.

{{check:s05-defect-reports-quiz:q2}}

## Boss challenge

The last report is up to you. You get the tester's notes and nothing else.

{{exercise:s05-defect-reports-boss}}

## Check yourself

{{check:s05-defect-reports-quiz:q3}}

> **Interview connection:** "Walk me through a bug report you would write." A strong answer lists the fields: title, environment, preconditions, steps, expected, actual, evidence, and severity and priority. It stresses that the bug can be reproduced: "I try it twice and keep the steps short." It also mentions logs or a Playwright trace as evidence. Bonus: "I do not ignore a bug I cannot reproduce. I look into it." Then say that you write down how often it happens.

## What you just unlocked

You can describe a failure in a way that gets it fixed. You also know what coverage numbers can and cannot promise. Next you put it all together in design practice, from an unclear requirement to a decision about automation.
