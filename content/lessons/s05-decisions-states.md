> **Mission:** Test rules that combine several conditions with a decision table, and test things that remember their past with state transition testing.

## Hook

Checkout says "free shipping for members on big orders, or with a coupon". Three conditions, several outcomes. A tester who tries "a member with a big order" and "a non-member with a small order" feels done, yet six combinations were never touched, and one of them is where the bug lives. The same thing happens with an order that can be *cancelled*: can you cancel it after it shipped? Today you learn two techniques that stop you forgetting cases.

## Concept 1: decision tables

A **decision table** lists the **conditions** (inputs that are true/false) as columns and the **outcome** for every combination. With *n* yes/no conditions there are 2^n combinations, so three conditions give 8 rows. Writing them all down makes missing rules visible.

> **Analogy:** a restaurant menu that must have a price for every combination of "size x topping x drink". If you only write the popular ones, the first customer who orders a rare combination gets a surprise bill.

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

Two good habits: list rows systematically (like counting in binary) so none is forgotten, and look for rows where one condition makes the others irrelevant. You can *merge* those rows in a compact table (coupon = yes -> 0), but when you design tests it is safer to start with the full table and only then decide what to merge.

{{check:s05-decisions-states-quiz:q1}}

{{exercise:s05-decisions-states-table}}

> **Common mistake:** treating each condition separately ("tested a member, tested a coupon, done"). Bugs hide in the *interaction* of conditions. That is exactly what the table forces you to look at.

## Concept 2: state transition testing

Some things remember where they are: an order, a ticket, a user session, a form wizard. They have **states** and **events** that move them between states. **State transition testing** checks both the moves that are allowed *and* the moves that must be refused.

> **Analogy:** a vending machine. Insert coin, choose item, receive item: fine. Choose an item *before* inserting a coin, or take two items for one coin: the machine must refuse. A tester presses buttons in the wrong order on purpose.

```diagram
            pay          ship          deliver
 created ---------> paid ------> shipped ---------> delivered
    |                 |
    | cancel          | cancel          (no cancel from shipped!)
    v                 v
 cancelled <----------+
```

From this diagram you derive tests in two groups:

- **valid transitions**: each arrow is at least one test (here 5);
- **invalid transitions**: pick a (state, event) pair that has *no* arrow and check it is rejected and the state does not change (for example `shipped + cancel`).

With 5 states and 4 events there are 20 pairs and only 5 are legal, so most of your risk is in the invalid ones. Bugs love them: the code that allows a legal move is usually right, and the code that forgets to block an illegal one is often missing.

{{check:s05-decisions-states-quiz:q2}}

## Debug mission

The order lifecycle above has a teammate's test list with three wrong expectations. The service is right and the tests are wrong. That happens in real life: a bad expectation produces a failing test and a pointless bug report.

{{exercise:s05-decisions-states-debug}}

The lesson hidden in this bug: **an expectation is a claim about the requirement**. Always derive it from the requirement (or the diagram), never from "what I think the app does".

## Boss challenge

A new machine, a support ticket, with fewer hints. You may only use 12 of the 16 possible (state, event) pairs. Spend them like a bug hunter: every legal arrow, plus the illegal pairs a sloppy developer is most likely to allow.

{{exercise:s05-decisions-states-boss}}

## Check yourself

{{check:s05-decisions-states-quiz:q3}}

> **Interview connection:** "How would you test an order that can be placed, paid, shipped and cancelled?" A strong answer draws the states, lists valid transitions, then spends most of the time on invalid ones (cancel after shipping, pay twice, ship an unpaid order), mentions checking that a rejected event leaves the state unchanged, and notes which of these are cheap at API level.

## What you just unlocked

You can now turn a rule with several conditions into a complete table, and a lifecycle into valid and invalid transition tests. Next: exploratory testing, risk-based thinking and pairwise testing, for when there are far too many combinations.
