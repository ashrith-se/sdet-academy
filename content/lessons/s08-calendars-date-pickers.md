> **Mission:** By the end you can fill native date inputs, click a day in a custom calendar, and check the date the page really picked.

**Time:** about 18 minutes. **Needs:** `s08-dropdowns-autocomplete`. **Practice page:** the Dates lab at `/lab-dates.html`.

## Hook

A booking page lets people pick a day. The test clicks the day `29` and passes. Months later a customer books 29 February and gets 28 February. The click worked. The date was wrong. In this lesson you check the date the page picked, not only the click.

## Code you will see

| Code | Plain meaning |
|---|---|
| `input.fill('2024-02-29')` | type a date into a native date box |
| `page.getByRole('group', { name: 'Date picker' })` | find the calendar block |
| `picker.getByRole('button', { name: '29 February 2024', exact: true })` | find one day button by its full name |
| `expect(x).toBeDisabled()` | check that a control cannot be used |
| `select.selectOption('2025')` | choose an option in a list |

Each test starts with the same two lines:

```js
await page.goto('/lab-dates.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Native date, month and time inputs

A **native date input** is the date box drawn by the browser. It looks different in each browser. The **value** is always written the same way: year, month, day, for example `2024-02-29`. This format is called **ISO**.

So you never click through the browser's calendar. You fill the ISO text:

```js
await page.getByLabel('Birth date').fill('2024-02-29');
await page.getByLabel('Billing month').fill('2024-02');
await page.getByLabel('Alarm time').fill('07:45');
await page.getByLabel('Meeting date and time').fill('2024-02-29T07:45');
```

The lab then shows what it read:

```text
date=2024-02-29; month=2024-02; time=07:45; datetime=2024-02-29T07:45
```

The four formats are:

| Input type | Value format | Example |
|---|---|---|
| date | `YYYY-MM-DD` | `2024-02-29` |
| month | `YYYY-MM` | `2024-02` |
| time | `HH:MM` (24 hours) | `07:45` |
| datetime-local | date, then `T`, then time | `2024-02-29T07:45` |

A **locale** is the language and country setting of the browser. It changes how the box looks, for example `29/02/2024` or `02/29/2024`. It does not change the ISO value. This is why tests fill ISO text.

> **Analogy:** The ISO value is the number on a library book. The browser can print the title in any language, but the number is always the same.

> **Common mistake:** filling `29/02/2024`. A date box rejects it and stays empty. Use `2024-02-29`.

{{exercise:s08-calendars-date-pickers-native-inputs}}

In plain English: native date boxes take ISO text. Fill it, then check the value.

## Concept 2: A custom calendar

A **custom date picker** is a calendar the page author built from buttons. On the lab it opens on February 2024. It has the buttons `Previous month` and `Next month`, and the lists `Month` and `Year`.

Each day is a button with a full name, such as `29 February 2024`. Use `exact: true`. Without it, the name `1 February 2024` also matches `11 February 2024` and `21 February 2024`. Then Playwright stops with a strict mode error.

```js
const picker = page.getByRole('group', { name: 'Date picker' });
await picker.getByRole('button', { name: '29 February 2024', exact: true }).click();
await expect(page.getByTestId('picked-date')).toHaveText('Selected date: 2024-02-29');
```

To reach another month or year, use the lists or the arrows:

```js
await picker.getByLabel('Year').selectOption('2025');
await picker.getByLabel('Month').selectOption('June');
await picker.getByRole('button', { name: 'Next month' }).click();
```

```diagram
  [ < ]  February 2024  [ > ]       Month: [February v]  Year: [2024 v]
   Mo Tu We Th Fr Sa Su
            1  2  3  4
   ...
   26 27 28 29                     "29 February 2024" is one button
```

**Limits.** The picker allows dates from 10 January 2024 to 31 December 2026. A day outside that range is disabled. The `Previous month` button is disabled in January 2024. The `Next month` button is disabled in December 2026.

**Blackout days** are days inside the range that are closed anyway. Here they are 14 February 2024, 25 December 2025 and 1 January 2026. Check them like this:

```js
await expect(picker.getByRole('button', { name: '14 February 2024', exact: true })).toBeDisabled();
```

> **Analogy:** A calendar picker is a wall calendar with some days crossed out. You can only circle the days that are not crossed out.

{{check:s08-calendars-date-pickers-quiz:q2}}

In plain English: use the full name of the day with `exact: true`, and check that closed days are disabled.

## Concept 3: Check the picked date, leap years, ranges and time slots

After a click, the page writes two lines:

```text
Selected date: 2024-02-29
Long form: Thursday, 29 February 2024
```

The first line is ISO. The second is the **long form** that people read. Check the text, not only that the day button looks pressed. The button gets `aria-pressed="true"` after a click. That shows the click worked. It does not show the right date.

A **leap year** has 29 days in February. 2024 is a leap year and 2025 is not. The lab prints `Days in February 2024: 29` and `Days in February 2025: 28`. These lines change when you move to another month.

```js
await picker.getByLabel('Year').selectOption('2025');
await expect(page.getByTestId('days-in-month')).toHaveText('Days in February 2025: 28');
```

The **range picker** picks two days. The first click starts the range. The second click ends it. If the second day is earlier, the two days swap.

```text
Start: 2024-03-10 (choose an end day)
Range: 2024-03-10 to 2024-03-14 (5 days)
```

**Time slots** are radio buttons. You pick a slot with `check()`. A slot named `10:00 (taken)` is disabled. When you also picked a date, the page writes a line such as `Booking: 2025-12-31 at 09:30`.

> **Common mistake:** asserting `aria-pressed` and nothing else. A broken page can press the button and still store the wrong date.

{{check:s08-calendars-date-pickers-quiz:q4}}

In plain English: always read back the date text, and test the edges: leap day, month ends and closed days.

## Debug mission

A test clicks `1 February 2024` and fails with a strict mode error. Find out why and fix it. Then make sure the test also catches two broken copies of the page.

{{exercise:s08-calendars-date-pickers-debug-picked-date}}

The cause: a name match is a "contains" match. `1 February 2024` is inside `11 February 2024` too. Add `exact: true`.

## Boss challenge

Write the leap day part of a test with the Year list. Check the month length and pick the leap day. The range and the time slot are done for you.

{{exercise:s08-calendars-date-pickers-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-calendars-date-pickers-quiz:q1}}

> **Interview connection:** "How do you test a date picker?" A good answer says: fill ISO text for native inputs, click full day names for custom pickers, and read back the picked date. It also lists the edges: leap years, month ends, closed days and the time zone or locale.

## What you just unlocked

You can fill native date boxes, drive a custom calendar and check the date it kept. Next you will look inside frames.
