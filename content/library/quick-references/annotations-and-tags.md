---
title: Annotations and tags
tags: tag, annotation, grep, smoke, testInfo
---
Purpose: label tests so you can filter them and explain them in the report.

```ts
test('login works', { tag: '@smoke' }, async ({ page }) => { /* ... */ });

test('known bug', {
  tag: ['@regression', '@checkout'],
  annotation: { type: 'issue', description: 'TICKET-12' },
}, async ({ page }) => { /* ... */ });
```

| Need | How |
|---|---|
| Add one tag | `{ tag: '@smoke' }` in the test details |
| Add many tags | `{ tag: ['@smoke', '@fast'] }` |
| Add a note shown in the report | `annotation: { type, description }` |
| Run tests with a tag | `npx playwright test --grep @smoke` |
| Skip tests with a tag | `npx playwright test --grep-invert @slow` |
| Read in a test | `test.info().annotations` |

Tags start with `@`. `--grep` is a regular expression matched against the full test title, which includes the tags.

In plain English: a tag is a sticky label. The command line can then pick tests by label.

Common mistake: writing a tag without `@`. Then `--grep @smoke` finds nothing.

See lesson s10-tags-annotations.
