> **Mission:** Follow a defect through its lifecycle, and triage it with the right severity (technical impact) and priority (business urgency).

## Hook

Two bugs land on the board on the same morning. One is a typo in the organization name on the home page. The other crashes a rarely used admin tool. Which one goes first? A new tester says "the crash, it is more severe". The product owner says "the typo, the CEO demos tomorrow". Both are right, because they answer **different questions**. Learning to answer them separately is one of the most useful habits in testing.

## Concept 1: error, defect, failure

Three words that get blurred:

- **Error (mistake)**: a person misunderstands or slips (the developer reads "50 or more" as "above 50").
- **Defect (bug)**: the wrong code or document that the mistake leaves behind (`>` instead of `>=`).
- **Failure**: what you *see* when the defect is exercised (a $50 order is charged shipping).

> **Analogy:** a typo in a recipe (defect) written by a tired cook (error) produces a salty soup (failure). Customers only ever see the soup.

Testers observe **failures** and report them so the team can trace the **defect**.

## Concept 2: the defect lifecycle

A defect is a small story with a fixed set of chapters. Different teams use slightly different names; this is the version we use:

```diagram
              +-> rejected (not a bug)
              +-> duplicate
   new -------+-> deferred --+
    |                        |
    +-> assigned <-----------+------------------+
          |                                     |
          v                                     |
      in-progress -> fixed -> retest -+-> closed (verified)
                                      |
                                      +-> reopened --+
                                            (still broken) -> back to assigned
```

Things worth noticing:

- Only **retest** can close a defect. "The developer says it is fixed" is a claim; the tester's retest is the evidence.
- A fix can break something else, so after a retest you also run **regression** tests around the area.
- `rejected`, `duplicate` and `closed` are final. A good tracker refuses impossible moves (a closed defect cannot jump to in-progress).

{{check:s05-defect-triage-quiz:q1}}

## Debug mission

The tracker's rule table has two mistakes. This is how real tools go wrong: a data table that is almost right.

{{exercise:s05-defect-triage-debug}}

## Concept 3: severity versus priority

**Severity** is the *technical impact* of the defect, judged by the tester from what it does. **Priority** is the *order of fixing*, decided by the business from urgency, risk and context.

```diagram
                       PRIORITY
                 low           high
              +----------+-----------+
   SEVERITY   | crash in | payment   |
     high     | a feature| fails for |
              | about to | everyone  |
              | be removed|          |
              +----------+-----------+
     low      | footer   | organization   |
              | colour   | name typo |
              | slightly | on demo   |
              | off      | day       |
              +----------+-----------+
```

A common severity scale: **critical** (crash, data loss, security hole, core flow blocked), **major** (a feature does not work, no workaround), **minor** (works partly or has an easy workaround), **trivial** (cosmetic). A common priority scale: **high** (now), **medium** (this release), **low** (later).

> **Analogy:** a hospital. Severity is how bad the injury is. Priority is who gets treated first, which depends on the whole waiting room, not only on one patient.

> **Common mistake:** letting them move together by default ("it is critical so it is urgent"). The interesting cases are exactly where they differ. Also: the tester *proposes* both, the team *decides* priority.

{{check:s05-defect-triage-quiz:q2}}

{{exercise:s05-defect-triage-sevprio}}

## Boss challenge

Audit a defect's history and point to the first illegal move.

{{exercise:s05-defect-triage-boss}}

## Check yourself

{{check:s05-defect-triage-quiz:q3}}

> **Interview connection:** "What is the difference between severity and priority? Give an example of high severity and low priority." A strong answer defines both (impact vs urgency), who sets each, and gives two contrasting examples: a crash in a rarely used or soon-removed feature (high/low), and a misspelled brand name before a launch (low/high). Then explain how you would handle a disagreement with the product owner: present the evidence and impact, then respect the business call.

## What you just unlocked

You can track a defect from discovery to closure and triage it like a professional. Next: writing the report itself so well that the developer can reproduce the bug on the first try.
