> **Mission:** By the end you can name the kind of test you are writing, such as positive, negative or boundary, and choose which group to run and when.

## Hook

A developer merges a one-line fix at 17:55. What should the team do?

- Run all 3,000 tests? That takes two hours.
- Try only the thing that changed? That takes two minutes.
- Check only that the site is alive? That takes 30 seconds.

The right answer depends on the *type* of test. Each type answers a different question at a different price.

## Concept 1: positive, negative and boundary tests

These three words describe the *input* you choose.

- **Positive test**: valid input, and you expect success. Example: add 5 items, and the cart shows 5.
- **Negative test**: invalid input, and you expect a rejection or a clear error. Example: add the text 'banana'. The shop says no and nothing changes.
- **Boundary test**: input exactly on the edge of what is allowed, or right next to it. Example: add 99, then 100.

```diagram
   negative          boundary    positive     boundary      negative
 (-50, "banana")   (0)  (1)    (5, 20, 60)   (99) (100)    (1000)
 -----------------|----|-------------------|----|----------------->
                  edge                      edge
                  <-------- valid 1..99 ------->
```

In plain English: positive means "this should work", negative means "this should be refused", and boundary means "this sits on the edge".

> **Analogy:** a bouncer at a club. Positive: a person with a real ticket walks in. Negative: a person with a fake ticket must be stopped. Boundary: a person who turns 18 today, tonight.

A healthy test set has all three. Beginners write mostly positive tests because they feel good. But defects often hide in the other two.

{{check:s05-test-types-quiz:q1}}

{{exercise:s05-test-types-classify}}

> **Common mistake:** calling every invalid input a "boundary". Boundary means *exactly at the edge*, or right next to it. The value -50 is a negative test. The values 0 and 100 are next to the edges, so they are boundary tests.

## Concept 2: smoke, sanity and regression

These three words describe *why* and *when* you run a group of tests.

- **Smoke test**: a tiny, fast set of tests for the most important paths. Does the build start? Can I log in? Does the home page load? If smoke fails, running more tests is pointless. The name comes from electronics. You switch the device on and see if smoke comes out.
- **Sanity test**: a short, quick check of the area that **just changed**, after a small fix. Example: is the cart total right again?
- **Regression test**: a broad run that checks that **old behaviour still works** after a change. It is slow, so we automate it and run it on a schedule or in the pipeline.

```diagram
  new build
     |
     v
  SMOKE   (30 s, critical paths)  --fail--> stop, reject the build
     |
     v
  SANITY  (2 min, changed area)   --fail--> back to the developer
     |
     v
  REGRESSION (hours, everything)  --> release decision
```

In plain English: smoke asks "is it alive?", sanity asks "does the fix work?", and regression asks "did we break anything else?".

{{check:s05-test-types-quiz:q2}}

## Concept 3: functional, integration and acceptance

- **Functional testing** checks *what the software does* against the requirements. Example: with a coupon, the total goes down. The other family is **non-functional** testing. It checks *how well* the software works, for example how fast or how secure it is. You meet this in the last lesson of this stage.
- **Integration testing** checks that **parts work together**. Examples are the order service with the real database, or the cart with the payment provider.
- **Acceptance testing** checks that the product meets the **business need**. It is usually done by the customer, or together with the customer. Example: can a shopper really buy something?

These groups overlap on purpose. One test can be functional, a regression test and a smoke test at the same time. Each word answers a different question:

- *What* is checked? Functional.
- *Which parts*? Integration.
- *For whom*? Acceptance.
- *When and how much*? Smoke, sanity, regression.

{{check:s05-test-types-quiz:q3}}

## Debug mission

{{exercise:s05-test-types-debug}}

A single `=` instead of `===` is one of the most famous bugs in JavaScript. Here it made every test "critical" *and* changed the data without any warning. Linters and code reviews can catch it. So can tests that check the input is not changed.

## Boss challenge

Combine all three. Run smoke first, then sanity on the change, then regression for the rest. No test may run twice.

{{exercise:s05-test-types-boss}}

## Check yourself

{{check:s05-test-types-quiz:q4}}

> **Interview connection:** "What is the difference between smoke, sanity and regression testing?" A strong answer explains all three with their cost and when they run. Smoke is wide and shallow, on the critical paths: is the build testable? Sanity is narrow and deeper, on the changed area: does the fix work? Regression is wide and deep: did we break anything? Then say which ones are automated and where they run in the pipeline.

## What you just unlocked

You can describe any test by its input and its purpose. Next come test *levels*: where in the system a test looks, and why a few big tests are worse than many small ones.
