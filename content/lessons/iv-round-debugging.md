> **Mission:** By the end you can read broken test code, name the problem and fix it, while you explain your steps. You know four common problems: a missing `await`, a weak check, a fixed sleep and shared data.

**Time:** about 35 minutes. **Needs:** `s14-bugsim-code`, `s14-bugsim-setup` and `s14-flaky-diagnosis`.

## Hook

The interviewer shares a test file and says: "This test is flaky. Find out why and fix it." Nobody tells you which line is wrong. You have 30 minutes. A real team asks the same of you on a normal Tuesday. This lesson is a safe copy of that round. The data is made up.

## The round format

This is a **timed round**. You get broken test code. You find the problem, fix it, and explain.

- **Give yourself 30 minutes** for the whole round. The tasks below have their own timers: 5, 8 and 15 minutes.
- Most exercises are quick. They run in a few seconds.
- The code is in JavaScript.

**What interviewers look at**

- Do you read the error message first?
- Do you say a guess before you change code?
- Do you change one thing at a time?
- Do you know the usual causes: a missing `await`, a weak check, a fixed sleep and shared data?
- Do you check that the fix really worked, for example by running twice?

```diagram
  read the error --> say a guess --> change ONE thing --> run again
        ^                                                    |
        +---------- not fixed? read the new error -----------+
```

This academy cannot judge how well you speak. It runs your fixed code and checks the behaviour.

In plain English: use the clue, guess, change one thing and test again.

## How to think aloud

- Say what you see: "The error says `undefined` when reading `balanceCents`."
- Say a guess: "I think the line above gives a Promise, not an answer."
- Say the change: "I will add `await` and run again."
- Say the proof: "Now it passes. Let me run it a second time."

> **Analogy:** A doctor does not give a medicine before the question "where does it hurt?". Read the symptom, then choose the fix.

## The four usual problems

| Problem | Clue | Fix |
|---|---|---|
| Missing `await` | `undefined`, `is not a function`, a check that runs too early | add `await` |
| Weak check | the test is green but a real defect exists | compare the exact wanted value |
| Fixed sleep | slow when the page is quick, fails when it is slow | wait until the real signal is true |
| Shared data | passes the first time, fails the second time or in another order | each test makes its own data |

## Task 1: the balance that is not there (5 minutes)

A robot makes a transfer and then reads the balance. It stops with `Cannot read properties of undefined (reading 'balanceCents')`.

Read the clue: something is `undefined`. The line before gives an async call. An async call returns a **Promise**, an answer that arrives later. Without `await` the code uses the Promise as if it were the answer. A Promise has no `body`.

```diagram
  broken:  const account = call(...)         // a Promise
           account.body.balanceCents          // body is undefined

  fixed:   const account = await call(...)   // the answer
           account.body.balanceCents          // 795000
```

{{check:iv-round-debugging-quiz:q1}}

{{exercise:iv-round-debugging-await}}

In plain English: a call that waits needs `await`.

## Task 2: tests that break each other (8 minutes)

Two tests both sign up `sam@example.test`. They pass when run alone. They fail on a second run, or in another order, with `Email already used`. The store keeps the first email.

**Shared data** is data that more than one test uses. When tests share data, they depend on each other and on the order. Give each test its own data, or clean up after it.

{{check:iv-round-debugging-quiz:q3}}

> **Common mistake:** adding a `sleep` to "fix" a failure that is really shared data. Waiting does not remove a leftover email.

Your debug mission is to make both tests safe in any order.

{{exercise:iv-round-debugging-shared}}

In plain English: each test makes its own data.

## Task 3: review three helpers (15 minutes)

This is the boss task. It is a review round. There are three helpers. Each has one problem.

1. **A weak check.** `assert.ok(cart.total() > 0)` accepts a wrong total such as 2999 when the right total is 3000.
2. **A fixed sleep.** `await sleep(300)` is too slow for a quick job and too short for a slow job. Instead, wait until the job is ready, with a time limit.
3. **A missing `await`.** `api.listProducts()` is async, and the code uses the answer too early.

```diagram
  fixed sleep:    |-- 300 ms --|  check        (job ready at 900 ms: too early)
  wait until:     |-- poll, poll, poll --| ready!  check
```

{{check:iv-round-debugging-quiz:q2}}

{{check:iv-round-debugging-quiz:q4}}

Say the problem and the fix for each helper before you type. Name them in order.

{{exercise:iv-round-debugging-boss}}

## Review your round

- [ ] Did I read the error message before I changed code?
- [ ] Did I say a guess out loud?
- [ ] Did I change one thing at a time?
- [ ] Did I run the code again after each change?
- [ ] Did I run it twice, or in another order, to test the fix?
- [ ] Can I say the cause in one sentence?

{{check:iv-round-debugging-quiz:q5}}

## Check yourself

The end quiz has five questions about the four problems and the order of your steps.

> **Interview connection:** "Tell me about a flaky test you fixed." A good answer names the symptom, the cause, how you proved the cause, and the fix. It also names what stops the problem from coming back.

## What you just unlocked

You practised the four usual problems in broken test code. You also practised saying your steps aloud. Next, practise the design round: `iv-round-design-verbal`.
