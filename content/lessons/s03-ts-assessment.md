> **Mission:** Show, with real code the compiler and the runner both accept, that you can use TypeScript like an SDET: fix errors with the right fixes, validate outside data, design generic and access-controlled code, type async work, and **explain why** you chose each type.

**This is the TypeScript fundamentals assessment.** It is the graduation evidence for the TypeScript track: four coding parts plus a written-style quiz where you explain your type choices. There is no timer. Use the hints if you need them (the evidence records whether you did, so be honest: using a hint is information, not shame). A part counts only when it is **validated**: the tests pass **and** `tsc --strict` reports zero errors.

```diagram
   Part A  compiler triage          (debug)       reading errors, right-kind fixes
   Part B  the API boundary         (challenge)   unknown, guards, unions
   Part C  generic Registry class   (challenge)   generics, classes, utility types
   Part D  typed async test runner  (challenge)   Promises, timeouts, discriminated unions
   Quiz    explain your type choices              the reasoning behind the code
```

## How to approach it

- Read the instructions fully before typing. They are the specification.
- Run early and often. Failing tests and compiler messages are your map, not your verdict.
- Prefer the safe tool: `unknown` + guards over `any`, handling `undefined` over `!`, generics over copy-paste, literal unions over `string`.
- Keep the "type tests" at the bottom of the files (the `@ts-expect-error` lines): they prove your types are tight.
- If something fails and you do not know why, re-read the matching earlier lesson (links in the lesson list: compiler errors, narrowing, generics, classes, async).

> **Analogy:** It is a **driving test, not a quiz show**. The examiner (compiler plus runner) checks that you can handle real roads. Nobody expects a perfect first try; they expect that you read the signs.

## Part A: compiler triage

Six errors of different kinds in one file. Choose the right *kind* of fix for each: fix the data, fix the label, handle the missing case.

{{exercise:s03-ts-assessment-parta}}

## Part B: the API boundary

You receive `unknown` data. Produce typed orders or a clear error, and count units.

{{exercise:s03-ts-assessment-partb}}

## Part C: a generic Registry class

Combine a generic constraint, a private field and utility types that encode a business rule (ids never change).

{{exercise:s03-ts-assessment-partc}}

## Part D: a typed async test runner

Run tests one after another with timeouts and a typed report.

{{exercise:s03-ts-assessment-partd}}

## Explain your type choices

Interviews and code reviews reward the reasoning, not just the code. The quiz below asks you to pick the best explanation for decisions like the ones you just made. The wrong answers are realistic: each is something people actually say.

> **Interview connection:** "Walk me through the types in this module." A strong answer names each choice, says what the alternative would risk, and says what the choice guarantees, for example: "I typed the response as `unknown` and narrowed it with a guard, because `any` would let a malformed body flow into my assertions; the guard makes the failure happen at the boundary with a clear message."

## What you just unlocked

If all four parts are validated and the quiz reasoning is solid, you have shown the TypeScript fundamentals: types and inference, objects and unions, narrowing, generics and utility types, classes, configuration and strict mode, errors, and typed async. Next, the TypeScript you learned is used throughout the Playwright stages, with the compiler as a second pair of eyes on your tests.
