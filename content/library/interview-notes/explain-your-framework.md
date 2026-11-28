---
title: How to explain your framework
tags: interview, framework, explain, structure
---
Purpose: a short, clear way to describe a test framework you built, in about two minutes.

Use five parts, in this order:
1. Goal. "It checks the main user paths of a shop app, and runs on every change."
2. Shape. "Tests are grouped by feature. Page objects hold locators. Fixtures give each test what it needs."
3. Data and setup. "Test data is made by factories. Login is done once and the session is reused."
4. Reliability. "We use web-first assertions, no fixed sleeps, one retry in CI, and traces on failure."
5. Results. "The pipeline runs on each pull request and keeps the report for 14 days."

Be ready to say why, not only what. Example: "I used a fixture for login because three test files needed it, and cleanup had to run even after a failure."

Be honest about limits. "There is no visual testing yet" is a good answer. It shows you know the gaps.

Do not read out folder names. Do not claim a size or a result you cannot show.

In plain English: say what it is for, how it is built, why you chose it, and what is still missing.

Lessons: s12-framework-review, s20-framework-review, p09-framework-structure-config, p10-capstone-report-explain.
