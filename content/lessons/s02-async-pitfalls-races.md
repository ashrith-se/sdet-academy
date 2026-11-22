> **Mission:** By the end you can explain a race condition with a timeline, fix the three classic kinds (stale responses, lost updates, duplicate work), choose sequential or parallel on purpose, and replace "sleep and hope" with real waiting.

A search box shows results for "ab" ... then, a moment later, results for "a" replace them. Nobody typed "a" last. The slow answer to the *first* request simply arrived *after* the fast answer to the second. Welcome to a **race condition**: the result depends on which asynchronous operation happens to finish first, and that changes from run to run, so tests that touch it become flaky.

## Concept 1: races and stale results

When several async operations are in flight, **you do not control the order they finish in**, only the order they start.

```diagram
 user types "a"  --> request A (slow, 300 ms) ----------------+
 user types "ab" --> request B (fast,  50 ms) --+             |
                                                v             v
 time ------------------------------------------ B arrives -- A arrives
                                                (shows "ab")   (overwrites with "a": WRONG)
```

> **Analogy:** Two letters posted one after the other. The second may arrive first. If you act on each letter as it arrives, "the latest news" might be older than what you already know.

The standard fix is **latest wins**: remember which request is the newest, and ignore (or cancel) answers from older ones. A counter in a closure does it:

```js
function createSearch(fetcher) {
  let latest = 0;
  return async (query) => {
    const mine = ++latest;             // my ticket number
    const results = await fetcher(query);
    return mine === latest ? results : null;   // stale? discard
  };
}
```

Races are why flaky tests exist: a test that passes when response A happens to be fast and fails when it is slow has a race somewhere, in the app or in the test itself.

{{exercise:s02-async-pitfalls-races-latest-wins}}

{{check:s02-async-pitfalls-races-quiz:q1}}

## Concept 2: lost updates and queues

A second kind of race: **read, wait, write.** Two async operations both read a value, both wait, and both write back, so one overwrites the other and an update is lost.

```js
async function deposit(amount) {
  const current = balance;         // 1. read
  await saveToDisk();              // 2. wait (other code runs now!)
  balance = current + amount;      // 3. write a stale number
}
// deposit(10) and deposit(5) started together: balance ends at 5 or 10, never 15
```

```diagram
 balance = 0
 deposit(10): read 0 ........ wait ........ write 10
 deposit(5) :   read 0 ........ wait ........ write 5   <- overwrites! 10 lost
```

> **Analogy:** Two people edit the same document offline, each starting from the same copy. When both "save", the second save wipes out the first person's work.

Two cures: **(a)** keep the read-modify-write together with no `await` between read and write; **(b)** make operations take turns with a **queue** (a mutex). A promise chain is the simplest queue:

```js
let tail = Promise.resolve();
function enqueue(task) {
  const result = tail.then(task);       // starts after the previous one
  tail = result.catch(() => {});         // a failure must not block the queue
  return result;                        // the caller still sees the real result
}
```

{{exercise:s02-async-pitfalls-races-queue}}

Now find the lost update in a real-looking bank account:

{{exercise:s02-async-pitfalls-races-lost-update}}

> **Common mistake:** Fixing a race with `sleep(1000)`. A fixed pause makes the failure rarer, not impossible, and makes every test slower. Wait for the *condition* you care about (the `waitFor` from the last lesson), not for a number of seconds.

## Concept 3: sequential vs parallel, and duplicate work

Three more everyday traps:

1. **Accidentally sequential:** `for (const id of ids) results.push(await load(id));` takes the sum of all times when the loads are independent. Use `Promise.all(ids.map(load))`.
2. **Accidentally parallel:** firing 500 requests at once can overload a server or hit rate limits, and operations that depend on each other (create a user, THEN log in) must stay sequential. Choose on purpose: *independent and few: parallel; dependent or many: sequential or limited.*
3. **Duplicate work:** three parts of a test ask for the same expensive thing at the same moment ("get the admin token"), and each one starts its own request. Cache the **promise**, not the value: the second caller gets the same in-flight promise.

```js
const cache = new Map();
function get(key) {
  if (!cache.has(key)) cache.set(key, load(key));  // store the PROMISE immediately
  return cache.get(key);                           // everyone shares it
}
```

Storing the value after `await` leaves a gap in which another caller sees "not cached" and starts a duplicate. Storing the promise closes the gap, but a **rejected** promise stored forever would poison the cache, so evict failures.

```diagram
 get("a") x3 at once
   value cache : miss, miss, miss -> 3 loads   (gap between check and store)
   promise cache: miss, hit, hit  -> 1 load
```

## Boss challenge: fix the flaky cache

This utility has been causing flaky test failures. Read the code, find every flaw, and rewrite it. The hidden tests probe concurrency, failures and independence of keys. There is no step-by-step list: reason from the three ideas above.

{{exercise:s02-async-pitfalls-races-boss}}

## Check yourself

> **Interview connection:** "What is a race condition? Give an example from UI testing." (Outcome depends on timing: e.g. asserting on a list before the response that fills it arrived, or two responses finishing out of order; fix by waiting for the specific condition, not a sleep.) "Why is a fixed `sleep` a bad fix for a flaky test?" (It hides the race under a guess, slows the suite, and still fails on a slower machine.)

## What you just unlocked

You can reason about ordering, isolate shared state, and repair a flaky async utility. These skills transfer directly to Playwright, where auto-waiting and web-first assertions are the built-in cures for exactly these races. Next: classes and objects, the shape of page objects.
