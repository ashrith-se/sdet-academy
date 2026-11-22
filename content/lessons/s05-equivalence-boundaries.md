> **Mission:** By the end you can choose a small set of test inputs that finds real bugs. Use one input from each group, plus the values on the edges of each range.

## Hook

A shop gives a bulk discount: 10 or more items get 5% off. Your colleague tests the quantities 1, 2, 3 and so on up to 99. That is 99 tests. They take a long time, and half of them check the same thing.

The bug lives at exactly one number. Someone typed `> 10` instead of `>= 10`, so 10 items get no discount.

Smart testers do not test *more*. They test *better*. Today you learn how.

## Concept 1: equivalence partitioning (one spoonful of each soup)

**Equivalence partitioning** means splitting all possible inputs into groups, called classes. The program should treat every input in one class in the same way. Then you test **one example from each class**.

> **Analogy:** you taste soup at a buffet with six pots. You do not drink a whole pot to learn if it is tomato soup. One spoonful tells you about that pot. But you must taste *every* pot, even the one nobody expects to be wrong.

Here is the bulk discount rule. Whole numbers from 1 to 99 are valid. 1 to 9 gets 0%, 10 to 49 gets 5%, and 50 to 99 gets 10%. Everything else is invalid.

```diagram
 invalid          0%        5%        10%        invalid     invalid
 (< 1)          (1..9)   (10..49)   (50..99)     (> 99)    (2.5, not whole)
 ------|----------|---------|----------|-----------|
       1          10        50         99

 six classes -> six tests, e.g.  -5   5   20   70   150   2.5
```

There are two kinds of classes. **Valid** classes hold inputs the rule accepts. **Invalid** classes hold inputs the rule must reject.

Beginners often forget the invalid classes. They also forget inputs that are invalid for a *different reason*. A decimal is not "too big" or "too small". It is the wrong *kind* of number.

In plain English: split the inputs into groups that behave alike, then test one input from each group.

{{check:s05-equivalence-boundaries-quiz:q1}}

Your turn: choose the six inputs. The hidden test runs your inputs against five buggy versions of the rule.

{{exercise:s05-equivalence-boundaries-partitions}}

> **Common mistake:** picking five values from the same class ("1, 2, 3, 4, 5") and feeling thorough. More inputs from one class only add run time. They add no new information.

## Concept 2: boundary value analysis (the edges of the swimming pool)

Equivalence classes tell you *which groups* to test. But bugs love the **edges** of the groups. At the edges, programmers write `>` or `>=`, `<` or `<=`.

**Boundary value analysis** tests the values exactly on every edge and right next to it.

> **Analogy:** a swimming pool. You rarely get into trouble in the middle. Accidents happen at the edge, where the floor changes depth. For every edge, check one step on each side.

```diagram
                 edge             edge            edge          edge
 quantity:  0 | 1 ........ 9 | 10 ...... 49 | 50 ...... 99 | 100
            ^   ^           ^   ^           ^   ^          ^    ^
         min-1  min      max-of  first of  last of  first   max  max+1
                         band 1   band 2   band 2  of band3

 test values: 0, 1, 9, 10, 49, 50, 99, 100    (8 tests, every edge covered both sides)
```

The classic recipe for each range is **min-1, min, max, max+1**. Here "min" is the smallest valid value and "max" is the largest valid value.

For bands that follow each other, the end of one band sits next to the start of the next, such as 9 and 10. So each edge between bands gives you two values.

{{check:s05-equivalence-boundaries-quiz:q2}}

Now test the edges. Eight different off-by-one bugs are waiting. An off-by-one bug is a limit that is wrong by exactly one.

{{exercise:s05-equivalence-boundaries-edges}}

The two techniques work as a team. **Equivalence classes choose the groups. Boundary values choose the inputs in each group that are most likely to be wrong.** For a price rule you test a middle value for each class and the edge values for each boundary. A handful of tests then gives strong coverage.

> **Common mistake:** testing only the boundaries written in the requirement. Hidden boundaries exist too. Think of zero, negative numbers, empty input and the longest allowed text. Also ask: what if the input is not a number at all?

## Debug mission

{{exercise:s05-equivalence-boundaries-debug}}

The root cause: the teammate's list had one value from the *middle* of each class. A middle value behaves the same under `>` and `>=`, so it can never find an off-by-one bug. Bugs that live at the edge need tests at the edge.

## Boss challenge

This time you get little help. It is a real sign-up rule that mixes several ideas: length, allowed characters, first character and input type. Split it into classes and boundaries yourself. Keep the set small, and catch nine hidden bugs.

{{exercise:s05-equivalence-boundaries-boss}}

## Check yourself

{{check:s05-equivalence-boundaries-quiz:q3}}

> **Interview connection:** "How would you test a field that accepts ages 18 to 65?" A strong answer names the classes. These are below 18, 18 to 65, above 65, not a number, and empty. Then it names the boundary values: 17, 18, 65 and 66. It explains *why* these values: off-by-one defects live at the edges. It also says what to expect, such as an error message and no crash. "I would try lots of values" is the weak answer. "I would pick values that could fail in different ways" is the strong one.

## What you just unlocked

You can shrink a huge set of inputs to a small set of tests and explain why each test is there. Next you test rules with several conditions (decision tables) and things that remember their past (state transitions).
