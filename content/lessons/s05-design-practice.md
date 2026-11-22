> **Mission:** By the end you can take an unclear feature description, find its gaps and risks, design scenarios, and decide what to automate.

## Hook

It is Monday morning. A ticket has one paragraph: "Customers can enter a coupon code at checkout." There is no design and there are no examples.

A weak tester starts clicking. A strong tester does this:

- Asks four questions.
- Drafts ten scenarios.
- Puts nine of them low in the pyramid.
- Plans one end-to-end journey.
- Keeps one hour for exploring.

This lesson teaches that whole routine, from requirement to automation decision.

## Concept 1: find the gaps and the risks

Read a requirement the way an editor reads a draft. For each sentence, ask these questions.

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

Then list the **risks**. A risk is something that could go wrong and hurt.

- Money: a wrong discount costs real revenue.
- Security: can people guess or reuse codes?
- Data: is the discount saved with the order?
- User trust: a confusing error message at the last step of a purchase.

Rank the risks by likelihood x impact, as you learned earlier.

> **Analogy:** a building inspector reads the blueprints before anyone lays a brick. A missing door on paper takes ten minutes to fix. A missing door in the finished building means knocking down a wall.

{{check:s05-design-practice-quiz:q1}}

## Concept 2: scenarios, data and the level for each

Turn the answers into scenarios, using the techniques you know. Then give each scenario a **level**. Use this rule: choose the cheapest level that can still catch the bug.

| Scenario | Type | Technique | Best level |
|---|---|---|---|
| SAVE10 on a $50 order gives 10% off | positive | equivalence class | unit |
| order of $19.99 gets nothing, $20.00 gets the discount | boundary | BVA | unit / api |
| coupon used on 2027-01-01 is rejected as expired | boundary | BVA on the date | api |
| unknown code is rejected with a clear message | negative | equivalence class | api |
| second coupon on one order refused | negative | rule / decision table | api |
| shopper applies SAVE10 and sees the new total | positive | main journey | **one** e2e |

Look at the shape. It is a small pyramid. Rules and edges sit low. A single browser journey proves that everything is connected.

{{check:s05-design-practice-quiz:q2}}

## Concept 3: what to automate, what not to, and avoiding repeated E2E tests

Automation is an investment. You pay for writing and maintaining the test. You earn speed and repeatability.

A good candidate for automation has these traits:

- You run it often.
- It is stable.
- It gives the same result every time.
- It is high risk or high value.
- A computer can check the result.

A poor candidate has these traits:

- You run it only once.
- It changes every day.
- It needs human judgement, such as "does this feel confusing?".
- It is very hard to set up for little value.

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

**Redundant end-to-end tests** are E2E tests that repeat a rule you already proved at a lower level. Each one adds minutes to the pipeline and one more reason to be flaky. It tells you nothing new.

The pyramid answer is to delete or move down these tests. But **keep** the critical journeys.

{{exercise:s05-design-practice-automate}}

> **Common mistake:** "automate everything". You cannot automate 100%, and you should not try. People beat scripts at judgement, usability, "does it look right?" and brand-new features.

## Concept 4: manual testing and exploratory sessions

Manual testing is not a failure to automate. It is where people notice what the scripts were never told to look for.

A good exploratory session has four parts:

- A **charter**: the area, your approach and the risk.
- A **time box**: 45 to 90 minutes.
- **Notes** while you work.
- A short **debrief** at the end.

What you learn goes back into the work. A confirmed bug becomes a defect report. It often becomes a new automated regression test too.

{{check:s05-design-practice-quiz:q3}}

## Debug mission

A teammate's helper claims to find redundant E2E tests. It flags everything, including your critical journeys.

{{exercise:s05-design-practice-debug}}

Root cause: the search let a test count **itself** (and tests of the same level) as "another test that covers the rule". A test compared with itself always matches.

The fix says exactly what redundant means: a different test, at a lower level, with the same rule.

## Boss challenge

Now run the whole routine on a new feature: questions, scenarios, levels and automation flags. The checker tests your work against the design rules you just learned.

{{exercise:s05-design-practice-boss}}

## Check yourself

{{check:s05-design-practice-quiz:q4}}

> **Interview connection:** "Here is a feature: users can apply a discount code. How would you test it?" A strong answer follows this order. First, question the requirement and list your assumptions. Second, name the risks: money, abuse and combinations. Third, design scenarios with equivalence classes and boundaries. Fourth, say which scenarios are unit tests, API tests and one E2E journey. Fifth, say what you would automate and what you would explore by hand. Last, say what you are NOT covering.

## What you just unlocked

You can run the whole test design routine, from requirement to automation decision. Most SDET interview tasks ask for exactly this. Next come the quality attributes that are not about features, and then the last lesson of this stage, your Shop Inspector robot.
