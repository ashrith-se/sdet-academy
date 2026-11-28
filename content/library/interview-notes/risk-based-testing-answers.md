---
title: Risk-based testing answers
tags: interview, risk, strategy, prioritise
---
Purpose: answer "you have one day and too many things to test. What do you do?"

Risk means chance of a problem times the harm it would cause. Test the high-risk parts first and deepest.

A simple answer:
1. Ask what matters most to users and to the business. Money, personal data and sign-in are usually high.
2. List areas and give each a score for chance (new code, many changes, past defects) and harm.
3. Test the high scores first. Use quick checks on the middle. Say openly what you will not test.
4. Share the plan and what is left, so others can disagree early.

Example: "In a shop, checkout and payment come first. A wrong total harms users and the business. The footer links come last."

Link it to automation: automate stable, high-value, often-run checks. Keep exploring by hand where things change fast.

Do not say "I test everything". It is not possible and it shows no thinking.

In plain English: spend your time where a failure would hurt most, and say clearly what you left out.

Lessons: s20-risk-strategy-roi, s05-explore-risk-pairwise, s20-e2e-strategy, p10-capstone-requirements-strategy.
