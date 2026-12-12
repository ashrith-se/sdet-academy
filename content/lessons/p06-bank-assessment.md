> **Mission:** By the end you can repair a flaky bank test and clean up after a test. You also pass an independent assessment of the bank rules and review your own work with a checklist.

**Time:** about 25 minutes. **Needs:** `p06-bank-api-milestones`.

## Hook

On Monday the transfer test passes. On Tuesday it fails, and nobody changed the bank. The team loses an hour. The cause is small: the test expected a balance that only the first run could produce. Failures like this waste more time than real bugs. This lesson shows you how to repair them. Then you take the final assessment of the project. All money is fake.

## Concept 1: the failure scenario

A **flaky** test sometimes passes and sometimes fails with the same code. A common reason is leftover data. The bank keeps its data in memory. One run changes the balance, and the next run starts from the new balance.

```diagram
  run 1:  start 800000  -5000  = 795000   test wants 795000  PASS
  run 2:  start 795000  -5000  = 790000   test wants 795000  FAIL
```

There are two ways to fix this. One way is to reset the bank before each run. The other way is to write a test that does not depend on the start. The robot reads the balance at the start, and expects "start minus 5000". The second way also works on a real system where you cannot reset.

> **Analogy:** A test that says "the shelf has 10 cans" fails when someone sold one can. A test that says "the shelf has one can less than before I sold one" always passes.

> **Common mistake:** copying a number from a passing run into the test as a fixed value. That value only describes one moment.

{{check:p06-bank-assessment-quiz:q1}}

This is your failure-scenario mission. Fix the robot so it passes three times in a row, with no reset between the runs.

{{exercise:p06-bank-assessment-flaky}}

In plain English: do not hide a fixed number in a test when the data can change. Compute the wanted value from the start.

## Concept 2: cleanup and what the academy resets

Tests leave data behind. A good project cleans up, or it uses data that does not clash.

In this academy the practice app has one reset: `POST /__reset`. It puts the **practice app** back to its start. That means the fake accounts, balances, transfers, beneficiaries and the audit log of the bank. It also logs everyone out and restarts the counters, so the next transfer is `TRF-0001` again.

The reset does **not** touch your lesson progress, your saved code or your mastery. Those live somewhere else. In a production system you would not have such a reset. You would clean up with test accounts and delete routes. The academy reset is a practice tool.

{{check:p06-bank-assessment-quiz:q2}}

{{exercise:p06-bank-assessment-cleanup}}

In plain English: the reset restores the practice app only, and it never touches your progress.

## Concept 3: the final assessment

Now work alone. The rules of the bank are these:

- The daily limit is 5000.00 for each customer. Exactly 5000.00 is allowed. One cent more is refused.
- An amount must be above zero.
- You cannot send money to the same account.
- The auditor may read and may not create transfers.
- The audit log records who confirmed each transfer.
- Nobody can write to the audit log.

The assessment has ten checks. There is no table to copy from. Five planted defects must be caught: a missing limit, a negative amount, the same account, a transfer by the auditor and a missing audit entry.

> **Analogy:** The milestones were driving lessons with an instructor beside you. The assessment is the driving test.

{{exercise:p06-bank-assessment-rules}}

## Review checklist

Before you call a project done, ask these questions. Copy them for your next project.

- [ ] Does every requirement (R1 to R6) have at least one check?
- [ ] Does each check pass on the healthy bank?
- [ ] Does each check fail on a bank with a planted defect?
- [ ] Do the checks look at the money, not only at the status code?
- [ ] Are the edges tested: exactly the limit, one cent over, zero, negative?
- [ ] Does each role have a check that it may not do what it should not do?
- [ ] Do the tests give the same answer when you run them twice?
- [ ] Is there a cleanup step, and is it written in the test?
- [ ] Do the assertion messages say what was expected and what happened?
- [ ] Is all data made up, with fake money only?

{{check:p06-bank-assessment-quiz:q3}}

## Check yourself

The end quiz has five questions about flaky tests, cleanup and the assessment.

> **Interview connection:** "Tell me about a flaky test you fixed." A good answer names the cause (shared state), how you found it (a second run), and the fix (a relative expected value or a reset). It also names what you did so it cannot come back.

## What you just unlocked

You finished Project 6. You can test a money workflow with roles, limits, history and an audit log. You can also repair flaky tests and clean up data. Next is Project 7, the CRM.
