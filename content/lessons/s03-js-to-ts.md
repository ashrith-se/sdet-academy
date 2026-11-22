> **Mission:** By the end you can take a plain JavaScript utility file, convert it to strict TypeScript step by step, and explain every type choice (why a generic, why `unknown`, why `| undefined`) the way you would in a code review or an interview.

**Hook:** You inherit `utils.js`: ten helpers copied from project to project, no types, no tests. Everyone uses them, nobody dares touch them. Converting them to strict TypeScript is the classic first task of a test engineer joining a team: the compiler becomes your reviewer and finds bugs that were there all along. It is also the best interview exercise there is: "here is some JavaScript, make it strict and tell me why."

## Concept 1: a safe conversion recipe

Do not start by sprinkling `any`. Work from the outside in:

```diagram
   1 rename  utils.js -> utils.ts          (valid TS syntax already)
   2 strict  turn on "strict": true         (errors appear: that is the map)
   3 shapes  write interfaces/types for the data (Row, Product, Config)
   4 edges   annotate function parameters and return types
   5 any ->  replace any-ish spots: generics (T), unknown + guards, unions
   6 bugs    fix the behaviours the compiler reveals (undefined, mutation, NaN)
   7 prove   keep or add tests, run tsc --noEmit
```

> **Analogy:** It is **renovating a house room by room with the electrics switched on**: the compiler is the electrician's tester. It beeps at every loose wire (an untyped parameter) and you decide what each wire connects to.

How to choose the type at each spot:

| You see in the JS | Likely type | Why |
|---|---|---|
| a function that works on "any list" and returns items from it | generic `<T>(items: T[]) => ...` | the output type depends on the input type |
| data from outside (JSON, API, env) | `unknown` + guard | checked at the border |
| "may be missing" (`find`, optional field) | `T \| undefined` | honest about failure |
| a fixed set of strings | literal union | typo-proof, erasable |
| an options object | `interface` with optional fields | self-documenting |
| a function passed in | a function type `(x: T) => U` | clear contract |
| an object you build step by step | build a typed object; an `as` on an *empty object you fill yourself* is acceptable if you can explain it | everything else is a validation problem |

{{exercise:s03-js-to-ts-convert}}

{{check:s03-js-to-ts-quiz:q2}}

## Concept 2: the compiler as bug finder

When you add honest types, things you never noticed surface:

- `rows.sort(...)` quietly **mutates** the array you passed in.
- `list[0].name` crashes on an empty list; the type says `[0]` exists, the runtime disagrees.
- `total / rows.length` is `NaN` for an empty list.
- `r.score` may be missing, so `sum + r.score` can produce `NaN`.

```diagram
   JS:  "looks fine"  ----convert---->  TS: error TS18048 'r.score' is possibly 'undefined'
                                                   |
                                      the REAL bug: missing scores / empty lists
```

> **Analogy:** It is **developing a photograph**. The picture (the bug) was always on the film (the JavaScript); the developer fluid (the type checker) just makes it visible.

> **Common mistake:** silencing the new error with `!` or `as` and moving on. The error is the *finding*. Decide what the function should do for the empty or missing case (return 0? throw? skip?) and encode that.

## Debug mission: strict mode finds the bugs hiding in the JavaScript

These helpers "worked". See what strict mode says, then decide what the right behaviour is.

{{exercise:s03-js-to-ts-debug}}

> **Root causes:** optional scores were added to a sum (NaN), an empty list divided by zero (NaN), `sort` reordered the caller's data, and `[0]` of an empty list crashed. The types did not create these bugs; they exposed them.

## Concept 3: explaining your type choices

"Explain your type choices" is half of the interview, and it is how you earn trust in code review. A good explanation has three parts:

1. **What** you chose (`unknown`, a generic, `| undefined`).
2. **What the alternative would risk** (`any` lets a malformed response flow through; `User` would lie about failed lookups).
3. **What your choice guarantees** (callers must handle missing; the element type is preserved; typos are compile errors).

Practise with the quiz below: the questions are the ones interviewers actually ask. In the boss challenge you will write code where a wrong choice shows up immediately in the type tests.

## Boss challenge: a typed test-helper toolkit

Retry flaky async work, memoize expensive calls, de-duplicate by key, parse JSON without throwing: all four typed generically, with no `any` and no `as`.

{{exercise:s03-js-to-ts-boss}}

## Check yourself

> **Interview connection:** "Take this JavaScript function and make it strict TypeScript. Explain your types." A good answer follows the recipe: start from the data shapes, annotate the boundaries, choose `unknown` plus a guard for external data, use generics where input and output types are linked, use `| undefined` for lookups that can fail, avoid `any` and assertions (or justify the rare one out loud), and mention you would add tests and run `tsc --noEmit` in CI.

## What you just unlocked

A repeatable conversion process, the habit of treating compiler errors as bug reports, and the vocabulary to justify every type. You are ready for the final act: the **TypeScript fundamentals assessment**.
