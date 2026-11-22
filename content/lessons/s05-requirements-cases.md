> **Mission:** By the end you can turn a one-line requirement into acceptance criteria, and write test cases with exact data and exact expected results.

## Hook

The product owner writes: "Free shipping on big orders." A developer builds it for totals above $50. The tester tries exactly $50 and gets charged for shipping.

Who is right? Nobody can say, because the requirement never said what "big" means.

Half of testing is making unclear sentences exact *before* anybody writes code or tests.

## Concept 1: requirement analysis and acceptance criteria

**Requirement analysis** means reading a requirement as a tester. What does it ask for? What is missing? What could be understood in two ways?

These questions find defects before they exist:

- Which numbers or limits are not written down? ("big", "fast", "many").
- What happens for wrong input, empty input, or values at the edges?
- Who can do this, and in which state of the system?
- How would I *know* it works? What can I see or measure?

**Acceptance criteria** are the answers. Each one is a statement that is clearly true or false. A popular format is Given / When / Then.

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

Look at what happened. The tester's questions became numbers ($50.00 *or more*) and clear rules for the edges.

If a requirement cannot become a clear acceptance criterion, you found a defect in the requirement itself. That is the cheapest kind of defect to fix.

In plain English: acceptance criteria say exactly when the feature counts as done.

> **Analogy:** a recipe that says "bake until done" is vague. A recipe that says "bake 25 minutes at 180 degrees until golden brown" is clear. Anyone can check the second one.

{{check:s05-requirements-cases-quiz:q1}}

Practise now. Read the requirement carefully and write the expected results for six inputs.

{{exercise:s05-requirements-cases-table}}

## Concept 2: test scenario versus test case

A **test scenario** says *what* to check, in one line. Example: "Verify that a shopper gets free shipping on a big order."

A **test case** says *how* to check it. It has the exact steps, data and expected result for one check. One scenario usually gives several test cases.

```diagram
 Scenario:  Shipping fee depends on the order total
     |
     +-- Case 1: total 49.99  -> fee 4.99    (small order edge)
     +-- Case 2: total 50.00  -> fee 0.00    (free-shipping edge)
     +-- Case 3: total 0.00   -> rejected    (invalid)
```

> **Analogy:** a scenario is a chapter title. A test case is a page with exact sentences. You can list chapter titles in minutes, but you can only run the pages.

## Concept 3: the parts of a good test case

A good test case answers the questions in this table. Then any teammate (or robot) can run it.

| Part | Question it answers | Example |
|---|---|---|
| Title | What does it check? | Wrong password is rejected with the standard message |
| Precondition | What must already be true? | User `user@example.test` exists, nobody is logged in |
| Test data | Which exact inputs? | email `user@example.test`, password `nope` |
| Steps | What do I do? | POST /api/login with the data |
| Expected result | What should happen (exact, and you can see it)? | status 401 and error "Invalid email or password" |
| Actual result | What really happened (filled in when you run it)? | status 200 and a token |

If expected equals actual, the case passes. If not, it fails, and you have evidence for a defect report.

**Test data** matters as much as the steps. The same steps with `Password123!` and with `nope` are two different cases.

> **Common mistake:** a vague expected result such as "login works" or "shows an error". Two people will disagree about whether the test passed. Write the status, the text and the value.

The cases below are real. The hidden runner sends your requests to the practice shop and compares the answer with your expected result. A weak expectation can never fail, and the debug mission shows this.

{{check:s05-requirements-cases-quiz:q2}}

## Debug mission

{{exercise:s05-requirements-cases-debug}}

The root cause was a weak oracle. An oracle is the part of a test that decides what the right answer is. Expecting only `status: 200` passes even when the search filters nothing.

A test must be able to **fail for the reason you care about**. Ask yourself this question. If the feature were broken, which line of this test would go red?

## Boss challenge

Write acceptance cases for a full requirement, as a real tester would. The runner checks them against the real shop and against two planted defects.

{{exercise:s05-requirements-cases-boss}}

## Check yourself

{{check:s05-requirements-cases-quiz:q3}}

> **Interview connection:** "How do you start testing a new requirement?" A good answer has these steps. Read the requirement for unclear words and missing limits. Ask questions. Write acceptance criteria. Derive scenarios. Then write cases with preconditions, data and exact expected results. Add that you review the criteria with the developer and the product owner before anything is built.

## What you just unlocked

You can take a sentence from a product owner and make it exact enough to test. Next you learn the *types* and *levels* of tests that these cases belong to.
