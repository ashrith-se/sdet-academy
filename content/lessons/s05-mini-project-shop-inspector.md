> **Mission:** By the end you can build a small test robot, the Shop Inspector. It checks the practice shop's login, search and cart. It passes on the healthy shop, and it fails loudly when a planted bug is switched on.

## The case file

The practice shop has **gremlins**. A gremlin is a small defect that you can switch on, one at a time. A tester who only clicks around might miss them. A robot that checks the right things will not.

Today you build that robot. You use only what you already know: `async`/`await`, `fetch`, JSON, `try/catch`, and the test design ideas from this stage. There is no browser yet.

In Phase 3 you will build the same checks again with Playwright. You will see that most of the *thinking* stays the same.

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

Every check you write returns the same small object. Then reports are easy to build later.

```js
{ name: 'login', passed: false, details: 'wrong password should be rejected with 401, but got status 200' }
```

> **Analogy:** a good robot is a good witness. It does not say "something felt wrong". It says what it did, what it expected, and what it really saw.

The validation is real and based on behaviour. The hidden test runs your robot on the healthy shop. Then it runs it once for each gremlin. Your robot must **fail** when the shop is broken. A robot that always says "all good" is the worst kind of test, because it gives false confidence.

You can work in JavaScript (`robot.js`) or TypeScript (`robot.ts`, checked with `tsc --strict`). The logic is the same. The TypeScript version only adds a `CheckResult` type.

## Mission 1: the front door

Think like a tester. What does "login works" really mean? It means two *different* things.

- **Positive path:** the right email and password get in (status 200 and a token).
- **Negative path:** a wrong password is refused (status 401).

A robot that tests only the positive path would say "login works" even when the shop lets *anyone* in. That is exactly what the gremlin `login-accepts-any-password` does.

> **Common mistake:** checking only that "a login attempt returned something". Always check the **status** and the **content** you expect. Test the failure case on purpose.

{{exercise:s05-mini-project-shop-inspector-login}}

## Mission 2: the search box

Search can take many inputs. So we use **equivalence thinking**. Do not try every word. Choose one example from each group of inputs that should behave the same.

- A term that matches something (`mug`): the results must not be empty, and **every result must contain the term**.
- A term that matches nothing: the results must be an **empty list**. They must not be an error, and they must not be "everything".

The gremlin `shop-search-ignored` makes the shop return all 24 products, whatever you type. A check for "got at least one result" would not see this. The check that catches it is "every name contains the term".

```diagram
 q=mug                  -> [Assertion Mug]            ok
 q=mug  (gremlin ON)    -> [24 products ...]          robot must say FAIL
 q=zzz-no-such-product  -> []                         ok
```

{{exercise:s05-mini-project-shop-inspector-search}}

## Mission 3: the cart

The cart check is different. It has **state**: you log in, add things, and then read the cart.

You also need an **oracle**. An oracle is your own, separate calculation of the right answer. If the robot copied `count` from the cart answer, it would agree with any bug. So the robot works out the expected count and total itself, using the product prices.

```diagram
 add 2 x Test Pyramid Poster (12.50)  +  1 x Assertion Mug (9.99)
 expected count = 2 + 1                = 3
 expected total = 2*12.50 + 9.99       = 34.99
 shop says count = 4   -> gremlin cart-count-wrong, robot says FAIL
```

> **Common mistake:** sums of decimal numbers. `12.5 * 2 + 9.99` can print as `34.989999...` in some cases. Round money to 2 decimals before you compare.

{{exercise:s05-mini-project-shop-inspector-cart}}

## Final boss: the honest report

You now have one robot, three checks and one report. A person, or a CI job, will read the report. So it must be honest.

- `ok` is true only if *everything* passed.
- The numbers in the summary must match the real results.
- A crash inside one check must not hide the other checks.
- When the login gremlin is on, the report must blame **login**, not the whole shop.

Nothing may be written in advance. The hidden test even runs your report against fake shops that you have never seen.

{{exercise:s05-mini-project-shop-inspector-all}}

## Debrief: what you just built

You wrote a real, working automated tester. It does these things:

- It talks to a real app over HTTP with `fetch`.
- It uses **positive, negative and equivalence** thinking to choose its checks.
- It uses an **independent oracle** (your own arithmetic) for the cart.
- It handles servers that cannot be reached by using `try/catch`, so it does not crash.
- It was checked by its **behaviour**. It passes when the shop is healthy, and it fails for each planted bug.

**Next:** in Phase 3 you write the same three checks with Playwright, driving a real browser. The questions stay the same. What should be true? What would a bug look like? Playwright gives you better tools to ask them: locators, automatic waiting and a trace viewer.

{{check:s05-mini-project-shop-inspector-quiz:q1}}

> **Interview connection:** "Tell me about an automation project you built." A strong answer from this mini-project covers these points. What you tested and why: login positive and negative, search match and no match, and cart arithmetic with an independent oracle. How you proved the checks can fail: planted defects. How the report stays honest: no fixed results, and a crash does not hide other failures.

## What you just unlocked

You finished the project of Stage 5. You can design checks, automate them against a real application, and prove that they catch bugs. This is the heart of an SDET's job.
