> **Mission:** By the end you can solve a small coding task in JavaScript or TypeScript while you think aloud. You can also name what an interviewer looks at in this round.

**Time:** about 30 minutes. **Needs:** `s02-async-await` and `s03-typed-async`.

## Hook

You join a video call. The interviewer pastes a task into a shared editor: "Write a helper that counts orders for each status." You have a few minutes. Your hands shake a little. This lesson is a practice round for exactly that moment. The data is made up. The round is timed, but nothing here counts against you.

## The round format

This is a **timed round**. It is a short coding task that you solve while the interviewer watches and listens.

- **Give yourself 25 minutes** for the whole round. The three tasks below have their own small timers: 5, 8 and 12 minutes.
- Tasks are small. They are the kind of helper a test suite really needs: count things, wait for many results, try again after a failure.
- You may use JavaScript or TypeScript. Choose the one you know better.

```diagram
  minute 0-3     minute 3-20          minute 20-25
  +---------+    +-------------+      +-----------+
  | listen, |    | write, run, |      | re-read,  |
  | restate |--->| fix, speak  |----->| edge cases|
  +---------+    +-------------+      +-----------+
```

**What interviewers look at**

- Do you understand the task before you type?
- Do you handle the edges: an empty list, a wrong number, a failure?
- Can you read an error message and use it?
- Is your code small and easy to read?
- Do you say what you are doing and why?

An interviewer cannot see your thoughts. A silent candidate gives them nothing to judge. This academy cannot judge how well you speak. It can only run your code and check the result. Practise the speaking part with a friend, or say it out loud to yourself.

In plain English: a coding round is not a speed test. It is a chance to show how you think.

## How to think aloud

Use four short sentences. They work for almost any task.

1. **Restate:** "So the input is a list of orders, and the output is a count for each status."
2. **Ask:** "What should happen for an empty list?"
3. **Plan:** "I will loop over the orders and keep a count for each status."
4. **Check:** "Let me run it with the example and with an empty list."

> **Analogy:** Think of a tour guide. The guide says where the group goes, why, and what comes next. The group never feels lost.

> **Common mistake:** going silent for five minutes. If you are stuck, say what you tried and what you will try next. Silence looks like being lost.

{{check:iv-round-js-ts-coding-quiz:q3}}

## Code you will see

| You will see | It means |
|---|---|
| `counts[order.status] ?? 0` | the count, or 0 when there is no count yet |
| `Promise.all(list)` | one Promise that finishes when all the Promises in the list finish |
| `try { ... } catch (error) { ... }` | run the code, and handle a failure |
| `Record<string, number>` | (TypeScript) an object with text keys and number values |
| `// 👉 YOUR TURN` | the one place you change |

## Task 1: count with an object (5 minutes)

A report needs the number of orders for each status. Example: the statuses `paid`, `shipped`, `paid` give `{ paid: 2, shipped: 1 }`.

The key idea is the first time you see a status. It has no count yet. You treat it as 0 and add 1.

```diagram
  counts = {}
  order "paid"    -> counts.paid = (undefined ?? 0) + 1 = 1
  order "shipped" -> counts.shipped = (undefined ?? 0) + 1 = 1
  order "paid"    -> counts.paid = (1 ?? 0) + 1 = 2
```

In plain English: when there is no count, start from 0.

{{check:iv-round-js-ts-coding-quiz:q2}}

{{exercise:iv-round-js-ts-coding-group}}

## Task 2: wait for many things (8 minutes)

A **Promise** is an answer that arrives later. A test often needs many answers, for example many product names. The helper must wait for all of them.

The broken version below returns `[]`. Read it and say why before you fix it.

```js
ids.forEach(async (id) => {
  names.push(await load(id));
});
return names;   // returns before any push happened
```

`forEach` starts each callback and does not wait for it. `Promise.all` is a tool that waits for a whole list of Promises. It also keeps the order of the list.

> **Common mistake:** `await` inside `forEach`. It looks right, and it does nothing useful. Use `Promise.all(ids.map(...))` or a `for...of` loop.

{{check:iv-round-js-ts-coding-quiz:q1}}

Your debug mission is to fix this helper.

{{exercise:iv-round-js-ts-coding-debug}}

In plain English: to wait for many things, give `Promise.all` a list.

## Task 3: try again after a failure (12 minutes)

This is the boss task. A step in a test sometimes fails for a reason you cannot control. A **retry helper** runs the step again, a few times. It then gives up and shows the last error.

The rules are short:

1. Run the task. If it works, return its answer at once.
2. If it throws, run it again, up to `attempts` runs in total.
3. If all runs fail, throw the error of the last run.
4. If `attempts` is smaller than 1, throw an error that says so.

```diagram
  run 1 --fail--> run 2 --fail--> run 3 --fail--> throw last error
    |               |               |
   ok -> return    ok -> return    ok -> return
```

Say the four rules to yourself before you type. In TypeScript the function has the type `retry<T>(task: () => Promise<T>, attempts: number): Promise<T>`. The `T` means "whatever type the task gives back".

> **Common mistake:** `return task()` inside `try`, with no `await`. A failure then escapes the `try` block and the `catch` never runs.

{{check:iv-round-js-ts-coding-quiz:q4}}

{{exercise:iv-round-js-ts-coding-boss}}

## Review your round

After the timer ends, do a 3-minute review. This is also what you do in a real round when you finish early.

- [ ] Did I say the task in my own words first?
- [ ] Did I ask about empty and wrong input?
- [ ] Did I run the code before I said it was done?
- [ ] Did I name my variables so a stranger can read them?
- [ ] Did I read each error message before I changed code?
- [ ] Can I say in one sentence what my function does?

## Check yourself

The end quiz has five questions about waiting, counting, TypeScript types and how to behave in the round.

> **Interview connection:** "Write a function that counts items by category." A good answer restates the task, asks about an empty list, writes a short loop with a default of 0, and tests the result with an example. A very good answer also says the time cost: one pass over the list, so the time grows in step with the list.

## What you just unlocked

You practised three small coding tasks and the habit of thinking aloud. Next, practise the Playwright round: `iv-round-playwright-coding`. This lesson does not promise anything about a real interview. It gives you a safe place to practise.
