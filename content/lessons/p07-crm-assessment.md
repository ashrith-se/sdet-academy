> **Mission:** By the end you can fix a test that breaks on the second run and explain cleanup and reset. You also pass an independent assessment of the CRM rules and review your work with a checklist.

**Time:** about 25 minutes. **Needs:** `p07-crm-api-milestones`.

## Hook

A teammate writes a test that creates the customer "Rerun Test". It passes. The next day it fails with "This email is already used". The CRM is fine. The test left its customer behind. Every test that creates data must also remove it. This lesson shows you how. Then you take the final assessment of the CRM. All customers are made up.

## Concept 1: the failure scenario

The CRM keeps its data in memory. A customer that a test creates stays there. If the test uses a fixed email, the second run hits the duplicate rule.

```diagram
  run 1: create rerun.test@example.test -> 201   (customer 36 stays)
  run 2: create rerun.test@example.test -> 409   DUPLICATE_EMAIL
```

The best fix is a `finally` block. A **`finally` block** is code that runs at the end, also when the test fails. It is the right place for cleanup. The CRM has a route for this: `POST /api/crm/cleanup`. It removes every customer with an id above 35, so it removes what tests created.

> **Analogy:** You borrow a chair for the test. A good tester puts the chair back, even when the test fell over.

> **Common mistake:** putting the cleanup after the checks without a `finally` block. When a check fails, the cleanup never runs, and the next run fails too.

{{check:p07-crm-assessment-quiz:q1}}

This is your failure-scenario mission. Add the one cleanup line.

{{exercise:p07-crm-assessment-rerun}}

In plain English: a test that creates data must remove it, and it must do so also when it fails.

## Concept 2: cleanup is not reset

The CRM has two ways to get back to a clean state.

| Way | What it does | What it does not do |
|---|---|---|
| `POST /api/crm/cleanup` | removes customers with an id above 35 | does not bring back a seed customer that someone deleted |
| `POST /__reset` | puts the whole practice app back to its start, and logs everyone out | does not touch your lesson progress, your saved code or your mastery |

The reset affects only the practice app in memory. The academy keeps your progress somewhere else, and the reset never reads or changes it.

Example: a test deletes seed customer 3 and creates two customers. The cleanup route removes the two new customers. The list then has 34 customers, because customer 3 is still deleted. Only the reset brings customer 3 back and gives 35.

Only the roles sales and manager may use the cleanup route. A viewer gets 403.

> **Analogy:** Cleanup is sweeping up the mess that guests made. Reset is putting the whole room back to how it looked in the catalogue.

{{check:p07-crm-assessment-quiz:q2}}

{{exercise:p07-crm-assessment-cleanup}}

In plain English: use cleanup for what your test made, and use the reset to restore everything in the practice app.

## Concept 3: the final assessment

Now work alone. The rules of the CRM:

- A list is sorted by id. A page starts after the customers of the earlier pages.
- A filter keeps only customers that match all the filters.
- You may sort only by real columns. A bad column gives 400.
- A viewer may only read.
- Only a manager may delete, and only with `confirm=true`.
- An email is unique, whatever the letter case.
- An edit with PUT replaces the whole customer. A field that you leave out becomes empty.

The assessment has eleven checks and no table to copy from. Six planted defects must be caught. Think about each rule before you write a value.

> **Analogy:** The milestones were practice runs with a coach. This is the match.

{{exercise:p07-crm-assessment-rules}}

## Review checklist

- [ ] Does every requirement (R1 to R6) have at least one check?
- [ ] Does each check pass on the healthy CRM and fail on a CRM with a planted defect?
- [ ] Is each role tested with the same action, so you see who may and who may not?
- [ ] Are the list checks complete: total, first item, last page, a page past the end, a bad page size?
- [ ] Is search tested with other letter case and with no match?
- [ ] Does every test that creates data clean up in a `finally` block?
- [ ] Do the tests use different emails, or clean up, so a second run still passes?
- [ ] Is the difference between cleanup and reset written in your notes?
- [ ] Do the assertion messages say what was expected and what happened?
- [ ] Are all customers made up?

{{check:p07-crm-assessment-quiz:q3}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you keep tests independent when they create data?" A good answer names unique test data and cleanup in a `finally` block or a hook. It names a clean state before the run. It also names a check at the end that the data is back to the start.

## What you just unlocked

You finished Project 7. You can test a CRM with roles, validation, search and pages, you can keep your tests repeatable, and you know what the academy reset does. Next is Project 8, the insurance workflow.
