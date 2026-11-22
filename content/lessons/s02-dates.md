> **Mission:** By the end you can create and read `Date` objects, avoid the classic month and time-zone traps, do date arithmetic safely and reject impossible dates.

Your test books a hotel "for tomorrow" and fails every evening after 6 p.m., but only on the build server. The date logic is fine. The server lives in a different time zone, so "tomorrow" is a different calendar day. Dates are the most bug-prone part of everyday JavaScript, and a handful of rules protects you from nearly all of it.

## Concept 1: the Date object and its traps

A `Date` stores one thing: a number of **milliseconds since 1 January 1970 00:00:00 UTC** (the "epoch"). Everything else (year, month, weekday) is calculated from that number.

```js
const d = new Date("2024-05-17T10:30:00Z");   // Z = UTC
d.getTime()          // 1715941800000 (the stored number)
d.toISOString()      // "2024-05-17T10:30:00.000Z"  (always UTC)
d.getUTCFullYear()   // 2024
d.getUTCMonth()      // 4   <- MONTHS COUNT FROM 0 (January = 0)
d.getUTCDate()       // 17  (day of the month, starts at 1)
d.getUTCDay()        // 5   (weekday: 0 = Sunday ... 6 = Saturday)
new Date("nope")     // Invalid Date (its getTime() is NaN)
```

> **Analogy:** A date is a single moment on a universal clock (like a timestamp on a photo). Showing it as "May 17th, 10:30" depends on which city's wall clock you read it from. The moment is the same everywhere; only the display changes.

```diagram
 the same instant:
   UTC       2024-05-17 10:30
   London    2024-05-17 11:30
   Tokyo     2024-05-17 19:30
   Los Angeles 2024-05-17 03:30
 Same moment, different wall clocks (and sometimes a different DAY).
```

The traps, in order of how often they bite:

1. **Months are 0-based** (`getMonth()` of May is 4). Days are 1-based. Weekdays 0-6.
2. **Time zones.** `getHours()`, `getDate()`, `getMonth()` use the *local* zone of the machine; `getUTCHours()`, `getUTCDate()`... use UTC. For code that must give the same answer on every machine (and for tests!), use the **UTC** versions and ISO strings.
3. `new Date("2024-05-17")` (date only) is read as **UTC midnight**, but `new Date("2024-05-17T00:00:00")` (no `Z`) is read as **local** midnight. Always include the `Z` or an offset.
4. **`Date` objects are mutable**: `d.setDate(...)` changes `d` itself.
5. Dates that are out of range can silently roll over: `new Date("2024-02-30")` becomes 1 March 2024 in Node instead of being rejected.

{{exercise:s02-dates-date-parts}}

{{check:s02-dates-quiz:q1}}

## Concept 2: date arithmetic

Add time by working with the number: a day is `24 * 60 * 60 * 1000` ms. Or use the UTC setters on a **copy**.

```js
const DAY = 24 * 60 * 60 * 1000;
const tomorrow = new Date(today.getTime() + DAY);   // new Date, today untouched

const copy = new Date(today);                       // copy first!
copy.setUTCDate(copy.getUTCDate() + 7);             // setters handle month overflow
```

The difference between two dates is milliseconds: `(b - a) / DAY` gives days (subtracting dates coerces them to numbers). Comparing works with `<` and `>`, but **not** with `===` (two different Date objects are never equal; compare `a.getTime() === b.getTime()`).

> **Analogy:** Think of dates as positions on a number line (ms). Moving forward is adding to the number, and the distance between two moments is a subtraction.

{{exercise:s02-dates-date-math}}

Now a mystery where "next week" quietly changes the original, and the month label is off by one.

{{exercise:s02-dates-date-bugs}}

> **Common mistake:** Using dates from the clock inside a test (`new Date()`) and asserting on exact values. Pass the "now" in as a parameter (or fake it) so tests are deterministic.

## Boss challenge: strict date parsing

Parse `YYYY-MM-DD` text safely: leap years, impossible days and garbage must give `null`, and formatting must round-trip.

{{exercise:s02-dates-boss}}

## Check yourself

> **Interview connection:** "Why do date tests fail on CI but pass on your own computer?"

- Answer: The time zone or the clock is different. Use UTC, and fix the current time inside the test.

"What does `getMonth()` return for December?"

- Answer: 11. Months start at 0.

## What you just unlocked

Date parts, arithmetic, validation, and time zone awareness. Next: regular expressions, the pattern language for validating and extracting text.
