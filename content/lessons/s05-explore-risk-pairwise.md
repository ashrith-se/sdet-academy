> **Mission:** By the end you can decide what to test first (risk), cover many combinations with few tests (pairwise), and explore a product with a goal (exploratory testing).

## Hook

Release is on Friday. The shop has 40 features, 3 browsers, 3 operating systems and 3 languages. You have two days. If you test everything equally, you will finish nothing.

Good testers do not test the most. They test the **right things in the right order**.

Three tools help you: risk-based testing, pairwise testing and exploratory testing.

## Concept 1: risk-based testing

**Risk** is how likely something is to break (*likelihood*) multiplied by how bad it is if it breaks (*impact*).

**Risk-based testing** means you spend your limited time where the risk is highest.

> **Analogy:** a home inspector with one hour. They check the electrics and the roof first, because a fire or a flood is a disaster. They check the squeaky door last.

```diagram
 impact
   5 |  Login(10)      Checkout payment(15)
   4 |
   3 |                 Product search(12)
   2 |
   1 |  Newsletter(2)  Avatar upload(4)
     +-----------------------------------
        1    2    3    4    5   likelihood
 score = likelihood x impact: test top-right first
```

Likelihood goes up when the code is new, complex, recently changed, linked to many systems, or has a history of defects.

Impact goes up for money, security, legal rules, and anything that many users touch.

Risk-based testing does **not** mean "never test the boring parts". Low-risk areas get light checks, for example one automated smoke test. High-risk areas get deep testing.

In plain English: test the things that are most likely to break and most costly to lose.

{{check:s05-explore-risk-pairwise-quiz:q1}}

Try it. Turn a spreadsheet of features into an ordered test plan.

{{exercise:s05-explore-risk-pairwise-risk}}

> **Common mistake:** ranking only by likelihood ("this code is flaky, test it first") and forgetting impact. A rare bug in payment is worse than a frequent typo on an About page.

## Concept 2: pairwise testing

Imagine 3 browsers x 3 operating systems x 3 languages. That is **27** combinations. Add two more settings and you have hundreds.

Experience shows that most defects come from **one** value, or from **two** values used together. **Pairwise testing** (also called all-pairs) uses this fact. It chooses a small set of tests where **every pair of values appears together at least once**.

> **Analogy:** speed-dating. You do not need every possible group dinner to learn if two people get along. If every pair of guests sits together at least once, you have met every pairing.

```diagram
 browser x os grid, language filled in so each language
 appears once in every row and every column:

            windows   mac   linux
  chrome       en      de     fr
  firefox      de      fr     en
  webkit       fr      en     de

  9 tests instead of 27, and every pair is covered
```

Pairwise has limits:

- It does **not** guarantee that you find bugs that need three specific values together.
- It assumes that every combination is *allowed*. You must remove impossible combinations first.

It trades some risk for a much smaller test set. It is not magic. Tools can make the sets for you. In the boss challenge you write one yourself.

In plain English: make sure every pair of values is tested together at least once, and skip the full list of combinations.

{{check:s05-explore-risk-pairwise-quiz:q2}}

{{exercise:s05-explore-risk-pairwise-pairs}}

## Concept 3: exploratory testing

The techniques so far are *planned* before you start. **Exploratory testing** is different. You learn, design tests and run them at the same time. You look at the product with a goal, watch what happens, and let what you find decide your next step.

It is not random clicking. It has a **charter** (a short goal for the session) and a **time box** (a fixed time limit).

> **Analogy:** a detective in a new house. They have a question ("could someone get in without a key?") and one hour. They follow clues and write notes as they go.

```diagram
  Charter:   Explore  <area>  with  <data/tool/persona>  to discover  <risk>
  Example:   Explore the cart with quantity changes and a flaky network
             to discover wrong totals
  Time box:  45 minutes
  Notes:     what I tried / what I saw / questions / bugs (with steps)
  Debrief:   what did we learn, what needs a test, what next session?
```

Use exploratory testing in these cases:

- The requirements are thin.
- The feature is brand new.
- A surprising bug just appeared.
- You want to find problems that nobody thought to write down.

A bug you find by exploring becomes a regression test. Exploring does not replace scripted tests. Scripts repeat the same checks, and humans notice new things.

{{check:s05-explore-risk-pairwise-quiz:q3}}

## Debug mission

The next tool is a coverage checker. An SDET writes a helper like this to prove that a test set covers all pairs. A teammate's version always says "covered". Find out why.

{{exercise:s05-explore-risk-pairwise-debug}}

Root cause: the inner loop started two positions after the outer one, so neighbouring parameters were never compared. A checker that cannot see a gap is worse than no checker, because it gives false confidence. Always try your test tools on a case where you already know the answer.

## Boss challenge

Write the generator itself. A real pairwise tool does the same job.

{{exercise:s05-explore-risk-pairwise-boss}}

## Check yourself

{{check:s05-explore-risk-pairwise-quiz:q4}}

> **Interview connection:** "You have two days to test a big release. What do you do?" A strong answer has these steps. Ask what changed. Rank by risk (likelihood x impact). Run a smoke suite first. Go deep on the high-risk areas. Use pairwise for tables of settings. Plan a time-boxed exploratory session on the newest feature. Finally, report what you did *not* test, so the team decides with open eyes.

## What you just unlocked

You can choose what to test first, shrink a huge set of combinations, and explore with a purpose. Next you learn to report a defect so clearly that nobody needs to ask you a follow-up question.
