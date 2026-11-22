> **Mission:** Build a tiny test robot, the Shop Inspector, that checks the practice shop's login, search and cart, passes on the healthy shop, and loudly fails when a planted bug is switched on.

## The case file

The practice shop has **gremlins**: small defects that can be switched on one at a time. A tester who only ever clicks around might miss them. A robot that checks the right things will not.

Today you build that robot using only what you already know: `async`/`await`, `fetch`, JSON, `try/catch`, and the test-design thinking from this stage. No browser yet. In Phase 3 you will rebuild the same checks with Playwright, and you will notice how much of the *thinking* carries over.

```diagram
   your robot.js                       the practice shop
  +---------------+   fetch (HTTP)   +------------------+
  | checkLogin    | ---------------> | /api/login       |
  | checkSearch   | <--------------- | /api/products?q= |
  | checkCart     |   JSON answers   | /api/cart        |
  | runAllChecks  |                  +------------------+
  +---------------+                    gremlins can be ON:
        |                              - login-accepts-any-password
        v                              - shop-search-ignored
  { ok, summary, checks }              - cart-count-wrong
```

Every check you write returns the same small object, so reports are easy to build later:

```js
{ name: 'login', passed: false, details: 'wrong password should be rejected with 401, but got status 200' }
```

> **Analogy:** a good robot is a good witness. It does not say "something felt off". It says what it did, what it expected, and what it actually saw.

Your validation here is real and behavioural: the hidden test runs your robot on the healthy shop, then once per gremlin, and it must **fail** when the shop is broken. A robot that always says "all good" is the worst kind of test: it gives false confidence.

You can work in JavaScript (`robot.js`) or TypeScript (`robot.ts`, checked with `tsc --strict`). The logic is identical; the TypeScript version just adds a `CheckResult` type.

## Mission 1: the front door

Think like a tester for a moment. What does "login works" actually mean? Two *different* things:

- **positive path:** the right email and password get in (200 and a token);
- **negative path:** a wrong password is refused (401).

A robot that only tests the positive path would say "login works" even when the shop lets *anyone* in. That is exactly what the gremlin `login-accepts-any-password` does.

> **Common mistake:** checking only that "a login attempt returned something". Always assert the **status** and the **content** you expect, and test the failure case on purpose.

{{exercise:s05-mini-project-shop-inspector-login}}

## Mission 2: the search box

Search has many possible inputs, so we use **equivalence thinking**: do not try every word, pick one representative from each group of inputs that should behave the same.

- a term that matches something (`mug`): results must be non-empty **and every result must contain the term**;
- a term that matches nothing: results must be an **empty list**, not an error and not "everything".

The gremlin `shop-search-ignored` makes the shop return all 24 products whatever you type. Notice that checking only "got at least one result" would not see it. The check that catches it is "every name contains the term".

```diagram
 q=mug                  -> [Assertion Mug]            ok
 q=mug  (gremlin ON)    -> [24 products ...]          robot must say FAIL
 q=zzz-no-such-product  -> []                         ok
```

{{exercise:s05-mini-project-shop-inspector-search}}

## Mission 3: the cart

The cart check is different: it has **state** (log in, add things, then read). You also need an **oracle**: your own independent calculation of the right answer. If the robot just copied `count` from the cart answer, it would agree with any bug. So the robot computes the expected count and total itself, from the product prices.

```diagram
 add 2 x Test Pyramid Poster (12.50)  +  1 x Assertion Mug (9.99)
 expected count = 2 + 1                = 3
 expected total = 2*12.50 + 9.99       = 34.99
 shop says count = 4   -> gremlin cart-count-wrong, robot says FAIL
```

> **Common mistake:** floating-point sums. `12.5 * 2 + 9.99` can print as `34.989999...` in some combinations. Round money to 2 decimals before comparing.

{{exercise:s05-mini-project-shop-inspector-cart}}

## Final boss: the honest report

One robot, three checks, one report. The report is what a human (or a CI job) will read, so it must be honest:

- `ok` is true only if *everything* passed;
- the summary numbers must match the real results;
- a crash inside one check must not hide the others;
- when the login gremlin is on, the report must blame **login**, not the whole shop.

Nothing may be hardcoded. The hidden test even runs your report against fake shops you have never seen.

{{exercise:s05-mini-project-shop-inspector-all}}

## Debrief: what you just built

You wrote a real, working automated tester. It:

- talks to a real app over HTTP with `fetch`;
- uses **positive, negative and equivalence** thinking to choose its checks;
- uses an **independent oracle** (your own arithmetic) for the cart;
- handles unreachable servers with `try/catch` instead of crashing;
- was validated **behaviourally**: it passes when the shop is healthy and fails for each planted bug.

**Next:** in Phase 3 you will write the same three checks with Playwright, driving a real browser. The questions stay the same (what should be true? what would a bug look like?), and Playwright gives you better tools to ask them: locators, auto-waiting and a trace viewer.

{{check:s05-mini-project-shop-inspector-quiz:q1}}

> **Interview connection:** "Tell me about an automation project you built." A strong answer from this mini-project: what you tested and why (login positive and negative, search match and no-match, cart arithmetic with an independent oracle), how you proved the checks can fail (planted defects), and how the report stays honest (no hardcoded results, a crash does not hide other failures).

## What you just unlocked

You have finished Stage 5's project: you can design checks, automate them against a real application, and prove they catch bugs. That is the heart of an SDET's job.
