---
title: TypeScript errors TS2322, TS2339, TS7006, TS2345, TS18048
tags: error, typescript, tsc, types, strict
---
Purpose: read the five TypeScript errors you will see most. All lines below come from `npx tsc --noEmit --strict` (TypeScript 5.9.3).

```text
t.ts(1,7): error TS2322: Type 'string' is not assignable to type 'number'.
t.ts(3,15): error TS2339: Property 'age' does not exist on type '{ name: string; }'.
t.ts(4,12): error TS7006: Parameter 'x' implicitly has an 'any' type.
t.ts(6,3): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
t.ts(7,40): error TS18048: 'p' is possibly 'undefined'.
```

| Code | Meaning | Usual fix |
|---|---|---|
| TS2322 | A value has the wrong type for where it is stored | Change the value, or the declared type if it is truly wrong |
| TS2339 | The property is not in the type | Fix the name, or add the property to the type |
| TS7006 | A parameter has no type (strict mode) | Write the type: `(x: string)` |
| TS2345 | A function argument has the wrong type | Pass the right type, for example `Number("5")` |
| TS18048 | The value may be `undefined` | Check first: `if (p) { ... }` or `p?.n` |

Numbers in brackets are line and column. Read the first error first. Later ones are often caused by it.

Do not hide errors with `any` or `as`. Use them only when you can explain why it is safe.

In plain English: the compiler found a place where a value may not be what the code expects. It tells you before the code runs.

Lessons: s03-compiler-errors, s03-tsconfig-strict, s03-narrowing-guards.
