> **Mission:** By the end you can read a small YAML file, fix the common mistakes in it, and keep secrets out of it.

**Time:** about 20 minutes. **Needs:** `s05-git-remotes-gitignore`.

## Hook

A teammate pushes a small settings file. The pipeline stops before it runs one test. The message says: "All mapping items must start at the same column". Nothing is wrong with the tests. One line has one space too few.

Pipeline settings are written in **YAML**. YAML is a plain text format for settings. It uses spaces and dashes instead of brackets. It is easy to read, and it is easy to break.

**Honest note:** this lesson is practised with a parser. The academy reads your YAML text with a real YAML parser and checks the result. It does not run any pipeline.

## Code you will see

In the exercises the YAML sits inside a JavaScript text. You only edit the text between the backticks.

| You will see | It means |
|---|---|
| `` `...` `` | a JavaScript text that can have many lines |
| `export const workflow = ...` | the text is given a name so the checker can read it |
| `\t` | one tab character (a tab is not allowed in YAML) |
| `\${{ secrets.NAME }}` | a secret reference. The backslash is only for JavaScript |

## Concept 1: scalars, maps and lists

Here is a small YAML file.

```diagram
 project: Practice app        <- key: value
 retries: 2                   <- a number
 headless: true               <- true or false
 settings:                    <- a map (keys inside keys)
   workers: 1
   timeout: 30
 browsers:                    <- a list (items with a dash)
   - chromium
   - firefox
```

A parser reads it like this:

```diagram
 { project: "Practice app", retries: 2, headless: true,
   settings: { workers: 1, timeout: 30 },
   browsers: ["chromium", "firefox"] }
```

Now the names.

- A **scalar** is one single value: text, a number, `true` or `false`, or nothing (`null`).
- A **map** is a group of `key: value` pairs. A key is a name. After the colon you need one space.
- A **list** is a group of items. Each item starts with a dash and one space.

Text does not need quotes. `Practice app` is text. A number such as `2` is a number. To make a number into text, use quotes: `"2"`.

> **Analogy:** a YAML file is a form. A key is a label on the form. The value is what you wrote in the box. A list is a box where you may write many lines.

In plain English: scalars are single values, maps are labelled boxes, lists are items with dashes.

{{check:s16-yaml-basics-quiz:q1}}

## Concept 2: indentation

In YAML, spaces at the start of a line show who belongs to whom. A line with more spaces belongs to the line above it.

```diagram
 settings:          <- 0 spaces: a top-level key
   retries: 2       <- 2 spaces: inside settings
   workers: 1       <- 2 spaces: also inside settings
```

Two keys in the same group must start in the same column. This is wrong:

```diagram
 settings:
   retries: 2
  workers: 1        <- only 2 spaces here, 3 above
```

The parser says:

```
All mapping items must start at the same column at line 4, column 1
```

Two rules keep you safe.

1. Use spaces. Never use the Tab key. A tab gives this error: `Tabs are not allowed as indentation`.
2. Pick two spaces for each level and keep to it.

Many editors can show hidden characters. Turn that on when a file will not load.

{{exercise:s16-yaml-basics-indent}}

In plain English: spaces show who belongs to whom, and all keys in one group line up.

## Concept 3: the common mistakes

These mistakes cause most YAML errors.

| Mistake | What you see |
|---|---|
| A tab for indentation | `Tabs are not allowed as indentation` |
| Keys in one group start in different columns | `All mapping items must start at the same column` |
| A quote is opened but never closed | `Missing closing "quote` |
| No space after the colon: `name:Sam` | no error, but the value is the text `name:Sam` |
| The same key twice | `Map keys must be unique` |
| A number that should be text: `22.10` | you get the number `22.1` |

The last one is quiet. YAML turns `22.10` into the number 22.1. For versions, use quotes: `"22.10"`.

Another quiet one is a star. A text that starts with `*` is read as something special. A schedule such as `0 3 * * *` must be inside quotes.

> **Common mistake:** trusting the line number of a quote error. The parser only learns at the end of the file that a quote was never closed. It reports a line far below the real mistake. Look up the file for the line that opened the quote.

{{exercise:s16-yaml-basics-quote-version}}

In plain English: most errors are spaces, tabs or quotes. A number can hide a text.

{{check:s16-yaml-basics-quiz:q2}}

## Debug mission

A nightly settings file will not load. The first error is about a tab. When you fix it, a new error points at a line that is not even in the file.

{{exercise:s16-yaml-basics-parser-debug}}

Root cause: there were two mistakes. A tab was used as indentation. A quote was opened and never closed. The parser stops at the first mistake it finds. When you fix it, the next one appears. That is normal. Read each message, fix one thing, run again.

## Concept 4: environment variables and secrets

An **environment variable** is a named value that a program can read while it runs. For example, `BASE_URL` can hold the address of the website to test. In a pipeline file you set them under `env:`.

```diagram
 env:
   BASE_URL: http://127.0.0.1:4320    <- not secret: fine to type
   API_TOKEN: ${{ secrets.API_TOKEN }} <- secret: a reference only
```

A **secret** is a value that must stay private, such as a password or a token. A secret must never be typed in the file. The file is stored in Git, and many people can read it. Old versions stay in Git history, even if you delete the line later.

Instead, you store the secret in the pipeline tool, in a place for secrets. In the file you write only a reference: `${{ secrets.API_TOKEN }}`. The tool puts the real value in when the job runs. It also hides the value in the log.

In the exercises, the YAML is inside a JavaScript text. In JavaScript, `${` has a special meaning. So write a backslash first: `\${{ secrets.API_TOKEN }}`. The backslash is not part of the YAML.

> **Analogy:** the file holds a note that says "the key is in the safe". It does not hold the key.

All data in the academy is synthetic. The values `fake-token-1234` are made up. Use the same habit with real data at work.

In plain English: type the name of a secret, never the secret itself.

{{check:s16-yaml-basics-quiz:q4}}

## Boss challenge

Two lines hold typed secrets. Replace them with references.

{{exercise:s16-yaml-basics-secrets-boss}}

## Check yourself

{{check:s16-yaml-basics-quiz:q3}}

Finish the quiz at the end of the page. Your mastery of YAML comes from the exercises, not from reading.

> **Interview connection:** "A pipeline fails with a YAML error. What do you check?" A good answer: read the parser message and the line number. Look for tabs, columns that do not line up and quotes that are not closed. A quote error may point to a later line. Fix one thing and run again.

> **Interview connection:** "How do you handle a password in a pipeline?" A good answer: never type it in the file. Store it as a secret in the pipeline tool. Use a reference such as `${{ secrets.NAME }}`. Never print it in a log.

## What you just unlocked / next

You can read maps and lists, fix indentation, tab and quote mistakes, and keep secrets out of a file. Next, `s16-gha-workflow-basics` uses this to read and write a real GitHub Actions workflow.
