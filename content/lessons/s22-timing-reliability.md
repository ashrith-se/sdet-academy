> **Mission:** By the end you can judge a timing assertion, read a median and a 95th percentile, and explain load, stress, resilience and graceful degradation.

**Time:** about 19 minutes. **Needs:** `s22-performance-basics` and `s07-assertions-retry-soft`.

## Hook

A teammate adds this line to a test: "the page must load in under 1 second". It passes on his laptop. In the team pipeline it fails every third run. Now people ignore the red result.

The test was not wrong about the app. It was wrong about the timing. In this lesson you learn when a timing check is fair, and how to think about speed in a better way.

**Honest note:** this lesson has no code to run. You practise with numbers and short scenarios in questions. No load tool is installed or used.

> **Reminder:** never run load or stress checks against a system without written permission.

## Concept 1: response-time assertions with justified thresholds

A **response time** is how long a system takes to answer. A **threshold** is the limit you set. An **assertion** with a threshold fails the test when the time goes over the limit.

Example:

```
expect(responseTime).toBeLessThan(500);   // 500 ms
```

This looks simple, but a fixed limit can cause trouble.

- Computers differ. Your laptop and the pipeline machine have different speeds.
- Networks change from minute to minute.
- One slow reading is normal. A test that fails on one reading is flaky.

A threshold is **justified** when you can give a reason for it. Good reasons:

- A written requirement: "The search must answer in under 800 ms for a normal request."
- Measurements: you ran the check many times in a stable environment, and you chose a limit above the normal range.
- A budget that the team agreed.

A **stable environment** is one that does not change much: same machine type, no other heavy work at the same time.

```diagram
 Bad:   "must be under 1 s"     (no reason, any machine)
 Good:  "search under 800 ms     (from the requirement,
         in the agreed test      checked 30 times,
         environment, p95"        agreed by the team)
```

Where the limit is not justified, do not assert. Collect the number and show it in a report instead.

> **Common mistake:** making a timing limit tighter to "catch problems", or looser to make a red test green. Both skip the real question: what limit does the requirement need?

In plain English: set a time limit only when you can explain it, and only where the environment is stable.

{{check:s22-timing-reliability-quiz:q1}}

## Concept 2: measure many times: median and 95th percentile

One reading is not enough. Take many readings, then summarise them.

Here are ten made-up response times in milliseconds.

```
100  110  120  130  140  150  160  170  180  2000
```

Three summaries:

- The **average** (mean) adds all times and divides by 10. Here that is 3260 / 10 = **326 ms**. One huge reading pulls it up.
- The **median** is the middle value. Put the times in order. With ten values, take the two in the middle (140 and 150) and find their middle: **145 ms**. The median ignores one huge reading.
- The **95th percentile** (p95) is the time that 95 out of 100 requests are faster than. In this list, the slowest 5 percent are the worst ones. With ten readings, a simple method gives **2000 ms**. Tools use slightly different methods, so small differences are normal.

```diagram
 median  = "what a typical request feels like"      145 ms
 p95     = "what the unlucky few experience"       2000 ms
 average = easy to pull away by one slow reading   326 ms
```

Which one do you use? Look at both. The median shows the normal case. The p95 shows how bad the slow cases are. A system can have a good median and a bad p95.

> **Analogy:** a bus is usually on time (the median), but one day in twenty it is an hour late (the p95). Both facts matter to riders.

In plain English: take many readings. Use the median for typical speed and p95 for the slow tail.

{{check:s22-timing-reliability-quiz:q2}}

## Concept 3: critique a timing assertion

Read these three made-up checks and ask what is wrong.

**Check A**

```
const t0 = Date.now();
await page.goto('/shop');
expect(Date.now() - t0).toBeLessThan(1000);
```

Problem: one reading, a fixed number, no reason. It will fail on a slow machine and become flaky.

**Check B**

```
await page.waitForTimeout(3000);   // wait 3 seconds, then check
```

Problem: this does not measure speed. It always waits three seconds. It makes the test slow and still can fail if the page needs four. Use an assertion that waits for the result, and Playwright retries it until a timeout.

**Check C**

```
// Run 30 times in the agreed test environment.
// Requirement: search p95 under 800 ms. Measured p95 on healthy build: 520 ms.
expect(p95(times)).toBeLessThan(800);
```

This is much better. It has a requirement, many readings, a stable place and room above the normal value.

When you review a timing check, ask:

1. Where does this number come from?
2. How many readings does it use?
3. Does it run in a stable environment?
4. Does a slow result mean a real problem, or a slow machine?

In plain English: a fair timing check has a reason, many readings, and a stable place.

{{check:s22-timing-reliability-quiz:q3}}

## Concept 4: load and stress concepts

A **load test** applies a normal or expected number of users, to see whether the system stays fast. Example: "Can the shop serve 200 users at once, with p95 under 800 ms?"

A **stress test** applies more than expected, until something breaks, to see how and where. Example: "What happens at 2,000 users?"

Other words:

- **Throughput** is how many requests the system handles each second.
- **Spike test**: users jump from few to many in seconds, like a sale starting.
- **Soak test**: a normal load for many hours, to find slow memory leaks.

```diagram
 users
   ^                        stress: more than expected
   |                  /----  until it breaks
   |         ---------       load: expected number
   |    ----/
   +---------------------> time
```

Tools such as k6 and JMeter do this work. You need written permission and a test environment first. A tester's part is often to ask good questions: "What load do we expect? What response time is acceptable?"

In plain English: load is the expected crowd. Stress is a bigger crowd, to see where it breaks.

{{check:s22-timing-reliability-quiz:q4}}

## Concept 5: reliability, resilience and graceful degradation

**Reliability** means the system works correctly again and again over time. A reliable shop does not fail every tenth checkout.

**Resilience** means the system recovers when something goes wrong. Example: the payment service stops for two minutes. A resilient shop waits, tries again, and finishes the order when the service returns.

**Graceful degradation** means the system loses a little, not everything. Example: the recommendation box cannot load. A shop with graceful degradation hides the box and the checkout still works. A shop without it shows a blank page.

```diagram
 Recommendation service is down

 Without graceful degradation:   whole page shows an error
 With graceful degradation:      page works, box says
                                 "Suggestions not available now"
```

A tester can check this in a safe test environment. For example, a test can make a mocked service fail, then check that the main flow still works. You met mocking in Stage 19.

Do this only in your own test environment or with written permission. Never switch off a live service to "see what happens".

> **Common mistake:** testing only the happy path. Real systems fail in small ways every day. Test what the user sees when one part is down.

In plain English: reliable means it keeps working. Resilient means it recovers. Graceful degradation means it loses a little, not everything.

{{check:s22-timing-reliability-quiz:q5}}

## Check yourself

One more question, then the quiz. It asks you to critique timing checks with made-up numbers.

{{check:s22-timing-reliability-quiz:q6}}

> **Interview connection:** "How do you handle performance in your test suite?" A strong answer: "I do not put fixed time limits in functional tests without a reason. Where there is a requirement, I measure many times in a stable environment and assert on p95 with room to spare. Load testing is done with k6 or JMeter, in an agreed environment, with written permission."

## What you just unlocked

You can critique a timing assertion, explain median and p95, and describe load, stress, resilience and graceful degradation. This finishes the awareness stages on security and performance.
