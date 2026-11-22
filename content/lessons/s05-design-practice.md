> **Mission:** Take a fuzzy feature description, find its ambiguities and risks, design scenarios and data, choose the right level for each, and decide what to automate (and what not to).

## Hook

Monday morning, a one-paragraph ticket: "Customers can enter a coupon code at checkout." No design, no examples. A weak tester starts clicking. A strong tester asks four questions, drafts ten scenarios, puts nine of them low in the pyramid, plans one end-to-end journey, and keeps one hour for exploring. This lesson is that whole routine, from requirement to automation decision.

## Concept 1: find the ambiguities and the risks

Read a requirement the way an editor reads a draft. For each sentence ask:

```diagram
   WHAT  is not written down?      "10% off orders of $20 or more"
                                     -> is exactly $20 included?
   WHEN  does it stop or start?    "expires at the end of 2026-12-31"
                                     -> which time zone? is Dec 31 itself valid?
   WHO   is affected?              "customers"  -> guests? members? staff?
   WHAT IF  something goes wrong?  invalid code, expired code, two coupons
   HOW MUCH  / how fast / how many? "fast"? "many"? -> numbers!
   WITH WHAT ELSE does it collide? coupon + member discount + free shipping
```

Then list the **risks**: money (a wrong discount costs real revenue), security (can codes be guessed or reused?), data (is the discount stored with the order?), user trust (a confusing error message at the last step of a purchase). Rank them by likelihood x impact, as you learned earlier.

> **Analogy:** a building inspector reading blueprints before a single brick is laid. A missing door on paper is a ten-minute fix; a missing door in the finished building is a demolition.

{{check:s05-design-practice-quiz:q1}}

## Concept 2: scenarios, data and the level for each

Turn the answers into scenarios using the techniques you know, then give each scenario a **level** with the rule "the cheapest level that can still catch the bug":

| Scenario | Type | Technique | Best level |
|---|---|---|---|
| SAVE10 on a $50 order gives 10% off | positive | equivalence class | unit |
| order of $19.99 gets nothing, $20.00 gets the discount | boundary | BVA | unit / api |
| coupon used on 2027-01-01 is rejected as expired | boundary | BVA on the date | api |
| unknown code is rejected with a clear message | negative | equivalence class | api |
| second coupon on one order refused | negative | rule / decision table | api |
| shopper applies SAVE10 and sees the new total | positive | main journey | **one** e2e |

Notice the shape: it is a pyramid in miniature. Rules and edges sit low; a single browser journey proves the wiring.

{{check:s05-design-practice-quiz:q2}}

## Concept 3: what to automate, what not to, and avoiding redundant E2E

Automation is an investment: you pay writing and maintenance cost, you earn speed and repeatability. A good candidate is **repeated often, stable, deterministic, high risk or high value, and checkable by a computer**. A poor candidate is **run once, changing daily, needing human judgement ("does this feel confusing?"), or very hard to set up for little value**.

```diagram
                 valuable to automate?
   run often?  --no--> do it by hand once
      |yes
   stable & clear expected result? --no--> explore / manual first
      |yes
   can a LOWER level check it?  --yes--> unit or api test
      |no
   critical journey?  --yes--> ONE e2e test      --no--> don't
```

**Redundant end-to-end tests** are E2E tests that repeat a rule already proven at a lower level. Each one adds minutes to the pipeline and a new reason to be flaky, while telling you nothing new. The pyramid answer: delete or demote them, but **keep** the critical journeys.

{{exercise:s05-design-practice-automate}}

> **Common mistake:** "automate everything". 100% automation is neither possible nor wise. Judgement, usability, "does it look right", and brand-new features are where humans beat scripts.

## Concept 4: manual testing and exploratory sessions

Manual testing is not a failure to automate: it is where people notice what scripts were never told to look for. A good exploratory session has a **charter** (area + approach + risk), a **time box** (45-90 minutes), **notes** while you work, and a short **debrief**. What you learn feeds back: a confirmed bug becomes a defect report and often a new automated regression test.

{{check:s05-design-practice-quiz:q3}}

## Debug mission

A teammate's helper claims to find redundant E2E tests. It flags everything, including your critical journeys.

{{exercise:s05-design-practice-debug}}

Root cause: the inner search let a test count **itself** (and tests of the same level) as "another test covering the rule". A test compared against itself always matches. The fix says exactly what redundancy means: a different test, at a lower level, with the same rule.

## Boss challenge

Now the whole routine on a new feature: questions, scenarios, levels and automation flags, checked against the design rules you just learned.

{{exercise:s05-design-practice-boss}}

## Check yourself

{{check:s05-design-practice-quiz:q4}}

> **Interview connection:** "Here is a feature: users can apply a discount code. How would you test it?" A strong answer, in order: clarify and challenge the requirement (list assumptions and questions), identify risks (money, abuse, combinations), design scenarios with equivalence classes and boundaries, say which would be unit, API and one E2E journey, say what you would automate and what you would explore by hand, and mention reporting what is NOT covered.

## What you just unlocked

You can run the whole test design routine from requirement to automation decision, which is what most SDET interview exercises ask for. Next: the quality attributes that are not about features, and the final lesson of this stage, your Shop Inspector robot.
