---
title: A good defect report (example)
tags: interview, defect report, bug, communication
---
Purpose: a model you can copy when asked "how do you report a bug?"

```text
Title: Cart total ignores quantity when the item is added twice
Environment: Practice shop, local build, Chromium
Severity: High (wrong money amount)   Priority: High

Steps
1. Open the shop and log in as the sample user.
2. Add "Notebook" ($5.00) to the cart.
3. Add "Notebook" again.
4. Open the cart.

Expected: quantity 2, total $10.00
Actual:   quantity 2, total $5.00
Evidence: screenshot of cart, trace file, console shows no errors
Frequency: 3 of 3 tries
Notes: Works when quantity is changed in the cart. Fails only on the second add.
```

What makes it good:
- The title says what is wrong and where.
- Steps are short and numbered, and anyone can repeat them.
- Expected and actual are both written.
- Severity (how bad) and priority (how soon) are separate ideas.
- It has evidence, and it states facts. It does not blame.

In plain English: write the bug so a stranger can see it on their own screen in two minutes.

Lessons: s05-defect-reports, s05-defect-triage, s23-defect-reports-rca.
