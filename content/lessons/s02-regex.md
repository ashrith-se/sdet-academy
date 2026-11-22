> **Mission:** By the end you can write a regular expression to check text, pull pieces out of text with groups, and avoid the three most common bugs.

A log file has 10,000 lines. You need every order number, every timestamp, every error level. Or a form field must accept `ORD-12345` but nothing else. A **regular expression** (regex) is a tiny pattern language for describing the *shape* of text. Playwright uses them constantly too: `getByText(/welcome/i)`, `toHaveURL(/\/cart/)`, `toHaveTitle(/Shop/)`.

## Concept 1: matching and validating

A regex literal sits between slashes: `/pattern/flags`. Build patterns from small pieces:

```diagram
 piece     meaning                       example
 -------   ---------------------------   --------------------------
 abc       the exact letters             /cart/ matches "my cart"
 .         any ONE character             /c.t/ matches cat, cut
 \.        a real dot (escaped)          /a\.b/ matches "a.b"
 \d \w \s  digit / word char / space     /\d\d/ matches "42"
 [abc]     one of these characters       /[aeiou]/
 [0-9]     a range                       /[A-Z]/
 +  *  ?   one+ / zero+ / optional       /\d+/ matches "2024"
 {3} {2,4} exact count / range           /\d{4}/ four digits
 ^  $      start / end of the text       /^\d+$/ digits ONLY
 a|b       either                        /cat|dog/
 (...)     a group                       /(ab)+/
 flags     i = ignore case, g = all matches, m = line by line
```

Use `regex.test(text)` to ask "does it match?" (returns `true`/`false`):

```js
/^ORD-\d{5}$/.test("ORD-12345")    // true
/^ORD-\d{5}$/.test("ORD-123")      // false (too short)
/^ORD-\d{5}$/.test("xORD-12345y")  // false (anchors reject extras)
/cart/i.test("My CART")            // true (i = ignore case)
```

> **Analogy:** A regex is a stencil. You lay it over text and check whether the text fits through the holes. `^` and `$` pin the stencil to the very start and very end, so extra text hanging out is rejected.

> **Common mistake:** Forgetting the anchors `^` and `$` in a *validation*. Without them `/\d{5}/` happily accepts `"abc12345xyz"`, because it only needs to find a match *somewhere*. Another classic: using `.` when you meant a literal dot, so `/^3.14$/` also accepts `"3x14"`.

{{exercise:s02-regex-validate}}

{{check:s02-regex-quiz:q1}}

## Concept 2: groups and extraction

Parentheses **capture** the part they match. `match`, `exec` and `matchAll` hand the captured pieces back. **Named groups** `(?<name>...)` make that readable.

```js
const line = "2024-05-17 10:32:01 ERROR Login failed";
const m = /^(?<date>\S+) (?<time>\S+) (?<level>[A-Z]+) (?<message>.*)$/.exec(line);
m.groups.level      // "ERROR"
m.groups.message    // "Login failed"

"Orders #12, #345 and #6".match(/#\d+/g)      // ["#12", "#345", "#6"] (g = all matches)
[..."a=1;b=2".matchAll(/(\w)=(\d)/g)]          // every match with its groups
"2024-05-17".replace(/(\d+)-(\d+)-(\d+)/, "$3/$2/$1")  // "17/05/2024"
```

```diagram
 text:     "ERROR Login failed"
 pattern:  ([A-Z]+)  (.*)
            |         |
            v         v
 group 1: "ERROR"   group 2: "Login failed"
```

Useful tools: `text.match(re)` (first match with groups, or all matches with `g`), `text.matchAll(re)` (needs `g`; gives every match *with* groups), `text.replace(re, replacement)` and `replaceAll`, and `text.split(re)`.

> **Analogy:** Highlighter pens. The whole match is yellow; each group is a different colour so you can pick out the parts.

{{exercise:s02-regex-extract}}

## Concept 3: pitfalls and good habits

1. **Greedy by default.** `.*` grabs as much as possible: `/<.*>/` on `"<b>x</b>"` matches the whole string. Add `?` to make it lazy (`/<.*?>/`) or use a narrower class like `[^>]*`.
2. **The `g` flag and `lastIndex`.** A regex with the `g` flag remembers where it stopped. Reusing it with `.test()` flips between `true` and `false` on the same input!

```js
const re = /a/g;
re.test("a");  // true
re.test("a");  // false  <- starts searching after the previous match
```

   Do not store a `g` regex in a shared variable for `test`; drop the flag or create it inside the function.
3. **Escape special characters** (`. * + ? ( ) [ ] { } ^ $ | \`) with a backslash when you mean them literally. In a string passed to `new RegExp("...")` you must double the backslash.
4. **Keep patterns readable**, test them with examples that *should not* match, and do not try to validate everything. A complete email regex is huge and hard to read. A simple check of the shape is enough.

A regex mystery: a "valid phone" check accepts nonsense and flips between true and false.

{{exercise:s02-regex-regex-bugs}}

## Boss challenge: redact secrets from a log

Before a test report is shared, secrets must be hidden. Write a redactor that handles emails, bearer tokens and card-like numbers, but leaves ordinary numbers and text alone.

{{exercise:s02-regex-boss}}

## Check yourself

> **Interview connection:** "What do `^` and `$` do, and why do they matter?"

- Answer: They fix the match to the start and the end of the text. Without them, the pattern can match a small piece anywhere.

"What is a greedy quantifier?"

- Answer: One that matches as much text as possible. Add `?` to make it lazy, so it matches as little as possible.

## What you just unlocked

Pattern matching, extraction with named groups, and the three classic pitfalls. That completes the language toolbox: the final assessment next puts everything together.
