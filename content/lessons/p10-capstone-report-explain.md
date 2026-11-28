> **Mission:** By the end you can write a test report whose numbers are true, list the limits and gaps honestly, and explain your suite as layers and trade-offs. You also pass the final assessment of the capstone.

**Time:** about 30 minutes. **Needs:** `p10-capstone-build-suite`, `p10-capstone-debug-run` and `s15-reporters`.

## Hook

On Friday the manager reads your report for one minute. She asks three questions. "Can we release?" "What did you not test?" "Why is the suite built this way?" A good report answers all three before she asks. A bad report makes her ask a fourth question: "Can I trust these numbers?"

## Code you will see

| You will see | It means |
|---|---|
| `summary.passed` | a number in the summary object |
| `['r06']` | a list of test ids |
| `{ decisionId, option, cost, reason }` | one trade-off with four fields |
| `'yes'`, `'partly'`, `'no'` | the three answers of the self-review |

## Concept 1: a report whose numbers are true

A report summary has four parts: the totals, the status of each risk area, the failed tests, and the advice.

Example from the capstone run. There are 11 tests. Eight passed, one failed, one was flaky and one was skipped. The summary must say exactly that, and 8 + 1 + 1 + 1 must equal 11.

Then each risk area gets a colour:
- **red** when a test in the area failed,
- **yellow** when nothing failed but a test was flaky or skipped,
- **green** otherwise.

The release advice follows a rule that you write down before the run. In this capstone the rule is: **hold** when an area with a risk score of 12 or more is red. Otherwise **go-with-notes** when any area is red or yellow. Otherwise **go**.

```diagram
 double-submit   score 15   one test failed   -> RED
 rule: red and score >= 12                    -> HOLD the release
```

A rule written before the run is fair. Nobody can bend it on release day.

> **Analogy:** a traffic light does not argue. It follows a rule that was set before you arrived.

> **Common mistake:** a summary line such as "10 of 11 passed". It hides the flaky test and the skipped test.

In plain English: every number comes from the data, every group is shown, and the advice follows a rule.

{{check:p10-capstone-report-explain-quiz:q1}}

{{exercise:p10-capstone-report-explain-summary}}

{{check:p10-capstone-report-explain-quiz:q2}}

## Concept 2: known limitations and gaps

A green run does not mean "no defects". It means "no defects in what we checked". The **limitations** section says what the green result does not prove. It has three parts.

1. **Gaps.** Each risk area with no test. In part 1 you named two: the error message and the order history. The report must list the same two. If your plan and your report disagree, someone made a mistake.
2. **Skipped tests.** A test that was planned and did not run, with the reason.
3. **Environment limits.** Facts about how you ran. For example: one browser, one worker, no CI pipeline, a local practice app.

Be careful with the third part. List only what is true. "The tests ran in three browsers" is false when you used Chromium only. A false claim in a limits section is worse than no section.

For each gap, write two things. What we do not know ("We do not know if the page shows a Retry button when the server fails"). And the next step ("Add a mocked 500 test").

> **Common mistake:** a limits section that says "none". Every real run has limits.

In plain English: say what the green result does not prove, and say how to close each gap.

{{check:p10-capstone-report-explain-quiz:q4}}

{{exercise:p10-capstone-report-explain-limits}}

## Concept 3: architecture and trade-offs

**Architecture** here means how the suite is organised. Your capstone has four **layers**. A layer is a group of files that do the same job.

```diagram
  tests/    the checks (UI, API, mock)
     |
  helpers/  set-up code: login, cart, data
     |
  config    browsers, workers, retries
     |
  docs/     strategy and report
```

Each layer has one job. When someone asks "where do I fix the cart set-up?", the layers answer the question: in the helpers.

A **trade-off** is a choice that gives you something and costs you something. You explain it with three parts:
- **option**: what we chose,
- **cost**: what we give up,
- **reason**: why we accept the cost.

Example. Option: set up data with the API. Cost: the set-up does not test the pages. Reason: the API is fast and stable, and one UI test still checks the pages.

If you cannot name a cost, you have not understood the choice yet. Every choice has one.

> **Analogy:** buying a car. A small car is cheap to drive and has little space. You choose, and you can explain both sides.

In plain English: name the layers, then explain each big choice with an option, a cost and a reason.

{{check:p10-capstone-report-explain-quiz:q3}}

## The final assessment

The last exercise is the independent assessment of the capstone. You get the file names, five team decisions and seven facts about the run. There are no steps. You do three things.

1. Put every file into a layer and say what the layer is for.
2. Explain at least three decisions as trade-offs.
3. Review your work in a table. Answer each item with yes, partly or no, and use the run facts as evidence.

The facts say the run used Chromium only and no CI pipeline ran it. A self-review that says yes to "three browsers" would be dishonest. The academy checks your answers against the facts. It cannot judge the quality of your sentences, so read your answer aloud and ask a teammate to review it.

{{check:p10-capstone-report-explain-quiz:q5}}

{{exercise:p10-capstone-report-explain-final}}

## Final review checklist

Use this list at the end of any test project, in the academy or at work.

- [ ] Requirements: does each one have an id, and is each one testable or turned into a question?
- [ ] Data: is all data made up, and does each test set up and clean up its own data?
- [ ] Strategy: are the risks scored, and does the plan fit the budget?
- [ ] Tests: is there a UI test, an API test and a network mock for a failure state?
- [ ] Validation: does the suite fail on each planted defect?
- [ ] Debugging: are the failures fixed or explained, and is each flaky test written down?
- [ ] Run: do the config and the numbers say honestly what ran?
- [ ] Report: do the numbers equal the run data, and does the advice follow the rule?
- [ ] Limits: are the gaps, skipped tests and environment limits written down?
- [ ] Explanation: can you explain the layers and the trade-offs in three minutes?

## Check yourself

The end quiz has five questions about summaries, rules, limits, trade-offs and honest self-review. All five are also placed in the lesson above.

> **Interview connection:** "Walk me through a test project you built." A good answer follows the order of this capstone. Start with the requirement and the risks. Then give the test levels you chose and why. Then tell about one failure you debugged. End with the numbers of the last run and the gaps you named. Say the limits yourself before the interviewer asks.

## What you just unlocked

You finished the SDET capstone. You can go from a one-page requirement to a risk plan, a suite, a repair, a run, an honest report and an explanation. Remember what the academy could not do for you: it did not judge your writing, run real CI, or run three browsers. Practise those on your own machine, and ask a teammate to read your report.
