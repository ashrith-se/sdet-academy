> **Mission:** By the end you can choose between `any`, `unknown`, `void` and `never`. You can turn an unchecked outside value into one you can trust.

**Hook:** A test reads `JSON.parse(body).user.age` and the suite is green for a month. Then the API changes `age` to a text field `"42"`, and every age comparison quietly goes wrong. Nobody got a compiler error because `JSON.parse` gives back `any`, a label that means "stop checking". This lesson is about four special labels. One of them is a trap.

```diagram
   any       "anything goes, nothing is checked"      <- the trap
   unknown   "anything goes IN, but check before use" <- the safe door
   void      "returns, but nothing useful"            <- typical for actions
   never     "never returns normally"                 <- throws or loops forever
```

## Concept 1: `any`, the escape hatch that bites

`any` turns the compiler **off** for a value. You can call anything, read anything, assign it to anything. That is occasionally handy when migrating old JavaScript, and dangerous the rest of the time.

> **Analogy:** `any` is a **box with its label peeled off and the inspector told to look away**. It will pass every check, including the ones it should fail.

```ts
const data: any = JSON.parse('{"age":"42"}');
const next: number = data.age + 1;   // compiles! at runtime: "421" (text glued)
```

It is also contagious: values computed from an `any` often become `any` too, so one slip silently disables checks across your helpers. In this academy strict mode does **not** forbid writing `any` yourself, but the boss challenges are built so that `any` cannot pass them.

> **Common mistake:** reaching for `any` to silence an error. The error was information. Fix the type, or use `unknown` and check.

## Concept 2: `unknown`, the sealed parcel

`unknown` also accepts any value, but you may not *use* it until you prove what it is. That is precisely what you want for data from outside: API responses, parsed JSON, configuration, anything a user typed.

```diagram
  value --> [ unknown ] --typeof / in / instanceof--> [ string ]  can use .toUpperCase()
                |                                      [ number ]  can add
                +-- direct use  ->  ERROR TS18046: 'input' is of type 'unknown'
```

> **Analogy:** `unknown` is a **sealed parcel from a stranger**. You accept delivery (anything fits), but you scan it before you open it.

The scanning tools are **narrowing checks**, which you will study properly soon: `typeof x === "string"`, `x !== null`, and `"age" in x`.

{{exercise:s03-special-types-unknown}}

{{check:s03-special-types-quiz:q2}}

## Concept 3: `void` and `never`, two kinds of "nothing"

- **`void`**: the function finishes normally but gives back nothing useful. Examples are a button click handler, or `record(...)` that adds to a list. When the code runs, you get `undefined`.
- **`never`**: the function does **not** finish normally. It throws, or it loops forever. Code after the call can never run.

`never` is also the type of an impossible value. Later, you will use it to check that you handled every case.

```diagram
   function log(): void    ---> runs ---> returns (nothing useful) ---> next line runs
   function fail(): never  ---> runs ---> THROWS ----X   next line can never run
```

> **Analogy:** `void` is a **delivery that returns with an empty basket** (you still got back). `never` is a **one-way trip**: the courier does not come back.

You will see these compiler messages:

- `Type 'string' is not assignable to type 'void'`. You returned a value from a `void` function.
- `A function returning 'never' cannot have a reachable end point`. The function can finish, but it must not.

{{exercise:s03-special-types-voidnever}}

## Debug mission: green compiler, red test

The most dangerous bug is the one the compiler cannot see, because you told it to look away. `readAge` compiles without errors, but it returns the wrong value. Replace the trap (`any`) with the safe door (`unknown`). Then the compiler can help you.

{{exercise:s03-special-types-debug}}

> **Root cause:** `data.age` on an `any` is never checked. So `undefined` and `"42"` pass straight out of a function that promised to return a `number`. With `unknown`, the compiler makes you prove that `age` exists. Then you convert and check it.

## Boss challenge: a config reader you can trust

Parse JSON text into a typed config object. Every value is `unknown` until *you* check it. Bad input must throw an error. Do not use `any`.

{{exercise:s03-special-types-boss}}

## Check yourself

> **Interview connection:** "What is the difference between `any` and `unknown`?"
> A good answer: both accept every value. `any` turns off type checking for that value. `unknown` makes you narrow the value before you use it.
>
> I use `unknown` for outside data (API responses, JSON, thrown errors) and narrow it. I use `any` only as a last choice, with a comment.

## What you just unlocked

You can keep outside data honest with `unknown`. You know the difference between `void` and `never`. You can see why `any` is a trap. Next: describing the *shape* of objects, with aliases, interfaces and optional or readonly fields.
