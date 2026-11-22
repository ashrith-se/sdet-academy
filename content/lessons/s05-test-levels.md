> **Mission:** By the end you can place a test on the right level, explain the test pyramid, and say why testing early is cheaper.

## Hook

A team has 400 end-to-end browser tests. The suite takes 90 minutes. It fails at random twice a week. When it fails, nobody knows which of ten systems broke.

Meanwhile, a typo in the discount function would be caught by a unit test that runs in 3 milliseconds. Nobody wrote that test.

The fix is not "more tests". The fix is tests at the right **level**.

## Concept 1: the five levels

A test level says *how much of the system* a test uses. More parts make a test more realistic. But more parts also make it slower, less stable and harder to diagnose.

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

- **Unit**: one function or class on its own. It takes milliseconds and points to the exact problem.
- **Component**: one module or UI component. Its neighbours are replaced by **fakes** (also called test doubles). A fake is a simple stand-in for a real part.
- **Integration**: two or more *real* parts together. Examples are a service with its database, or your code with a real third-party test service.
- **System**: the whole running application, used through its interface (usually HTTP) without a browser.
- **End-to-end (E2E)**: the whole application, driven through a real browser like a user. Each test takes seconds. It is the most realistic level and the most fragile.

> **Analogy:** testing a car. You check a spark plug on a bench (unit). You test the engine on a stand (component). You connect the engine to the gearbox (integration). You run the whole car on a track (system). You give the keys to a driver for a trip across town (e2e). A bad spark plug is hard to find on the trip. You only learn that "the trip failed".

{{check:s05-test-levels-quiz:q1}}

{{exercise:s05-test-levels-classify}}

## Concept 2: the test pyramid

The **test pyramid** is a shape that shows how many tests to write at each level. Write **many** fast, cheap tests at the bottom. Write **fewer** in the middle. Write **only a handful** of end-to-end tests at the top.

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

Why this shape? A failing unit test tells you *which function* is wrong. A failing E2E test only says that something, somewhere, broke.

Here is an example. Say one business rule, the discount tiers, has 12 cases. Testing all 12 through the browser takes minutes. Testing them as unit tests takes milliseconds.

Keep E2E tests for the few journeys where everything working together is the point, such as login, search and buy.

In plain English: test each rule at the lowest level that can still find the bug.

> **Common mistake:** thinking "the pyramid means no E2E tests". That is wrong. E2E tests are expensive, so each one must earn its place. Do not use E2E tests for rules that a unit test can check.

{{check:s05-test-levels-quiz:q2}}

## Concept 3: shift-left and continuous testing

**Shift-left** means testing earlier on the timeline. The timeline runs left to right, so earlier means further left. You review requirements, test units while you write code, and run checks on every commit. You do not wait for one big test phase at the end.

**Continuous testing** means tests run automatically all the time: on every push, on every merge, and every night. Feedback arrives in minutes, while the developer still remembers the change.

```diagram
  idea -> requirement -> code -> merge -> staging -> production
    ^         ^           ^        ^         ^           ^
  question  review     unit tests  CI:     e2e/smoke   monitoring
  the idea  criteria   (seconds)  integr.  (minutes)   and alerts
  (cost of fixing a bug rises as you move right)
```

The later you find a defect, the more it costs to fix. So a tester who reviews the requirement is worth more than a long testing phase at the end.

{{check:s05-test-levels-quiz:q3}}

## Debug mission

Dashboards often show how healthy the pyramid is. This one gives the wrong answer.

{{exercise:s05-test-levels-debug}}

Root cause: `a >= b >= c` is not a chain in JavaScript. It first works out `a >= b`, which is true or false. Then it compares that true or false with `c`. Always write two comparisons joined by `&&`.

A tool that says "healthy" when it is not is worse than no tool.

## Boss challenge

{{exercise:s05-test-levels-boss}}

## Check yourself

{{check:s05-test-levels-quiz:q4}}

> **Interview connection:** "Explain the test pyramid and where you would put Playwright tests." A strong answer says this. Write many fast unit tests, fewer integration and API tests, and few E2E tests. Business rules go low. User journeys and critical integrations go in Playwright. Playwright can also test APIs and replace network answers, so it can cover the middle levels cheaply too. Mention shift-left: tests run on every commit in CI (the automatic build server).

## What you just unlocked

You can decide *where* a test belongs and explain why, using cost and diagnosis. Next you learn the techniques that choose *which inputs* to use.
