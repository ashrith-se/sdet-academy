> **Mission:** Write a defect report that a developer can reproduce on the first try, and explain what test coverage can and cannot tell you.

## Hook

Two reports arrive for the same bug. One says: "Cart broken. Pls fix." The other lists the user, the exact steps, what should have happened and what did. The developer fixes the second in ten minutes. The first bounces back with "cannot reproduce" and loses two days. Same bug, same tester skill, a very different outcome. Your report is your product.

## Concept 1: the anatomy of a reproducible defect report

A defect report is a small piece of **evidence**, written for someone who was not there.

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

Five habits that separate good reports from bad ones:

1. **One defect per report.** Two problems in one report cannot be closed independently.
2. **Exact words and numbers.** "Total shows 24 instead of 1", not "wrong total".
3. **Minimal steps.** Remove everything that is not needed to trigger it; include login steps if the bug needs a session.
4. **Separate facts from opinions.** Expected/actual are facts; "the developer was lazy" is not part of a report.
5. **Reproduce it twice** before you file, and say how often it happens ("every time" or "2 of 5").

> **Analogy:** a good defect report is a treasure map. If the reader has to guess where X is, they will dig in the wrong place.

> **Common mistake:** writing only the actual result ("the count is wrong"). Without the expected result nobody knows what *right* means, and the requirement might even have been misread by you.

{{check:s05-defect-reports-quiz:q1}}

Now the real thing: the hidden checker replays your steps against the shop, once healthy and once with the bug on. A report is only as good as its reproducibility.

{{exercise:s05-defect-reports-search}}

## Debug mission

The next report bounced with "cannot reproduce". Diagnose why, then write the version that works.

{{exercise:s05-defect-reports-debug}}

Root cause: the report skipped the **precondition**. The cart only works for a logged-in user, so a developer who followed the steps without logging in saw an `401` and no bug. Always include the state you silently relied on: who was logged in, what data existed, which build.

## Concept 2: test coverage and what it does not tell you

**Test coverage** measures how much of something your tests touch. It comes in many flavours:

- **Requirement coverage**: how many requirements/acceptance criteria have at least one test;
- **Code coverage**: which lines or branches of code ran during the tests (a tool measures this);
- **Risk coverage**: how many of the high-risk areas are tested deeply.

```diagram
   function discount(qty) {
     if (qty >= 50) return 10;    <- 100% line coverage reached by qty = 60 ...
     if (qty >= 10) return 5;     <- ... and qty = 20 and qty = 3,
     return 0;                       but if the bug is "qty > 50" on the first
   }                                 line, only qty = 50 reveals it.
```

Two honest limits to remember:

1. **High coverage does not mean high quality.** Coverage says the code *ran*; it says nothing about whether the test *checked* the result. A test with no assertion can reach 100% coverage.
2. **Coverage cannot see what is missing.** If a requirement was never implemented, there is no code to cover. Boundary values, missing validation and bad requirements are invisible to code coverage.

Use coverage to find *untested areas*, not to prove the tested areas are good. That is why this course validates your tests by running them against planted bugs (mutants): it measures whether a test can actually fail, which coverage cannot.

{{check:s05-defect-reports-quiz:q2}}

## Boss challenge

The last report is on you. You get the tester's notes and nothing else.

{{exercise:s05-defect-reports-boss}}

## Check yourself

{{check:s05-defect-reports-quiz:q3}}

> **Interview connection:** "Walk me through a bug report you would write." A strong answer lists the fields (title, environment, preconditions, steps, expected, actual, evidence, severity/priority), stresses reproducibility ("I try it twice and make the steps minimal"), and mentions attaching logs or a Playwright trace. Bonus: "A bug I cannot reproduce gets investigated, not dismissed: I record how often it happens and what I know."

## What you just unlocked

You can describe a failure in a way that gets it fixed, and you know what coverage numbers can and cannot promise. Next: putting it all together in design practice, from a vague requirement to an automation decision.
