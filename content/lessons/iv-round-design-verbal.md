> **Mission:** By the end you can choose a test strategy for a new feature and explain it in five minutes. You can name the trade-offs and the gaps.

**Time:** about 40 minutes. **Needs:** `s20-risk-strategy-roi` and `s20-test-pyramid-doubles`.

## Hook

The interviewer says: "The shop will add gift cards at checkout. How would you test it?" There is no code and no page. You have a few minutes to think and a few minutes to explain. Many people find this round the hardest, because there is no single right answer. This lesson gives you a structure to follow. The data is made up.

## The round format

This is a **timed round**. It is a conversation about design.

- **Give yourself about 25 minutes** for a real design round. In this lesson the tasks have timers of 5, 10 and 25 minutes, so the lesson takes longer. The last task includes time to say your answer out loud.
- You write structured answers in code files. They are checked by rules, like a checklist.
- A real design round is spoken. This academy cannot hear you.

**What interviewers look at**

- Do you ask what the risks are before you choose tests?
- Do you pick the lowest test level that finds the problem?
- Do you name what to fake and what to test for real?
- Do you say what you give up (trade-offs) and what you do not cover (gaps)?
- Are your numbers right?
- Is your answer in a clear order?

```diagram
  1 context    what is the feature?
  2 risks      what can go wrong, and how bad is it?
  3 approach   which tests, at which levels, with which data?
  4 trade-offs what did I choose, what did it cost?
  5 limits     what do I not cover?
```

**What this academy can and cannot check.** It can check facts, numbers, order and structure. It cannot hear you. It cannot judge how clear your words are. Treat the checklist as a safety net, then say the answer out loud, record yourself, or ask a person to listen.

In plain English: a good design answer has a clear order, correct numbers and an honest list of gaps.

## How to think aloud

- Use the five steps above as headings in your voice: "First the context. Then the risks."
- Give numbers when you can: "I chose 5 tests that take 20 minutes."
- For each choice, say the cost: "This is fast, and the cost is that no test reads the real page."
- End with the limits: "I do not cover the words on the page."

> **Analogy:** A design answer is a map with a legend. The listener knows where they are, what is marked, and what is missing.

## Code you will see

| You will see | It means |
|---|---|
| `'unit'`, `'api'`, `'e2e'` | the three test levels |
| `{ id, area, level, minutes }` | a candidate test |
| `reduce((sum, t) => sum + t.minutes, 0)` | add the minutes of a list |
| `likelihood x impact` | the risk score of an area |
| `// 👉 YOUR TURN` | the place you change |

## Task 1: the right level for each check (5 minutes)

A **test level** says how big the tested piece is. A **unit** test checks one small function. An **api** test sends a real request to a server. An **e2e** (end to end) test opens the real page in a browser. Higher levels are slower and more often flaky.

```diagram
  e2e   few    slow    most real
  api   some   fast
  unit  many   fastest least real
```

For the gift card feature, think about five checks. A calculation needs only a function. A rule of the server needs a request. Words on the page need the page.

> **Common mistake:** testing everything end to end because it feels real. It is slow, and a failure does not say where the problem is.

{{check:iv-round-design-verbal-quiz:q1}}

{{exercise:iv-round-design-verbal-levels}}

In plain English: use the lowest level that can still find the problem.

## Task 2: review a plan (10 minutes)

A teammate wrote a plan. Four things are wrong. Two of them are numbers. When you review a plan, add up the numbers yourself. Never trust a total that you did not work out.

Here is the check for the end-to-end share. The tests take 4, 5 and 12 minutes. The total is 21. Half is 10.5. The slow test takes 12, which is too much.

{{check:iv-round-design-verbal-quiz:q2}}

Also check what is faked. An outside organization that is slow and costs money is faked. Your own server is not. Also check the claim at the end. An honest claim names a gap.

{{check:iv-round-design-verbal-quiz:q3}}

Your debug mission is to fix the plan.

{{exercise:iv-round-design-verbal-plan}}

In plain English: add the numbers up yourself, and fake only what you do not control.

## Task 3: a design answer you can say aloud (25 minutes)

This is the boss task. You have 25 minutes of test time for the gift card feature. You choose tests, say what is faked, plan the data, name two trade-offs and list the gaps. Then you write an outline for a 5-minute spoken answer.

Use the risk score to choose. Likelihood and impact are numbers from 1 to 5. The score is likelihood times impact. Cover the high scores first. Test the highest score at two levels.

```diagram
  area              score
  balance-rules     4 x 5 = 20   <- test at two levels
  card-limit-rule   3 x 4 = 12
  provider-outage   2 x 5 = 10
  expiry            3 x 3 =  9
  page-messages     4 x 2 =  8
```

A **trade-off** is a choice with a price. "I use api tests for the card rules. The benefit is speed. The cost is that no test reads the real page." Always say both parts.

{{check:iv-round-design-verbal-quiz:q4}}

After the exercise is green, say your answer out loud in 5 minutes.

{{check:iv-round-design-verbal-quiz:q5}}

{{exercise:iv-round-design-verbal-brief}}

## Review your round

- [ ] Did I name the risks before the tests?
- [ ] Did I use the lowest level that finds each problem?
- [ ] Did I say what is faked and what is real, and why?
- [ ] Did I say how data is made and cleaned up?
- [ ] Did I give at least two trade-offs with a cost for each?
- [ ] Did I list what is not covered?
- [ ] Did I add up my numbers myself?
- [ ] Did I say it out loud, in order?

## Check yourself

The end quiz has five questions about faking, numbers, honest claims, order and what the academy can check.

> **Interview connection:** "How would you test a feature that calls an outside service?" A good answer fakes the outside service, tests the own server for real, covers the edges, and says what is not covered. It also says what would make the fake wrong over time, and how to catch that, for example a small contract check.

## What you just unlocked

You practised the structure of a design round. You can choose tests by risk, check the numbers, and state the gaps. Next, try the mock interviews in the Interview Centre. They combine questions, a round and a spoken answer. The academy does not promise any result in a real interview.
