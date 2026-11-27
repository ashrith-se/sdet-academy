> **Mission:** By the end you can test a page in more than one language, check that right-to-left text works, and write expected dates and prices without typing them by hand.

**Time:** about 25 minutes. **Needs:** `s21-cross-browser-responsive`.

## Hook

A shop sells to Germany. The German page shows the button `Add to cart` in English. The price shows `$1,234.50` where Germans expect `1.234,50 €`. A tester who only reads English never notices. A customer in Berlin does.

Tests can find these problems. But a test that types English text everywhere cannot.

## Code you will see

| Code | Plain meaning |
|---|---|
| `?lang=de` | the practice page shows German |
| `Intl.NumberFormat('de-DE', ...)` | a JavaScript tool that writes numbers the German way |
| `Intl.DateTimeFormat('de', ...)` | a tool that writes dates the German way |
| `toHaveAttribute('dir', 'rtl')` | the element has an attribute with this value |
| `/\p{Script=Arabic}/u` | a pattern: "the text has Arabic letters" |

## Concept 1: What is i18n, and what are `lang` and `dir`?

Look at the same shop button in three languages on `/lab/i18n.html`:

| Page | Button |
|---|---|
| `?lang=en` | `Add to cart` |
| `?lang=de` | `In den Warenkorb` |
| `?lang=ar` | Arabic text, written from right to left |

Two words you will see often:

- **Internationalisation** (short name **i18n**: an `i`, 18 letters, an `n`). The work that makes a product ready for many languages. Example: no text is fixed inside the code.
- **Localisation** (short name **l10n**). The work of adding one language or region. Example: the German words, dates and prices.

In plain English: i18n builds the door. l10n puts a sign in each language on it.

Two attributes on the `<html>` tag tell the browser what to do:

```html
<html lang="de" dir="ltr">     German, left to right
<html lang="ar" dir="rtl">     Arabic, right to left
```

- `lang` is the language of the page. Screen readers use it to choose the voice.
- `dir` is the **direction** of the text: `ltr` is left to right, `rtl` is right to left. Arabic and Hebrew are written right to left.

With `dir="rtl"` the whole layout flips. The menu moves to the right side. Text lines start on the right. If `dir` is missing, Arabic text still shows, but the page looks wrong.

Test it with two lines:

```js
await page.goto('/lab/i18n.html?lang=ar');
await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
```

> **Analogy:** the direction of a road. In some countries cars drive on the left. A road sign for the wrong side is a real danger. `dir` is the sign for text.

> **Common mistake:** checking only that a button exists. The German page had a button, but with English text. Check the words, or the pattern of the words.

{{check:s21-i18n-testing-quiz:q1}}

## Concept 2: Numbers, dates, currency and plurals

Different regions write the same thing in different ways. This is what the practice page shows:

| Thing | `en` | `de` |
|---|---|---|
| Price | `$1,234.50` | `1.234,50 €` |
| Date (5 March 2026) | `March 5, 2026` | `5. März 2026` |
| 3 reviews | `3 reviews` | `3 Bewertungen` |
| 1 review | `1 review` | `1 Bewertung` |

Notice the dot and comma swap places in the price. The date puts the day first in German.

A **plural** is the form of a word for "more than one". English has two forms: `1 review` and `3 reviews`. Arabic has six forms. JavaScript knows the rules:

```js
new Intl.PluralRules('en').select(1);   // 'one'
new Intl.PluralRules('en').select(3);   // 'other'
new Intl.PluralRules('ar').select(3);   // 'few'
```

For Arabic, the page also writes digits like `٣` instead of `3`. It adds hidden direction marks around the price. So you must not type the Arabic text into a test. You would get it wrong, and the test would break when the browser updates.

Instead, let `Intl` write the expected text for you:

```js
const expected = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(1234.5);
// '1.234,50 €'
```

Or use a pattern for the part that matters. This pattern means "an Arabic digit is somewhere in the text":

```js
await expect(page.getByTestId('review-count')).toHaveText(/[٠-٩]/);
```

> **Analogy:** a calculator and a translator. You do not memorise every price in every language. You ask a tool that knows the rules.

> **Common mistake:** a test that expects `$1,234.50` on every page, or uses a date such as `03/05/2026`. That date means 5 March in the United States and 3 May in the United Kingdom. Write dates with a month name, or compare with `Intl` output.

In plain English: do not type the expected text. Build it with `Intl`, or match a pattern.

{{check:s21-i18n-testing-quiz:q2}}

{{exercise:s21-i18n-testing-intl-price}}

{{check:s21-i18n-testing-quiz:q4}}

## Concept 3: Test without hard-coded English

A **hard-coded** text is a text typed fixed into the code. A test is hard-coded in English when it clicks `Add to cart` on every language page. On the German page it fails, and the page is not wrong.

Here is the better plan:

1. Keep a small table with one row per language: the `lang`, the `dir` and the button text.
2. Loop over the table. The same test runs for each language.
3. For dates, prices and plurals, build the expected text with `Intl`.
4. For languages with marks or other digits (Arabic), use a pattern.

```js
const pages = [
  { lang: 'en', dir: 'ltr', button: 'Add to cart' },
  { lang: 'de', dir: 'ltr', button: 'In den Warenkorb' },
];
for (const p of pages) {
  test(`${p.lang} page`, async ({ page }) => {
    await page.goto(`/lab/i18n.html?lang=${p.lang}`);
    await expect(page.getByTestId('add-to-cart')).toHaveText(p.button);
  });
}
```

### Browser language and time zone

A real browser also has its own language and clock zone. Playwright can set both on a context:

```js
test.use({ locale: 'de-DE', timezoneId: 'Europe/Berlin' });
```

`locale` changes the language the browser reports and how `Intl` writes dates and numbers in the page. `timezoneId` changes the clock zone. Use them for pages that read the browser language or the clock.

The practice page here does not read `locale`. It reads `?lang` in the address. So the tests in this lesson use `?lang`.

Also test **text length**. German words are often longer than English words. A long word can break a button. A good test checks that the text is not cut off and the layout is still fine.

> **Analogy:** a restaurant with menus in three languages. A good inspector checks each menu. A bad inspector reads only the English one.

In plain English: one test, many languages. Build the expected text with `Intl`.

{{check:s21-i18n-testing-quiz:q3}}

{{exercise:s21-i18n-testing-date-debug}}

## Boss challenge

Finish a test file for three languages. It must catch three planted defects: an English button on the German page, a missing `dir` on the Arabic page, and one date style for every language.

{{exercise:s21-i18n-testing-boss}}

{{check:s21-i18n-testing-quiz:q5}}

## Check yourself

The quiz has six questions.

> **Interview connection:** "How do you test a site in many languages?" A good answer has four parts. Test `lang` and `dir`, and test right-to-left on its own. Build expected dates and prices with `Intl`, and never hard-code English. Set `locale` and `timezoneId` when the page reads the browser. Test long text too.

## What you just unlocked

You can test the language, direction and formats of a page. Next you will compare pictures of a page to catch layout and colour changes.
