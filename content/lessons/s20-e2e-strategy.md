> **Mission:** By the end you can choose which journeys need an end-to-end test, plan a test with two users, and plan for a slow or broken network.

**Time:** about 15 minutes. **Needs:** `s20-risk-strategy-roi`.

**Honest note:** this lesson is practised with scenario questions. It has no code exercise. The academy cannot run a two-user journey for you here, so you think and decide, and the checks give feedback.

## Hook

A team wrote an end-to-end test for every button. The suite takes three hours and nobody runs it. A new rule is needed: "An E2E test must earn its place." This lesson gives you the questions that decide what earns it.

## Concept 1: what an end-to-end strategy is

An **end-to-end (E2E) test** uses the real browser, the real app and the real services together. It is the only test that proves the whole chain works. It is also the slowest and the one that breaks for the most reasons.

So an E2E strategy answers one question: **which few journeys must be proven end to end?**

A **journey** is a path a user takes to reach a goal. Example: log in, search, add to cart, pay, see the order number.

```diagram
 many small tests (unit, API)   -->  prove the rules
 a few E2E journeys             -->  prove the parts are connected
```

> **Analogy:** a pilot checks each part of a plane on the ground. The test flight proves the parts work together, and you do not need one test flight per bolt.

In plain English: use E2E for the few journeys where the connection between parts is the risk.

{{check:s20-e2e-strategy-quiz:q1}}

## Concept 2: choosing what E2E should cover

Choose a journey for E2E when most of these are true:
- It makes money or protects data (pay, sign up, reset a password).
- Many users take it every day.
- It crosses several parts (browser, API, database, a service).
- A failure would be found by users, not by us, if we did not test it.

Do NOT use E2E for:
- every error message (test those at the API or component level)
- every combination of form values (test the rules with unit tests)
- layout details that change often

A good starting set is three to ten journeys. Each has a name, a goal, and a reason it earned its place. Review the list every quarter and remove journeys that no longer earn it.

In plain English: if an API test can prove the rule, do not use the browser.

{{check:s20-e2e-strategy-quiz:q2}}

## Concept 3: multi-user workflows

Some journeys need two people at once. Example: a shopper pays, and an admin sees the new order and marks it shipped. Then the shopper sees "shipped".

In Playwright, each user has their own **browser context**: separate cookies and storage, like a private window. You open two contexts in one test.

```diagram
 context A (shopper) --pays----------------------> sees "shipped"
 context B (admin)   ------sees order, ships ----/
```

Plan these carefully:
1. **Name each user and their role.** Use synthetic users.
2. **Write the order of events.** Who acts first? What must the other user wait for?
3. **Wait for a condition, not for time.** The admin waits until the order appears. It does not sleep.
4. **Keep data private.** Each test makes its own order, so two tests do not ship the same order.

> **Common mistake:** one shared admin session that many parallel tests change. They overwrite each other.

In plain English: one context per user, and each side waits for the real event.

{{check:s20-e2e-strategy-quiz:q3}}

## Concept 4: network resilience

The network is not perfect. Pages load slowly, requests fail, and a user may go offline. **Resilience** means the app copes: it shows a clear message and lets the user try again.

Plan a small set of resilience scenarios for the important journeys:
- **Slow response:** the payment call takes 8 seconds. Does the page show a spinner and avoid a second charge?
- **Server error:** the order call returns status 500. Does the user see a clear message? Is the cart kept?
- **Offline:** the connection drops during checkout. Does the page recover?

You do not need a broken real network. In Playwright you can change a response on purpose, as you learned in the network lessons. The scenario is the test. The route is only the tool.

Keep these few. They are slower and more complex, so use them for the highest-risk journeys only.

In plain English: break the network on purpose for the journeys that matter, and check the user is told what happened.

{{check:s20-e2e-strategy-quiz:q4}}

## Check yourself

{{check:s20-e2e-strategy-quiz:q5}}

Finish the quiz at the end of the page. The last question is a scenario design task.

> **Interview connection:** "How many E2E tests should a project have?" A good answer: as few as the risk needs. Choose journeys that earn their place (money, many users, many parts), and test rules at lower levels.

> **Interview connection:** "How do you test a flow with two users?" A good answer: one browser context per user, a written order of events, waits on real conditions, and data that belongs to the test.

## What you just unlocked / next

You can decide what E2E should cover, plan two-user journeys and plan network failure scenarios. Next: team standards for a framework, then how to communicate your findings.
