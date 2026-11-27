> **Mission:** By the end you can manage flaky tests, find what makes a run slow, read the key metrics, and review a framework with measured improvements.

**Time:** about 20 minutes. **Needs:** `s20-standards-governance`, `s14-flaky-diagnosis`, `s15-quality-metrics` and `s12-framework-review`.

## Hook

Your lead gives you a framework and says: "It takes 42 minutes. People re-run it until it is green. Tell me what to fix first, and how we will know it worked." You cannot answer with "it feels slow". You need facts, an order, and numbers. This lesson gives you all three.

## Code you will see

| You will see | It means |
|---|---|
| `{ baseline, target, unit }` | a measure: where you are, where you want to be, and what you count |
| `attempts[0]` | the first attempt of a test |
| `attempts.at(-1)` | the last attempt of a test |
| `owner: null` | nobody is named |

## Concept 1: flaky tests, quarantine and remediation

A **flaky test** passes and fails on the same code. People stop trusting the whole run. The fix has two steps.

1. **Quarantine:** move the test to a side list, so it does not block other people.
2. **Remediation:** find the cause and fix it, then bring the test back.

A quarantine without rules becomes a graveyard. Every entry needs:
- an **owner** (one named person)
- a **ticket** (where the work is tracked)
- a **reason** (why it is flaky)
- a **review date** (14 days at most)
- it **still runs**, so you can see when it recovers, and it **does not block** merges

```diagram
 flaky test --> quarantine (owner, ticket, date) --> fix --> back in the main run
                                  \--> not fixed by the date --> decide: fix or delete
```

> **Analogy:** a sick player sits on the bench with a doctor's note and a return date. The player is not thrown out of the team.

In plain English: a quarantined test has an owner and an end date.

{{exercise:s20-framework-review-quarantine-quickwin}}

{{check:s20-framework-review-quiz:q1}}

## Concept 2: execution optimisation

Optimisation means making the run faster without making it less honest. Look for the biggest wastes first.

| Waste | Fix |
|---|---|
| Fixed pauses (`waitForTimeout(5000)`) | Wait for a real condition, such as an assertion that retries |
| Every test logs in through the page | Log in once and reuse the saved state |
| One worker | Run several workers in parallel |
| One long run | Split it over several machines (sharding) |
| Every test starts the browser from nothing | Reuse a context when tests are independent |

Never make a run faster by removing checks or by hiding failures. A fast run that proves nothing is worse than a slow honest one.

Always measure before and after. A change that you cannot measure is a guess.

In plain English: remove waiting that has no reason, run in parallel, and measure the result.

{{check:s20-framework-review-quiz:q2}}

## Concept 3: reporting, metrics and observability

A **metric** is a number that you track over time. Four useful ones:

| Metric | Meaning |
|---|---|
| Pass rate | Share of tests whose last attempt passed |
| Flaky rate | Share of tests that failed first and passed on retry |
| Run time | Minutes from start to finish |
| Time to fix | How long a failure stays open |

Be careful with definitions. A test that fails on every attempt is a real failure. It is not flaky. If a dashboard mixes the two, nobody can trust it.

**Observability** means you can see what happened without guessing. For tests this means traces, screenshots, logs with ids, and a report that is saved after a failure. When a test fails in the night, the evidence is already there.

Example: failure 41 happens only in CI. With a trace saved on the first retry, you open it and see the page. Without it, you add logging and wait for the next failure.

In plain English: define each metric once, and keep evidence for every failure.

{{exercise:s20-framework-review-metrics-debug}}

{{check:s20-framework-review-quiz:q3}}

## Concept 4: triage and root cause

**Triage** means sorting failures by what you do next. When a run is red, put each failure in one group:

1. **Product bug:** the app is wrong. Report it with a defect report.
2. **Test bug:** the test is wrong (a sleep, a wrong selector). Fix the test.
3. **Environment:** the system was down or slow. Re-run, and track the cause.
4. **Data or state:** another test left data behind. Fix the isolation.

Then look for the **root cause**: the first thing that went wrong, not the last thing you saw. Ask "why?" until you reach something you can change.

The practical outcome of a framework review is a short list. Each item has proof (evidence from the data), a fix, and a measure with a baseline and a target. You also order the list by risk, so the team starts with the biggest problem.

```diagram
 finding: tests sleep         evidence: waitForTimeout x14
 fix: wait for conditions     measure: 14 --> 0 sleep calls
```

> **Common mistake:** a review that says "improve stability" with no number. Nobody can tell if it worked.

In plain English: sort the failures, find the first cause, and promise a number.

{{check:s20-framework-review-quiz:q4}}

## Boss challenge

Review a supplied framework. Report at least five real problems. Order them by risk score. Give each a baseline from the data and a better target. One item on the menu is not a real problem here.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

{{exercise:s20-framework-review-framework-boss}}

## Check yourself

{{check:s20-framework-review-quiz:q5}}

Finish the quiz at the end of the page.

> **Interview connection:** "How do you handle flaky tests?" A good answer: quarantine with an owner, a ticket and a date. Keep the test running. Find the cause, which is often timing or shared data. Fix it and track the flaky rate.

> **Interview connection:** "You inherit a slow framework. What do you do first?" A good answer: measure the run, find the biggest waste (sleeps, repeated logins, one worker), fix it, measure again, and report the numbers.

## What you just unlocked / next

You can review a framework and promise measured improvements. Next: the end-to-end strategy lesson, and then how to communicate what you find.
