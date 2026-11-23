> **Mission:** By the end you can say what a test metric cannot tell you. You can find the problem in a misleading dashboard. You can write an honest summary for people who are not testers.

*This lesson is explanation plus scenario questions. There is no code exercise, so its depth is "content". The questions are the practice.*

**Time:** about 15 minutes. **Needs:** `s15-reporters`.

## Hook

On Monday a manager shows this dashboard in a meeting. The room is happy.

```diagram
  QUALITY DASHBOARD  -  last night
  --------------------------------------
  Pass rate .............. 98 %
  Code coverage .......... 91 %
  Tests written this year  +300
  Status ................. GREEN
```

On Tuesday customers cannot pay. The dashboard did not lie with a single number. But it hid the facts that mattered. You will learn to find what a dashboard leaves out.

**Honest rule for this lesson:** a number is only useful with the question it answers, and a list of what it cannot tell you.

## Concept 1: failure summaries and the pass rate

The **pass rate** is the number of passed tests divided by the number of tests that ran. If 404 of 412 tests pass, the pass rate is 98 percent.

That looks good. But ask what the other 8 tests are. If all 8 are checkout tests, then payment is broken, and payment is the most important flow.

A **failure summary** answers three questions:

1. Which tests failed?
2. What area or user flow do they cover?
3. What is the likely cause (product, test or environment)?

```diagram
  Pass rate says:   98 % of tests passed.
  It cannot say:    which flows are broken,
                    how important those flows are,
                    how many tests did not run at all.
```

> **Analogy:** a pass rate is the average grade of a class. One student with a failing grade in the most important subject is hidden inside it.

In plain English: always list the failures. Never show only the percentage.

{{check:s15-quality-metrics-quiz:q1}}

## Concept 2: flaky tests and duration

Two more numbers keep a suite healthy.

**Flaky test count.** Count tests that failed first and passed on a retry. Track the count every week. A rising line, such as 5 then 12 then 25, says that trust is falling. A suite with many flaky tests teaches people to ignore red results.

**Duration.** Write down how long the whole run takes. If it grows from 9 minutes to 47 minutes, people stop running it. Slow suites are used less, so they find fewer problems.

Both numbers are about the **health of the suite**, not about the health of the product. Keep them in view next to the pass rate.

```diagram
  Week:     1     2     3     4
  Flaky:    5     8    12    25    <- trust is falling
  Minutes:  9    14    31    47    <- people stop waiting
```

In plain English: a trend over time tells you more than one number.

{{check:s15-quality-metrics-quiz:q2}}

## Concept 3: coverage is not quality

**Code coverage** measures which lines of code ran while the tests ran. A coverage of 91 percent means 91 percent of lines ran at least once.

It does **not** mean that those lines were checked. A test with no assertion can run a line and still cover it. Coverage also cannot see features that nobody built, or requirements that nobody tested.

Use coverage to find **areas with no tests**. Do not use it as a score for quality.

A stronger check is to ask: "If I break this code on purpose, does a test fail?" This academy asks exactly that. It runs your test against copies of the app with planted bugs. The idea is called **mutation testing**.

> **Common mistake:** setting a rule like "coverage must be above 90 percent". People then write tests that run code and check nothing, to reach the number.

In plain English: coverage shows what ran, not what was checked.

{{check:s15-quality-metrics-quiz:q3}}

## Concept 4: honest, stakeholder-friendly reporting

A **stakeholder** is a person who cares about the result but does not read test code. Examples are a manager, a product owner or a customer.

A good summary for them is short and plain. It states the risk, not the tool.

```diagram
  Weak:    "98 % passed, coverage 91 %."
  Better:  "Checkout payment fails for all users (8 tests). Release
            is not safe. 25 tests are unreliable and 60 did not run.
            We expect a fix by Wednesday."
```

Three rules keep a report honest.

1. **Never hide a failure.** Do not delete a failing test or skip it to make the dashboard green. If a test must be skipped, say so and give a reason and a date.
2. **Avoid vanity metrics.** A **vanity metric** is a number that looks good and decides nothing. "Tests written this year: +300" is one. More tests can mean more noise.
3. **State the limits.** Say what the number does not show: skipped tests, flaky retries, areas without tests.

In plain English: tell the truth first, and make it easy to understand.

{{check:s15-quality-metrics-quiz:q4}}

## Check yourself

Critique the dashboard from the start of the lesson. These questions use it.

{{check:s15-quality-metrics-quiz:q5}}

{{check:s15-quality-metrics-quiz:q6}}

> **Interview connection:** "Which metrics do you report?" A strong answer: "Failed tests grouped by flow, flaky count over time, run duration, and the list of skipped tests. Pass rate and coverage only with their limits. I never use test count as a quality score. I explain risk in plain words for non-testers."

## What you just unlocked

You can read a quality number with care and report results without hiding anything. Next you leave the test runner behind and learn to use Playwright as a library in a plain script.
