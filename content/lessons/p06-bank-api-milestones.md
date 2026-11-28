> **Mission:** By the end you can test the Practice Bank in four steps. First, who may see which account. Second, the two steps of a transfer. Third, the account history. Fourth, one check that uses both the API and the pages.

**Time:** about 25 minutes. **Needs:** `s18-api-projects` and `s18-api-auth-authz`.

## Hook

A bank team ships a new transfer feature. The test says "transfer works". But the test only looked at the status code. The money left the sender and never arrived. Another customer could also read the first customer's account. A good project test checks the money, the roles and the history, not only the status.

This is **Project 6**. It uses the Practice Bank. The bank is a small local app that runs on your computer. All people, accounts and money are made up. No real bank is involved.

## The project brief

Every project in this academy has the same parts. Here they are for the bank.

| Part | For the Practice Bank |
|---|---|
| Requirements | R1 Customers log in and see only their own accounts. R2 A customer adds beneficiaries (people who may receive money). R3 A transfer is created first and confirmed second. R4 A customer may send at most 5000.00 per day. R5 The history shows the newest row first. R6 An auditor reads an audit log and cannot change anything. |
| Synthetic data | Three people, three accounts, 12 history rows, all made up. |
| Local app | Pages under `/bank/...` and an API under `/api/bank/...`. |
| Starter tests | The four milestone exercises in this lesson. |
| Acceptance criteria | Every requirement has at least one check. Each check passes on the healthy bank and fails on a bank with a planted defect. |
| Independent challenges | The cross-check at the end of this lesson, and the final assessment in the next lesson. |

The next lesson has the failure scenario, the cleanup task, the final assessment and the review checklist.

## The data you test

| Email | Password | Role |
|---|---|---|
| `cust@example.test` | `Bank123!` | customer (Casey Customer) |
| `cust2@example.test` | `Bank123!` | customer (Robin Second) |
| `audit@example.test` | `Bank123!` | auditor (Alex Auditor) |

| Account | Owner | Balance in cents | Balance in dollars |
|---|---|---|---|
| ACC-1001 | Casey | 800000 | $8,000.00 |
| ACC-1002 | Casey | 1500000 | $15,000.00 |
| ACC-2001 | Robin | 300000 | $3,000.00 |

The API counts money in **cents**, which are whole numbers. So 5000 cents is $50.00. The pages show dollars. The daily limit is 500000 cents.

The error answers use these status codes:

| Status | Meaning in the bank |
|---|---|
| 200, 201 | good, and created |
| 400 | bad query text, for example `page=0` |
| 401 | not logged in |
| 403 | logged in, but the wrong role or somebody else's data |
| 404 | not found |
| 409 | state conflict: a limit, or already confirmed |
| 422 | bad input in the body, for example a negative amount |
| 405 | method not allowed |

## How the milestone exercises work

Each milestone has a function called `observe`. It sends real requests to the bank. You do not change it. Below it is a block called `expected`. You write what a healthy bank must answer. The hidden test then checks two things. First, your answers are right. Second, the real bank gives those answers. A bank with a planted defect must fail the second check.

In plain English: you predict the answers of a healthy bank, and the test checks your prediction against the real bank.

## Code you will see

| Code | Plain meaning |
|---|---|
| `await call(base, 'GET', '/accounts', undefined, token)` | send one request and wait for the answer |
| `{ status, body }` | the status code and the data of the answer |
| `token` | the proof of login, sent in the `Authorization` header |
| `expected = { goodLogin: 200 }` | your prediction for one answer |

## Concept 1: roles and ownership

Two checks protect every account. The first is **authentication**: who are you? A wrong or missing login gives 401. The second is **authorisation**: what may you do? A wrong role, or somebody else's data, gives 403.

```diagram
  no token ................... 401  "I do not know you"
  customer -> own account .... 200
  customer -> ACC-2001 ....... 403  "not yours"
  auditor  -> /accounts ...... 403  "wrong role"
```

> **Analogy:** A hotel key card opens your room only. The front desk first checks who you are (401). The lift then checks which floor your card allows (403).

Casey must see exactly two accounts. A planted defect lets Casey see Robin's account too. Only a check on the exact number catches it.

{{check:p06-bank-api-milestones-quiz:q1}}

{{exercise:p06-bank-api-milestones-login}}

In plain English: 401 means "who are you?" and 403 means "you may not".

## Concept 2: a transfer has two steps

A transfer first gets **created**. Then it gets **confirmed**. After create, the status is `pending` and no money moves. After confirm, the sender has less money and the receiver has more.

```diagram
  POST /transfers          -> 201  status "pending"   balance unchanged
  POST /transfers/ID/confirm -> 200  status "completed" sender -5000
  POST /transfers/ID/confirm -> 409  ALREADY_CONFIRMED
```

The receiver must be one of your own accounts or one of your **beneficiaries**. A beneficiary is a saved receiver. A receiver that is neither is refused with 422.

Example: Casey sends 5000 cents from ACC-1001 to ACC-1002. After confirm, ACC-1001 has 795000 and ACC-1002 has 1505000. A planted defect forgets to take the money from the sender. A test that reads only the status code of confirm would not notice. A test that reads the balance does.

> **Analogy:** Create is filling in a bank slip. Confirm is handing it over the counter. The slip alone moves nothing.

> **Common mistake:** checking only that the confirm call answers 200. Always check the balances of both accounts too.

{{check:p06-bank-api-milestones-quiz:q2}}

{{exercise:p06-bank-api-milestones-transfer}}

In plain English: create changes nothing, confirm moves the money, and you must check the balances.

## Concept 3: the account history

The history lists the credits (money in) and debits (money out) of one account. The newest row comes first. The page size is five rows. Call `GET /api/bank/accounts/ACC-1001/transactions`. The answer looks like this:

```diagram
  { items: [ 5 rows, newest first ],
    total: 12, page: 1, pageSize: 5 }
  ?page=3        -> 2 rows left
  ?type=credit   -> total 4
  ?page=0        -> 400 INVALID_QUERY
```

> **Analogy:** The history is a bank statement. You expect the last thing you did at the top.

A page past the end of the data is also a good check. Here the bank has 12 rows. Page 3 has the last 2.

{{check:p06-bank-api-milestones-quiz:q3}}

{{exercise:p06-bank-api-milestones-history}}

In plain English: the history is newest first, five rows per page, and a bad page number gives 400.

## Concept 4: one fact, two places

The best project tests check one fact in two places. Here the API makes a transfer, and the pages must show the same result. The browser and the API share the same login cookie when you use `page.request`.

```diagram
  API:  create + confirm 5000 cents
        |
        v
  Page: /bank/accounts   shows $7,950.00
  Page: /bank/history    shows "13 transactions", newest row first
```

Honest limit: this lesson checks the account page and the history page. The audit page for the auditor is read by the API in the final assessment.

This exercise is your first independent challenge. It is a real Playwright test that opens a browser. It takes 20 to 40 seconds.

{{exercise:p06-bank-api-milestones-crosscheck}}

In plain English: make the data with the API, and then look at it with the browser.

## Check yourself

The end quiz has five questions about roles, the two steps, the history and the cross-check.

> **Interview connection:** "How do you test a money transfer?" A good answer names the steps (create, then confirm), the balances of both accounts, the limit and its edge, the roles, and the history or audit entry. It also says that you use fake money and a reset between tests.

## What you just unlocked

You tested the main road of a small bank: roles, transfer, history and a cross-check. Next is the failure scenario, the cleanup task and the final assessment.
