---
title: Folder structure
tags: structure, folders, organisation, framework
---
Purpose: a layout that a new person can read in a minute.

```text
playwright.config.ts
tests/
  login/login.spec.ts
  checkout/checkout.spec.ts
src/
  pages/        page and component objects
  fixtures/     test.extend files
  api/          API helpers
  data/         factories and constants
.auth/          saved sessions (in .gitignore)
```

Rules:
- Group tests by feature, not by tool.
- Tests import from `fixtures`, never from each other.
- Helpers do not hold the main `expect` of a test.
- Keep a short README: how to install, how to run one test, how to read a report.

When not to use it: a small suite of five tests needs only `tests/` and the config. Add folders when a real need appears.

In plain English: put each kind of file in a named place, so you always know where to look.

Lessons: s12-framework-structure, p09-framework-structure-config, s12-framework-standards.
