> **Mission:** Turn a one-line requirement into acceptance criteria, scenarios and precise test cases (with preconditions, test data and expected results) that a real run can check.

## Hook

The product owner writes: "Free shipping on big orders." A developer builds it for totals above $50. The tester tries $50 exactly, and gets charged. Who is right? Nobody can say, because the requirement never said what "big" meant. Half of testing is making fuzzy sentences precise *before* anybody writes code or tests.

## Concept 1: requirement analysis and acceptance criteria

**Requirement analysis** means reading a requirement as a tester: What is it asking for? What is missing? What could be understood in two ways? A few questions that find defects before they exist:

- Which numbers or limits are not written down? ("big", "fast", "many")
- What happens for invalid input, empty input, or the edges?
- Who can do this, and in which state of the system?
- How would I *know* it works, in terms I can observe?

**Acceptance criteria** are the answers, written as statements that are clearly true or false. A popular format is Given / When / Then:

```diagram
 Requirement:  "Free shipping on big orders."          (fuzzy)

 Acceptance criteria:
   AC1  Given an order total of $50.00 or more
        When the customer views the checkout
        Then shipping costs $0.00
   AC2  Given an order total below $50.00 (but above $0)
        When the customer views the checkout
        Then shipping costs $4.99
   AC3  Given an order total of $0
        When the customer tries to order
        Then the order is rejected
```

Notice how the tester's questions turned into numbers ($50.00 *or more*) and into behaviour for the edges. If a requirement cannot become a clear acceptance criterion, you have found a defect in the requirement itself, the cheapest kind to fix.

> **Analogy:** a recipe that says "bake until done" versus "bake 25 minutes at 180 degrees until golden brown". The second one can be checked by anyone.

{{check:s05-requirements-cases-quiz:q1}}

Practise: read the requirement carefully and write the expected results for six inputs.

{{exercise:s05-requirements-cases-table}}

## Concept 2: test scenario versus test case

A **test scenario** is *what* to check, a one-line story: "Verify that a shopper gets free shipping on a big order." A **test case** is *how*: the exact steps, data and expected result needed to check one thing. One scenario usually fans out into several cases.

```diagram
 Scenario:  Shipping fee depends on the order total
     |
     +-- Case 1: total 49.99  -> fee 4.99    (small order edge)
     +-- Case 2: total 50.00  -> fee 0.00    (free-shipping edge)
     +-- Case 3: total 0.00   -> rejected    (invalid)
```

> **Analogy:** a scenario is a chapter title, a test case is a page with exact sentences. You can brainstorm chapters in minutes, but only pages can be executed.

## Concept 3: the anatomy of a good test case

A well-formed test case answers these questions, so any teammate (or robot) could run it:

| Part | Question it answers | Example |
|---|---|---|
| Title | What does it check? | Wrong password is rejected with the standard message |
| Precondition | What must already be true? | User `user@example.test` exists, nobody is logged in |
| Test data | Which exact inputs? | email `user@example.test`, password `nope` |
| Steps | What do I do? | POST /api/login with the data |
| Expected result | What should happen (observable and exact)? | status 401 and error "Invalid email or password" |
| Actual result | What really happened (filled in when run)? | status 200 and a token |

If expected equals actual the case passes; otherwise it fails and you have evidence for a defect report. **Test data** matters as much as steps: the same steps with `Password123!` and with `nope` are two different cases.

> **Common mistake:** a vague expected result such as "login works" or "shows an error". Two people will disagree about whether it passed. Write the status, the text, the value.

Below, the cases are real: the hidden runner sends your requests to the practice shop and compares the answer with your expected result. Weak expectations cannot fail, which is exactly what this debug mission shows.

{{check:s05-requirements-cases-quiz:q2}}

## Debug mission

{{exercise:s05-requirements-cases-debug}}

The root cause was a test with a weak oracle: expecting only `status: 200` passes whether or not the search filters anything. A test must be able to **fail for the reason you care about**. A useful self-check: "If the feature were broken, which line of this test would go red?"

## Boss challenge

Write acceptance cases for a full requirement, as a real tester would hand them over. The runner checks them against the real shop and against two planted defects.

{{exercise:s05-requirements-cases-boss}}

## Check yourself

{{check:s05-requirements-cases-quiz:q3}}

> **Interview connection:** "How do you start testing a new requirement?" A good answer: read it for ambiguity and missing limits, ask clarifying questions, write acceptance criteria, derive scenarios, then cases with preconditions, data and exact expected results; mention you review the criteria with the developer and product owner before building anything.

## What you just unlocked

You can take a sentence from a product owner and turn it into something precise enough to test. Next: the *types* and *levels* of tests those cases belong to.
