---
title: Test data patterns
tags: test data, factory, unique, fixtures, data-driven, cleanup
---
Purpose: pick a simple way to get data for a test.

| Pattern | Use when | Example |
|---|---|---|
| Inline constant | One value, used once | `const email = 'ana@example.test'` |
| Unique value | Tests may run at the same time | `` `user-${Date.now()}@example.test` `` |
| Factory function | Many tests need similar data | `makeUser({ name: 'Ana' })` |
| Data-driven loop | Same steps, many inputs | `for (const row of rows) test(...)` |
| Fixture | Set-up and clean-up for each test | `test.extend({ ... })` |
| API set-up | UI set-up is slow | create the record with `request.post` |

```ts
function makeUser(over: Partial<{ name: string; email: string }> = {}) {
  return { name: 'Ana Test', email: `ana-${Date.now()}@example.test`, ...over };
}
```

Rules:
- Use made-up data only. Never copy real people.
- Each test makes its own data and does not depend on another test.
- Clean up what you create, or use unique values so leftovers do not matter.

In plain English: a factory is a small function that builds fresh data each time.

Common mistake: two tests share one record and run in parallel. They then fail at random.

See lesson s13-test-data-basics, lesson s13-data-driven and lesson s11-fixtures-basics.
