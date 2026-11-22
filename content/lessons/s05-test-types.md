> **Mission:** Name the kind of test you are writing (positive, negative, boundary; smoke, sanity, regression, functional, integration, acceptance) and choose which kind to run, and when.

## Hook

A developer merges a one-line fix at 17:55. Should the team re-run all 3,000 tests (two hours), or just try the thing that changed (two minutes)? Or only check that the site is alive (30 seconds)? The right answer is "it depends on the *type* of test": each type answers a different question at a different price.

## Concept 1: positive, negative and boundary tests

These three describe the *input* you choose:

- **Positive test**: valid input, expected success. "Add 5 items; the cart shows 5."
- **Negative test**: invalid input, expected rejection or a clear error. "Add the text 'banana'; the shop says no and nothing changes."
- **Boundary test**: input on or right beside the edge of what is allowed. "Add 99, then 100."

```diagram
   negative          boundary    positive     boundary      negative
 (-50, "banana")   (0)  (1)    (5, 20, 60)   (99) (100)    (1000)
 -----------------|----|-------------------|----|----------------->
                  edge                      edge
                  <-------- valid 1..99 ------->
```

> **Analogy:** a bouncer at a club. Positive: someone with a valid ticket walks in. Negative: someone with a fake ticket must be stopped. Boundary: the person who turns 18 today, tonight.

A healthy test set contains all three. Beginners write mostly positive tests because they are satisfying; defects hide in the other two.

{{check:s05-test-types-quiz:q1}}

{{exercise:s05-test-types-classify}}

> **Common mistake:** calling every invalid input a "boundary". Boundary means *exactly at the edge*. -50 is negative; 0 and 100 (next to the edges) are boundary tests.

## Concept 2: smoke, sanity and regression

These describe *why and when* you run a group of tests:

- **Smoke test**: a tiny, fast set on the most critical paths. "Does the build start, can I log in, does the home page load?" If smoke fails there is no point running anything else. The name comes from electronics: power it on and see whether smoke comes out.
- **Sanity test**: a narrow, quick check of the area that **just changed**, after a small fix. "Is the cart total right again?"
- **Regression test**: a broad run to see that **old behaviour still works** after a change. Slow, so it is automated and run on a schedule or in the pipeline.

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

{{check:s05-test-types-quiz:q2}}

## Concept 3: functional, integration and acceptance

- **Functional testing** checks *what the software does* against requirements ("with a coupon the total goes down"). The opposite family, **non-functional** testing, checks *how well* it does it: speed, security, accessibility (you will meet these in the last lesson of this stage).
- **Integration testing** checks that **parts work together**: the order service and the real database, the cart and the payment provider.
- **Acceptance testing** checks that the product meets the **business need**, usually by or with the customer: "can a shopper really buy something?"

These categories overlap on purpose: a single test can be functional, a regression test and a smoke test at once. The words describe different questions: *what* is checked (functional), *which parts* (integration), *for whom* (acceptance), *when and how much* (smoke, sanity, regression).

{{check:s05-test-types-quiz:q3}}

## Debug mission

{{exercise:s05-test-types-debug}}

A single `=` instead of `===` is one of the most famous bugs in JavaScript. Here it silently made every test "critical" *and* changed the data. Linters and code review catch it, and so do tests that check the input is untouched.

## Boss challenge

Combine all three: smoke first, then sanity on the change, then regression for the rest, with no test run twice.

{{exercise:s05-test-types-boss}}

## Check yourself

{{check:s05-test-types-quiz:q4}}

> **Interview connection:** "What is the difference between smoke, sanity and regression testing?" A strong answer gives all three with their cost and trigger: smoke is broad and shallow on critical paths (is the build testable?), sanity is narrow and deeper on the changed area (does the fix work?), regression is broad and deep (did we break anything?), and says which are automated and where they run in the pipeline.

## What you just unlocked

You can describe any test by its input style and its purpose. Next: *levels*, where in the system a test looks, and why a few big tests are worse than many small ones.
