> **Mission:** Place any test on the right level (unit, component, integration, system, end to end), explain the test pyramid, and say why testing earlier (shift-left) is cheaper.

## Hook

A team has 400 end-to-end browser tests. The suite takes 90 minutes, fails randomly twice a week, and when it does fail nobody knows which of ten systems broke. Meanwhile a typo in the discount function would be caught by a 3-millisecond unit test that nobody wrote. The fix is not "more tests", it is tests at the right **level**.

## Concept 1: the five levels

A test level says *how much of the system is involved*. More parts means more realism, but also slower, flakier and harder to diagnose.

```diagram
   realism / cost / time / flakiness
        ^
  e2e   |  browser -> UI -> API -> DB      "a user buys something"
 system |  HTTP    -> whole running app    "POST /api/orders works"
 integr.|  service <-> real database        "order is saved and read back"
 compon.|  one module, neighbours faked     "cart widget with fake API"
  unit  |  one function                    "shipping(50) is 0"
        +-------------------------------->
          speed / precision / stability
```

- **Unit**: one function or class in isolation. Milliseconds, precise.
- **Component**: one module or UI component with neighbours replaced by **fakes** (test doubles).
- **Integration**: two or more *real* parts together: the service and its database, your code and a real third-party sandbox.
- **System**: the whole deployed application used through its interface (usually HTTP) without a browser.
- **End-to-end (E2E)**: the whole thing driven through a real browser like a user. Seconds each, the most realistic and the most fragile.

> **Analogy:** testing a car. Check a spark plug on the bench (unit). Test the engine on a stand (component). Connect the engine to the gearbox (integration). Run the whole car on a track (system). Hand the keys to a driver for a trip across town (e2e). You would never find a bad spark plug only by driving across town: you would just know "the trip failed".

{{check:s05-test-levels-quiz:q1}}

{{exercise:s05-test-levels-classify}}

## Concept 2: the test pyramid

The **test pyramid** says: have **many** fast, cheap tests at the bottom, **fewer** in the middle, and **a handful** of end-to-end tests at the top.

```diagram
            /\          few E2E     (slow, realistic, fragile)
           /  \
          /----\        some integration / system
         /      \
        /--------\      MANY unit and component tests
       /__________\     (fast, precise, stable)

   The ice-cream cone is the anti-pattern:   lots of E2E on top,
   few unit tests below. It is slow, flaky and hard to debug.
```

Why? Because a failing unit test says *which function*, a failing E2E test says "something, somewhere, broke". If one business rule (discount tiers) has 12 cases, testing all 12 through the browser costs minutes; testing them as unit tests costs milliseconds. Keep E2E for the few journeys where the *integration of everything* is the point (login, search, buy).

> **Common mistake:** "the pyramid means no E2E tests". No: it means E2E tests are expensive, so each one must earn its place, and you do not use them to test rules that a unit test can check.

{{check:s05-test-levels-quiz:q2}}

## Concept 3: shift-left and continuous testing

**Shift-left** means moving testing earlier on the timeline (to the left): review requirements, test units while coding, run checks on every commit, instead of discovering everything in a big test phase at the end. **Continuous testing** means the tests run automatically all the time (on every push, on every merge, nightly), so feedback arrives in minutes while the developer still remembers the change.

```diagram
  idea -> requirement -> code -> merge -> staging -> production
    ^         ^           ^        ^         ^           ^
  question  review     unit tests  CI:     e2e/smoke   monitoring
  the idea  criteria   (seconds)  integr.  (minutes)   and alerts
  (cost of fixing a bug rises as you move right)
```

The cost of a defect rises steeply the later it is found. That is why a tester who reviews the requirement and a unit-test-minded developer are worth more than a long testing phase.

{{check:s05-test-levels-quiz:q3}}

## Debug mission

Dashboards often summarise how healthy the pyramid is. This one gives the wrong answer.

{{exercise:s05-test-levels-debug}}

Root cause: `a >= b >= c` is not a chain in JavaScript. It evaluates `a >= b` first (a boolean) and then compares that boolean with `c`. Always write two comparisons joined by `&&`. A tool that reports "healthy" when it is not is worse than no tool.

## Boss challenge

{{exercise:s05-test-levels-boss}}

## Check yourself

{{check:s05-test-levels-quiz:q4}}

> **Interview connection:** "Explain the test pyramid and where you would put Playwright tests." A strong answer: many fast unit tests, fewer integration/API tests, few E2E; business rules go low, user journeys and critical integrations go in Playwright; and Playwright can also test APIs and mock the network, so it often covers the middle layers cheaply too. Mention shift-left: tests run on every commit in CI.

## What you just unlocked

You can decide *where* a test belongs and argue for it with cost and diagnosis in mind. Next: the techniques that choose *which inputs* to use.
