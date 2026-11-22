> **Mission:** By the end you can read a JSON file, find a value inside it, and fix the most common JSON mistakes.

## Hook: the comma that broke the build

Dana adds one more setting to a config file and saves it. The tool refuses to start: an error such as `Expected double-quoted property name in JSON`. Everything looks right. Except for one tiny comma at the end of the last line. JSON is strict, like a spelling checker with no sense of humour. After this lesson you will find that comma in ten seconds.

## Code you will see

| What it looks like | What it means |
|---|---|
| `"Mina"` (double quotes) | Text |
| `30` or `12.5` | A number |
| `true` / `false` | A yes or no value, no quotes |
| `["a", "b"]` | A list. Counting starts at 0 |
| `{ "name": "Mina" }` | An object: labels with values |
| `data.user.name` | "From `data`, take `user`, then take `name`" |

## Concept 1: what JSON is

**JSON** (JavaScript Object Notation) is a plain text format for data. Servers send it, and config files such as `package.json` use it. It has only six kinds of value:

```json
{
  "name": "Blue mug",
  "price": 12.5,
  "inStock": true,
  "tags": ["kitchen", "gift"],
  "dimensions": { "height": 9, "width": 8 },
  "discount": null
}
```

| Type | Example |
|---|---|
| string (text) | `"Blue mug"` |
| number | `12.5` |
| boolean | `true` |
| array (a list) | `["kitchen", "gift"]` |
| object (labels and values) | `{ "height": 9 }` |
| null (nothing) | `null` |

> **Analogy:** JSON is a form with labelled boxes. The label is on the left, the answer on the right, and boxes can hold lists or smaller forms.

{{exercise:s01-json-basics-types}}

**In plain English:** JSON is labelled data written as text, with six kinds of values.

{{check:s01-json-basics-quiz:q3}}

## Concept 2: reading values inside JSON

In JavaScript you turn JSON text into real data with `JSON.parse(text)`. Then you reach inside with dots and square brackets:

```js
const data = JSON.parse('{"user": {"name": "Mina", "emails": ["a@example.test", "b@example.test"]}}');

data.user.name;        // "Mina"
data.user.emails[0];   // "a@example.test"   (first item)
data.user.emails[1];   // "b@example.test"   (second item)
```

Lists count from **0**. The first item is `[0]`, the second is `[1]`. The reverse tool is `JSON.stringify(data)`, which turns data back into text.

> **Common mistake:** counting from 1. If a list has three items, the last one is `[2]`.

{{exercise:s01-json-basics-read}}

**In plain English:** dots go into objects, square brackets pick items from lists.

{{check:s01-json-basics-quiz:q2}}

## Concept 3: the common mistakes

JSON is strict. These are the usual traps:

| Mistake | Wrong | Right |
|---|---|---|
| Comma after the last item | `{"a": 1,}` | `{"a": 1}` |
| Single quotes | `{'a': 1}` | `{"a": 1}` |
| Key without quotes | `{a: 1}` | `{"a": 1}` |
| Comment | `{"a": 1} // note` | no comments allowed |
| Boolean as text | `"true"` | `true` |

When JSON is invalid, `JSON.parse` throws an error that names the place, for example `Expected double-quoted property name in JSON at position 27 (line 1 column 28)` (checked with Node 24; other versions word it differently). The position counts characters from the start. It points at or just after the problem.

```diagram
  {"name": "Mina", "age": 30,}
                             ^ the trailing comma: the "}" arrives where a new item was expected
```

Here is Dana's mystery.

{{exercise:s01-json-basics-fix-debug}}

{{check:s01-json-basics-quiz:q1}}

**In plain English:** double quotes, no trailing comma, no comments.

## Boss challenge

A profile has four mistakes at once. Fix them and the data describes Sam.

{{exercise:s01-json-basics-boss}}

## Check yourself

The quiz also asks about comments, and the difference between `true` and `"true"`.

> **Interview connection:** "What is wrong with `{'name': 'Sam',}` as JSON?" A good answer: single quotes are not allowed, and neither is the trailing comma. JSON needs double quotes. A strict parser rejects it.

## What you just unlocked

You can read JSON, reach inside it and repair it. That is the skill you need for the next lessons, because **package.json** is a JSON file.
