> **Mission:** By the end you can follow a defect through its life cycle. You can also give it a severity (how bad the damage is) and a priority (how urgent the fix is).

## Hook

Two bugs land on the board on the same morning. One is a typo in the organization name on the home page. The other crashes a rarely used admin tool.

Which one goes first? A new tester says: "The crash. It is more severe." The product owner says: "The typo. The CEO shows the site to customers tomorrow."

Both are right, because they answer **different questions**. Answering the two questions separately is one of the most useful habits in testing.

## Concept 1: error, defect, failure

These three words are often mixed up.

- **Error (mistake)**: a person misunderstands or slips. Example: the developer reads "50 or more" as "above 50".
- **Defect (bug)**: the wrong code or document that the mistake leaves behind. Example: `>` instead of `>=`.
- **Failure**: what you *see* when the defect is used. Example: a $50 order is charged for shipping.

> **Analogy:** a tired cook (the error) writes a typo in a recipe (the defect). The soup comes out too salty (the failure). Customers only ever see the soup.

Testers see **failures**. They report them so the team can find the **defect**.

## Concept 2: the defect life cycle

A defect goes through fixed steps, like a short story. Teams use slightly different names. This is the version we use.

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

Notice these points:

- Only **retest** can close a defect. "The developer says it is fixed" is only a claim. The tester's retest is the evidence.
- A fix can break something else. So after a retest, also run **regression** tests (tests that check old behaviour) around the area.
- `rejected`, `duplicate` and `closed` are final. A good tracker refuses impossible moves. A closed defect cannot jump back to in-progress.

{{check:s05-defect-triage-quiz:q1}}

## Debug mission

The tracker's rule table has two mistakes. Real tools go wrong like this too: a table of data that is almost right.

{{exercise:s05-defect-triage-debug}}

## Concept 3: severity versus priority

**Severity** is the *technical damage* of the defect. The tester judges it from what the defect does.

**Priority** is the *order of fixing*. The business decides it, using urgency, risk and context.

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

A common severity scale has four levels:

- **Critical**: a crash, data loss, a security hole, or a main flow that is blocked.
- **Major**: a feature does not work, and there is no workaround.
- **Minor**: it works in part, or there is an easy workaround.
- **Trivial**: it only looks wrong (cosmetic).

A common priority scale has three levels: **high** (fix now), **medium** (fix in this release) and **low** (fix later).

In plain English: severity is "how bad is the damage?" and priority is "how soon do we fix it?".

> **Analogy:** a hospital. Severity is how bad the injury is. Priority is who gets treated first. That depends on the whole waiting room, not on one patient.

> **Common mistake:** letting severity and priority always move together ("it is critical, so it is urgent"). The interesting cases are the ones where they differ. Also remember: the tester *proposes* both, and the team *decides* the priority.

{{check:s05-defect-triage-quiz:q2}}

{{exercise:s05-defect-triage-sevprio}}

## Boss challenge

Check the history of a defect and find the first illegal move.

{{exercise:s05-defect-triage-boss}}

## Check yourself

{{check:s05-defect-triage-quiz:q3}}

> **Interview connection:** "What is the difference between severity and priority? Give an example of high severity and low priority." A strong answer defines both: severity is impact and priority is urgency. It says who sets each one. It gives two opposite examples. A crash in a rarely used or soon-removed feature is high severity and low priority. A misspelled brand name before a launch is low severity and high priority. Then explain how you handle a disagreement with the product owner. Show the evidence and the impact, then respect the business decision.

## What you just unlocked

You can follow a defect from discovery to closing, and triage it like a professional. Next you write the report itself so well that the developer can reproduce the bug on the first try.
