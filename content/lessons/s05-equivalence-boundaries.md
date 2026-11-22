> **Mission:** Choose a small set of test inputs that is smart enough to catch real bugs: one spoonful of each equivalence class, plus the values on the edges of every range.

## Hook

A shop gives a bulk discount: 10 or more items get 5% off. Your colleague tests quantities 1, 2, 3, ... 99, one by one. That is 99 tests, they take a while, and half of them check the exact same thing. Meanwhile the bug lives at exactly one number: someone typed `> 10` instead of `>= 10`, so 10 items get no discount. Smart testers do not test *more*, they test *better*. Today you learn how.

## Concept 1: equivalence partitioning (one spoonful of each soup)

**Equivalence partitioning** means splitting all possible inputs into groups (classes) where the program should treat every member the same way, then testing **one representative per group**.

> **Analogy:** you are tasting soup at a buffet with six pots. You do not drink a whole pot to know if it is tomato soup: one spoonful per pot tells you about that pot. But you must taste *every* pot, including the one nobody expects to be wrong.

The bulk discount rule: whole numbers 1 to 99 are valid; 1-9 gets 0%, 10-49 gets 5%, 50-99 gets 10%. Everything else is invalid.

```diagram
 invalid          0%        5%        10%        invalid     invalid
 (< 1)          (1..9)   (10..49)   (50..99)     (> 99)    (2.5, not whole)
 ------|----------|---------|----------|-----------|
       1          10        50         99

 six classes -> six tests, e.g.  -5   5   20   70   150   2.5
```

Notice the two kinds of classes: **valid** classes (inputs the rule accepts) and **invalid** classes (inputs it must reject). Beginners often forget the invalid ones and the ones that are invalid for a *different reason* (a decimal is not "too big" or "too small", it is the wrong *kind* of number).

{{check:s05-equivalence-boundaries-quiz:q1}}

Your turn: choose the six spoonfuls. The hidden test will run your inputs against five buggy versions of the rule.

{{exercise:s05-equivalence-boundaries-partitions}}

> **Common mistake:** picking five values from the same class ("1, 2, 3, 4, 5") and feeling thorough. More inputs from one class add runtime, not information.

## Concept 2: boundary value analysis (the edges of the swimming pool)

Equivalence classes tell you *which groups* to test. But bugs love the **edges** of the groups, because that is where programmers write `>` or `>=`, `<` or `<=`. **Boundary value analysis** (BVA) tests the values right on and right beside every edge.

> **Analogy:** a swimming pool. You rarely drown in the middle; the accidents happen at the edge, where the floor changes depth. For every edge, check one step on each side.

```diagram
                 edge             edge            edge          edge
 quantity:  0 | 1 ........ 9 | 10 ...... 49 | 50 ...... 99 | 100
            ^   ^           ^   ^           ^   ^          ^    ^
         min-1  min      max-of  first of  last of  first   max  max+1
                         band 1   band 2   band 2  of band3

 test values: 0, 1, 9, 10, 49, 50, 99, 100    (8 tests, every edge covered both sides)
```

The classic recipe is **min-1, min, max, max+1** for each range. For consecutive bands, the "max" of one is next to the "min" of the next (9 and 10), so you get two values per edge.

{{check:s05-equivalence-boundaries-quiz:q2}}

Now the edges. Eight different off-by-one bugs are waiting.

{{exercise:s05-equivalence-boundaries-edges}}

EP and BVA are a team: **EP picks the classes, BVA picks the values inside each class that are most likely to be wrong.** For a price rule you would test middle values for the classes and edge values for the boundaries. Together they give strong coverage with a handful of tests.

> **Common mistake:** testing only the boundaries you were handed in the requirement. Hidden boundaries exist too: zero, negative, empty, maximum length, and "what if it is not even a number".

## Debug mission

{{exercise:s05-equivalence-boundaries-debug}}

The root cause: the teammate's list had one value from the *middle* of each class. A middle value behaves the same under `>` and `>=`, so it can never reveal an off-by-one. Bugs that live at the edge need tests at the edge.

## Boss challenge

No hand-holding this time: a real sign-up rule with several ideas mixed together (length, allowed characters, first character, input type). Split it into classes and boundaries yourself, keep the set small, and make it catch nine hidden bugs.

{{exercise:s05-equivalence-boundaries-boss}}

## Check yourself

{{check:s05-equivalence-boundaries-quiz:q3}}

> **Interview connection:** "How would you test a field that accepts ages 18 to 65?" A strong answer names the classes (below 18, 18-65, above 65, non-numeric, empty), then the boundaries (17, 18, 65, 66), explains *why* those values (off-by-one defects live at edges), and mentions what to expect (error message, no crash). Saying "I would try lots of values" is the weak answer; "I would pick values that could fail differently" is the strong one.

## What you just unlocked

You can now shrink an input space to a small, defensible set of tests and explain why each one is there. Next: rules that combine several conditions (decision tables) and things that remember their past (state transitions).
