> **Mission:** By the end you can test a rule with several conditions using a decision table, and test things that remember their past using state transitions.

## Hook

Checkout says: "Free shipping for members on big orders, or with a coupon." That is three conditions and several results.

A tester tries "a member with a big order" and "a non-member with a small order". They feel done. But six combinations were never tried, and the bug lives in one of them.

The same happens with an order that can be *cancelled*. Can you cancel it after it shipped?

Today you learn two techniques that stop you forgetting cases.

## Concept 1: decision tables

A **decision table** lists the **conditions** (inputs that are true or false) as columns. It also lists the **result** for every combination.

With *n* yes/no conditions there are 2^n combinations. Three conditions give 8 rows. When you write all of them down, a missing rule becomes easy to see.

> **Analogy:** a restaurant menu that needs a price for every mix of size, topping and drink. If you write only the popular mixes, the first customer who orders a rare mix gets a surprise bill.

```diagram
 member  coupon  big(>=$50) | shipping fee
 --------------------------------------------
  yes     yes     yes       |  0
  yes     yes     no        |  0
  yes     no      yes       |  0
  yes     no      no        |  2.99
  no      yes     yes       |  0
  no      yes     no        |  0
  no      no      yes       |  4.99
  no      no      no        |  4.99
 --------------------------------------------
 rows 1,2,5,6 differ only in conditions that "do not matter": a coupon wins.
```

Two good habits help you:

- List the rows in a fixed order, like counting in binary, so none is forgotten.
- Look for rows where one condition makes the others not matter.

In a short table you can *merge* such rows (coupon = yes -> 0). But when you design tests, start with the full table. Decide what to merge only after that.

In plain English: a decision table shows every mix of conditions and the right result for each.

{{check:s05-decisions-states-quiz:q1}}

{{exercise:s05-decisions-states-table}}

> **Common mistake:** testing each condition alone ("I tested a member, I tested a coupon, done"). Bugs hide where conditions meet. The table makes you look at exactly that.

## Concept 2: state transition testing

Some things remember where they are. Examples are an order, a ticket, a user session and a form with several steps.

Such a thing has **states** (where it is) and **events** (what happens to it). An event can move it to another state.

**State transition testing** checks two things:

- The moves that are allowed.
- The moves that must be refused.

> **Analogy:** a vending machine. You put in a coin, choose an item and get the item. That is fine. But if you choose an item *before* the coin, or take two items for one coin, the machine must refuse. A tester presses the buttons in the wrong order on purpose.

```diagram
            pay          ship          deliver
 created ---------> paid ------> shipped ---------> delivered
    |                 |
    | cancel          | cancel          (no cancel from shipped!)
    v                 v
 cancelled <----------+
```

From this diagram you make two groups of tests.

- **Valid transitions**: each arrow needs at least one test. Here that is 5 tests.
- **Invalid transitions**: choose a pair of (state, event) that has *no* arrow. Check that the move is refused and the state does not change. Example: `shipped + cancel`.

With 5 states and 4 events there are 20 pairs, and only 5 are legal. So most of your risk is in the invalid pairs. The code for a legal move is usually right. The code that should block an illegal move is often missing.

In plain English: test every allowed move, and also try the moves that must be refused.

{{check:s05-decisions-states-quiz:q2}}

## Debug mission

A teammate wrote a test list for the order lifecycle above. It has three wrong expectations. The service is right and the tests are wrong.

This happens in real life. A wrong expectation makes a test fail, and then somebody files a bug report for nothing.

{{exercise:s05-decisions-states-debug}}

The lesson in this bug: **an expectation is a claim about the requirement.** Always take it from the requirement or the diagram. Never take it from "what I think the app does".

## Boss challenge

This time you test a new machine, a support ticket, with fewer hints. You may use only 12 of the 16 possible (state, event) pairs. Spend them like a bug hunter. Test every legal arrow. Then add the illegal pairs that a careless developer is most likely to allow.

{{exercise:s05-decisions-states-boss}}

## Check yourself

{{check:s05-decisions-states-quiz:q3}}

> **Interview connection:** "How would you test an order that can be placed, paid, shipped and cancelled?" A strong answer has these parts. Draw the states. List the valid transitions. Then spend most of the time on invalid ones, such as cancel after shipping, pay twice, or ship an unpaid order. Check that a refused event leaves the state unchanged. Say which of these checks are cheap to run at API level.

## What you just unlocked

You can turn a rule with several conditions into a full table. You can also turn a life cycle into tests for valid and invalid transitions. Next comes exploratory testing, risk-based thinking and pairwise testing, for when there are far too many combinations.
