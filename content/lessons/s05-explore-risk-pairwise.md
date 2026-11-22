> **Mission:** When there are too many things to test, decide what to test first (risk), how to cover combinations cheaply (pairwise), and when to simply explore like a detective (exploratory testing).

## Hook

Release is on Friday. The shop has 40 features, 3 browsers, 3 operating systems and 3 languages. You have two days. If you test everything equally you will finish nothing. Good testers are not the ones who test the most, they are the ones who test the **right things in the right order**. Three tools help: risk-based testing, pairwise testing and exploratory testing.

## Concept 1: risk-based testing

**Risk** = how likely something is to break (*likelihood*) x how bad it is if it does (*impact*). **Risk-based testing** spends your limited time where the risk is highest.

> **Analogy:** a home inspector with one hour. They check the electrics and the roof first (a fire or a flood is a disaster), the squeaky door last.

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

Likelihood goes up when code is new, complex, changed recently, touches many systems, or has a history of defects. Impact goes up for money, security, legal rules and anything many users touch. Risk-based testing is **not** "skip the boring parts forever": low-risk areas get light checks (or an automated smoke test), high-risk areas get depth.

{{check:s05-explore-risk-pairwise-quiz:q1}}

Try it: turn a spreadsheet of features into an ordered test plan.

{{exercise:s05-explore-risk-pairwise-risk}}

> **Common mistake:** ranking only by likelihood ("this code is flaky, test it first") and forgetting impact. A rare bug in payment beats a frequent typo on an About page.

## Concept 2: pairwise testing

Imagine 3 browsers x 3 operating systems x 3 languages = **27** combinations. Add two more settings and you reach hundreds. Research and experience show that most defects are triggered by **one** parameter value or the **interaction of two**. **Pairwise testing** (also called all-pairs) picks a small set of tests where **every pair of values appears together at least once**.

> **Analogy:** speed-dating. You do not need every possible group dinner to see whether any two people get along. If every pair of guests sits together at least once, you have met every pairing.

```diagram
 browser x os grid, language filled in so each language
 appears once in every row and every column:

            windows   mac   linux
  chrome       en      de     fr
  firefox      de      fr     en
  webkit       fr      en     de

  9 tests instead of 27, and every pair is covered
```

The honest limits: pairwise does **not** guarantee finding bugs that need three specific values together, and it assumes any combination is *allowed* (invalid combinations must be excluded first). It is a risk-reduction trade-off, not magic. Tools can generate the sets, and in the boss challenge you will write one.

{{check:s05-explore-risk-pairwise-quiz:q2}}

{{exercise:s05-explore-risk-pairwise-pairs}}

## Concept 3: exploratory testing

All the techniques so far are *designed* up front. **Exploratory testing** is simultaneous learning, test design and execution: you investigate the product with a goal, observe, and let what you find decide your next step. It is not random clicking; it is structured by a **charter** and a **time box**.

> **Analogy:** a detective in a new house. They have a question ("could someone enter without a key?") and a fixed hour, they follow clues, and they write notes as they go.

```diagram
  Charter:   Explore  <area>  with  <data/tool/persona>  to discover  <risk>
  Example:   Explore the cart with quantity changes and a flaky network
             to discover wrong totals
  Time box:  45 minutes
  Notes:     what I tried / what I saw / questions / bugs (with steps)
  Debrief:   what did we learn, what needs a test, what next session?
```

Use it when requirements are thin, for a brand new feature, after a surprising bug, and to find things nobody thought to write down. Its output feeds automation: a bug you found by exploring becomes a regression test. And it complements, not replaces, scripted tests: scripts repeat, humans notice.

{{check:s05-explore-risk-pairwise-quiz:q3}}

## Debug mission

The next tool is a coverage checker, the kind of helper an SDET writes to prove a test set really covers all pairs. A teammate's version always seems to say "covered". Find out why.

{{exercise:s05-explore-risk-pairwise-debug}}

Root cause: the inner loop started two positions after the outer one, so neighbouring parameters were never compared. A checker that cannot see a gap is worse than none: it creates false confidence. Always test your test tools with a case where you know the answer.

## Boss challenge

Write the generator itself, the same job that a real pairwise tool performs.

{{exercise:s05-explore-risk-pairwise-boss}}

## Check yourself

{{check:s05-explore-risk-pairwise-quiz:q4}}

> **Interview connection:** "You have two days to test a big release. What do you do?" A strong answer: ask what changed, rank by risk (likelihood x impact), run a smoke suite first, go deep on the high-risk areas, use pairwise for configuration matrices, schedule a time-boxed exploratory session on the newest feature, and report what was *not* tested so the team decides with open eyes.

## What you just unlocked

You can prioritise, shrink a combination explosion, and explore with purpose. Next: how to report a defect so well that nobody has to ask you a follow-up question.
