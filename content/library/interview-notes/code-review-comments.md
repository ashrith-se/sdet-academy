---
title: Code review comments for test code
tags: interview, code review, quality, feedback
---
Purpose: show how you review test code, and how you write comments that help.

What to look for in test code:
- Does the test check one clear thing, with a name that says what?
- Are locators role- or label-based? Are there fixed sleeps?
- Does it use web-first assertions and `await` everywhere?
- Is data unique and cleaned up? Are secrets out of the code?
- Does it fail when the app is broken? (Could it pass by accident?)

Write comments in this shape: what you see, why it matters, a suggestion.

```text
Instead of:  "This is bad."
Write:       "waitForTimeout(3000) can pass or fail on a slow day. Could we
              wait for the order number with expect(...).toBeVisible()?"
```

Good habits:
- Ask questions when unsure: "What happens if the list is empty?"
- Mark small points as "nit" so they are not blockers.
- Say what is good too.
- Accept feedback on your own code without arguing about the person.

In plain English: be kind to the person, and exact about the code.

Lessons: s12-framework-standards, s20-standards-governance, s23-review-and-present.
