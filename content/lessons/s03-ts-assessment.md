> **Mission:** By the end you can write TypeScript code that the compiler and the runner both accept. You can fix errors in the right way. You can **explain why** you chose each type.

**This is the TypeScript fundamentals assessment.** It is the graduation evidence for the TypeScript track: four coding parts plus a written-style quiz where you explain your type choices. There is no timer. Use the hints if you need them. The record shows whether you used them. Using a hint is fine.

A part counts only when it is **validated**. That means the tests pass **and** `tsc --strict` reports zero errors.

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

> **Analogy:** This is a **driving test, not a quiz show**. The examiner (compiler plus runner) checks that you can handle real roads. Nobody expects a perfect first try. They expect you to read the signs.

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

Interviews and code reviews value your reasoning, not only your code. The quiz below asks you to choose the best explanation for decisions like the ones you just made. The wrong answers are realistic. People really say them.

> **Interview connection:** "Walk me through the types in this module."
> A strong answer does three things. It names each choice. It says what the other choice would risk. It says what your choice guarantees.
>
> Example: "I typed the response as `unknown` and narrowed it with a guard. `any` would let a broken body reach my assertions. The guard makes the failure happen at the boundary, with a clear message."

## What the academy can and cannot check

The academy checks your code with hidden tests. It also checks your multiple-choice reasoning. It cannot grade a free-text explanation that you write in your own words.

You can still practise explaining. Answer each prompt out loud or on paper, as if you were talking to a teammate. Then compare your answer with the code you wrote.

**Explain it to a teammate: checklist**

- [ ] Pick one type you wrote. Say why you chose it and not `any`.
- [ ] Explain one place where you used `unknown` or a union, and what the compiler stops you from doing there.
- [ ] Say what a compiler error taught you, and how you fixed the cause instead of hiding it.
- [ ] Explain what strict mode checks, in words a new teammate would follow.

## What you just unlocked

Suppose all four parts are validated and your quiz reasoning is solid. Then you have shown the TypeScript basics. These are types and inference, objects and unions, narrowing, generics and utility types, classes, configuration and strict mode, errors, and typed async code.

Next, you will use this TypeScript in the Playwright stages. The compiler will be a second pair of eyes on your tests.
