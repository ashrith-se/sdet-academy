---
title: Test data factory
tags: test data, factory, unique data, synthetic
---
Purpose: make fresh, valid, fake data for each test, with small changes where a test needs them.

```ts
type User = { name: string; email: string; password: string };

let counter = 0;

export function makeUser(overrides: Partial<User> = {}): User {
  counter += 1;
  return {
    name: 'Test User',
    email: `user${Date.now()}-${counter}@example.test`,
    password: 'Sample-pass-1',
    ...overrides,
  };
}

// a test states only what matters to it:
const noName = makeUser({ name: '' });
```

Rules:
- The defaults are valid. Each test changes only the field it studies.
- Make values unique, so tests that run in parallel do not clash.
- Use fake data only.

When not to use it: fixed reference data that never changes. A constant is simpler.

In plain English: a factory is a function that gives you a ready-made, fake record. You change only what the test cares about.

Lessons: s13-test-data-basics, s13-data-driven.
