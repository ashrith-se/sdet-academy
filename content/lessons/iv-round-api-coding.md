> **Mission:** By the end you can write API checks for a small service in a timed round. You can also show that each check fails when the service is broken.

**Time:** about 35 minutes. **Needs:** `p06-bank-api-milestones` and `s18-api-assertions-validation`.

## Hook

The interviewer says: "Here is a bank API with a login and transfers. Write tests for the rules. You have 30 minutes." There is no page to look at. You have a few endpoints and a list of rules. This lesson is a safe copy of that round. The Practice Bank uses fake money and made-up people.

## The round format

This is a **timed round**. You write API checks with real requests.

- **Give yourself about 30 minutes** for the whole round. The tasks below have their own timers: 8, 8 and 15 minutes.
- These exercises are quick. Each runs in a few seconds, so you can run often.
- You can write JavaScript or TypeScript.

**What interviewers look at**

- Do you log in first and send the token with each request?
- Do you check the status code and the body, and the effect on the data?
- Do you test the edges: exactly the limit, one cent over, zero, negative?
- Do you check who may do what (roles)?
- Can your checks run twice, with the same result?
- Do your messages say what was expected and what happened?

```diagram
  login --> token --> request --> check status
                          |           |
                          |           +--> check body
                          +-------------> check the effect (balance, log)
```

This academy cannot judge how well you speak. It runs your checks on the healthy bank and on banks with planted defects. A check that passes on a broken bank is not validated.

In plain English: look at the money, not only at the status code.

## How to think aloud

- Start with the rules: "I have six rules. I will write one check for each."
- Make the happy path work first. It proves your login and your base URL.
- Say the expected status and why: "A limit is a state conflict, so 409."
- After each check, ask: "Which defect would this catch?"

> **Analogy:** An API check is a customs officer. It does not only ask "did the box arrive?". It opens the box and looks inside.

## Code you will see

| You will see | It means |
|---|---|
| `await fetch(url, { method, headers, body })` | send a real request |
| `Authorization: Bearer <token>` | the header that proves you logged in |
| `assert.equal(actual, wanted, message)` | fail with the message when the two are not equal |
| `res.body.code` | the short error name in the answer, such as `SAME_ACCOUNT` |
| `// 👉 YOUR TURN` | the place you change |

Status codes the bank uses: **201** created, **403** wrong role, **405** method not allowed, **409** state conflict (such as a limit), **422** bad input.

## Task 1: the daily limit (8 minutes)

The rule: a customer may send 5000.00 per day. In cents that is 500000. Exactly 500000 is allowed. 500001 is refused.

Two checks cover the edge:

```diagram
  amount 500001  -> status 409, code DAILY_LIMIT_EXCEEDED
  amount 500000  -> status 201 (created)
```

The two amounts are next to the limit. Edges are where defects hide.

{{check:iv-round-api-coding-quiz:q1}}

{{exercise:iv-round-api-coding-limit}}

In plain English: test the number on each side of the limit.

## Task 2: the check that trusts the status code (8 minutes)

Here is a check:

```js
assert.equal(confirmed.status, 200);
```

It passes when the bank answers 200. It also passes when the bank forgets to take the money from the sender. The status says the call was accepted. It does not say what happened to the data.

A better check reads the balance before and after. It works out the wanted value from the start of this run, so it also works on the second run.

```diagram
  before = 800000
  transfer 5000
  after  = 795000      wanted = before - 5000
```

> **Common mistake:** writing `795000` as a fixed number. It works once. After a second run the start is different, and the check fails for no real reason.

{{check:iv-round-api-coding-quiz:q2}}

{{check:iv-round-api-coding-quiz:q3}}

Your debug mission is to strengthen this check.

{{exercise:iv-round-api-coding-weak}}

In plain English: check what happened to the data, and work out the wanted value from the start.

## Task 3: four rules, four checks (15 minutes)

This is the boss task. The rules:

- **A:** the auditor may only read. A transfer by the auditor gives 403.
- **B:** a negative amount gives 422.
- **C:** the same account on both sides gives 422 and the code `SAME_ACCOUNT`.
- **D:** each confirmed transfer is in the audit log.

The requests are written for you. You write what the bank must answer. Give every check a message that teaches: what you expected and what the bank did.

> **Common mistake:** a message such as `'wrong status'`. A good message says: `Rule A: the auditor must be refused with 403, but the bank answered 201.`

The academy now runs your checks on four broken banks. Each has one defect. If a check cannot see the defect, the exercise is not validated.

{{check:iv-round-api-coding-quiz:q4}}

{{exercise:iv-round-api-coding-rules}}

## Review your round

- [ ] Does every rule have at least one check?
- [ ] Does each check pass on the healthy bank?
- [ ] Does each check fail on a bank with a planted defect?
- [ ] Do the checks look at the data, not only at the status code?
- [ ] Are the edges tested?
- [ ] Do the checks pass on a second run?
- [ ] Do the messages say what was expected and what happened?

{{check:iv-round-api-coding-quiz:q5}}

## Check yourself

The end quiz has five questions about status codes, weak checks, wanted values and how to plan the round.

> **Interview connection:** "How would you test a transfer endpoint?" A good answer covers the happy path, the edges of the limit, bad input, the role rules, and the effect on the balances and the audit log. It also names how the checks stay repeatable.

## What you just unlocked

You practised three API tasks in a timed format. You also practised the habit of proving that a check can fail. Next, practise the debugging round: `iv-round-debugging`.
