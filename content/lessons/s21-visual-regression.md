> **Mission:** By the end you can explain how a screenshot check works, hide a part that changes by itself, and plan a suite for browsers and screen sizes.

**Time:** about 28 minutes. **Needs:** `s21-i18n-testing`.

## Hook

A developer changes one line of style. The logo moves 24 pixels to the right. The buttons still work. Every functional test passes. The next morning a designer asks: "Why does the logo look wrong?"

A functional test checks what the page does. A **visual regression test** checks what the page looks like. This lesson shows how.

## Honest note before we start

The real `toHaveScreenshot` check needs a **baseline file**. That file must stay on disk between runs. The academy runs each test in a throwaway folder that is deleted afterwards. So the academy cannot keep a baseline.

Here is how this lesson works:

- You learn the real `toHaveScreenshot` flow in text. You run it on your own computer.
- In the academy exercises you do the same idea inside one run. You take two pictures, hide the part that changes, and compare the bytes.
- Config questions about `toHaveScreenshot` options are real config objects.

Never trust a lesson that says more than it runs. This one does not.

## Code you will see

| Code | Plain meaning |
|---|---|
| `expect(page).toHaveScreenshot('visual.png')` | compare the page with a saved picture |
| `mask: [locator]` | paint over this part, so it is not compared |
| `maxDiffPixels: 50` | up to 50 pixels may differ |
| `animations: 'disabled'` | stop moving things before the picture |
| `await page.screenshot()` | take a picture and get it as bytes (a `Buffer`) |
| `a.equals(b)` | true when two `Buffer` values hold the same bytes |

## Concept 1: Baselines and `toHaveScreenshot`

A **baseline** is a saved picture of the page when it looked right. A new picture is compared with it, pixel by pixel. A **pixel** is one tiny dot of the picture.

```js
test('the visual lab looks right', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto('/lab/visual.html');
  await expect(page).toHaveScreenshot('visual.png');
});
```

What happens when you run it:

| Run | Result |
|---|---|
| 1st run, no baseline | The test **fails** with `A snapshot doesn't exist ... writing actual.` Playwright saves the baseline. |
| 2nd run | The new picture is compared with the baseline. It passes if they match. |
| Later, the logo moves | It fails. Playwright saves three pictures: expected, actual and a diff. The diff shows the changed pixels. |

The first run fails on purpose. A test must not pass when it has nothing to compare with. You look at the new baseline picture, and you commit it to Git if it looks right.

Use a **fixed viewport**, for example 800 by 600. A different size is a different picture.

```diagram
 baseline (saved)   +   new picture   ->   same?   pass
 visual-chromium-win32.png                 no      fail + diff image
```

> **Analogy:** a "find the differences" puzzle in a book. The baseline is the left picture. The new run is the right picture. The computer finds the differences for you.

> **Common mistake:** committing a baseline without looking at it. A wrong baseline makes a wrong page the "correct" one.

In plain English: save a good picture once. Compare every new picture with it.

{{check:s21-visual-regression-quiz:q1}}

## Concept 2: Platform variance and thresholds

Look at the baseline file name: `visual-chromium-win32.png`. It has the project name (`chromium`) and the platform (`win32` is Windows, `linux`, `darwin` is Mac). Playwright adds both on purpose.

The same page looks slightly different on each system. Fonts are drawn in different ways. Edges are smoothed in different ways. A different browser build can also change the pixels. So:

1. **Create baselines on the machine that compares them.** For a CI server, create them on the CI system (for example with the same Docker image).
2. **Keep one baseline per platform and per browser.** Commit them all.
3. **Never compare across systems.** A baseline from a Mac will fail on Windows, even when the page is fine.

Small differences are normal, so you can allow some. These options go in the config or in one check:

| Option | Meaning |
|---|---|
| `maxDiffPixels: 50` | up to 50 pixels may differ |
| `maxDiffPixelRatio: 0.01` | up to 1 percent of the pixels may differ |
| `threshold: 0.2` | how different one pixel colour may be (0 strict, 1 lax). 0.2 is the default |
| `animations: 'disabled'` | stop CSS animations first. This is the default for `toHaveScreenshot` |

```js
export default defineConfig({
  expect: { toHaveScreenshot: { maxDiffPixels: 50 } },
});
```

Keep the limit small. A limit of 50 pixels hides font noise. A limit of 5000 pixels hides a moved logo.

> **Common mistake:** raising `maxDiffPixels` until the test is green. That hides the bug that the test was made to find.

In plain English: baselines belong to one system and one browser. Allow a small difference, not a big one.

{{check:s21-visual-regression-quiz:q2}}

{{exercise:s21-visual-regression-options}}

## Concept 3: Mask the parts that change by themselves

Open `/lab/visual.html`. The page has a logo and three plan cards. It also has a box that says `Ticks: 4`. The number goes up every second. That box is the **dynamic region** (`data-testid="dynamic-region"`).

A picture that includes the box never matches the baseline. It is different each time. This makes a **flaky** test: a test that sometimes passes and sometimes fails with no change in the code.

The fix is to **mask** the box. A mask paints a solid colour over the part. The same colour is in the baseline and in the new picture, so that part always matches.

```js
await expect(page).toHaveScreenshot('visual.png', {
  mask: [page.getByTestId('dynamic-region')],
});
```

Other things that change by themselves: the current date and time, random ads, a carousel, a video and a blinking text cursor. Mask them, freeze them, or take a picture of one stable part with `locator.screenshot()`.

Inside the academy you can see the idea with plain `page.screenshot`. It takes the same `mask` option:

```js
const a = await page.screenshot({ mask: [region], animations: 'disabled' });
// ... time passes ...
const b = await page.screenshot({ mask: [region], animations: 'disabled' });
a.equals(b);   // true when the two pictures are the same
```

> **Analogy:** a photo of a street with a clock in the picture. You cover the clock with a sticker in every photo. Then the photos match.

> **Common mistake:** masking too much. If you mask the whole page, nothing is checked. Mask only the part that changes.

In plain English: cover the parts that change by themselves. Compare the rest.

{{check:s21-visual-regression-quiz:q3}}

{{exercise:s21-visual-regression-mask-debug}}

## Concept 4: Update baselines on purpose, and plan the suite

Sometimes the page changes on purpose. A designer picks a new blue. The old baseline is now wrong. Then you update it:

```text
npx playwright test --update-snapshots
```

In Playwright 1.63 this updates the baselines that did not match, and creates missing ones. You can also write `--update-snapshots=all` to rewrite every baseline.

Follow these steps, every time:

1. Run the tests. Read the failures and the diff images.
2. Decide: is the change on purpose?
3. If yes, run with `--update-snapshots`.
4. Look at the new pictures in your code review. A reviewer must see them.
5. Commit the new baselines together with the code change.

**Never** run `--update-snapshots` just to make a red run green. That throws away the check.

### The plan: a suite that covers browsers, screen sizes and accessibility

You now have all the pieces. Put them in one plan:

| Layer | What it checks | Where |
|---|---|---|
| Functional tests | login, search, checkout work | Chromium, and the important ones on Firefox and WebKit |
| Responsive tests | menu and table on a phone size and on a desktop size | a phone project and a desktop project |
| Language tests | `lang`, `dir`, dates and prices in each language | loop over a table of languages |
| Accessibility checks | roles, labels, keyboard order (earlier lessons) | on every important page |
| Visual tests | a few stable pages, with masks | one platform and one browser, baselines committed |

Keep the visual part small. Pictures cost time and need care. Use them for pages where the look matters, such as the home page and the checkout.

A good idea: run the visual tests on one project only, for example Chromium on your CI system. Use your role, label and text checks for the other browsers.

In plain English: visual checks guard the look. Keep them few and stable. Let the other layers guard the behaviour.

{{check:s21-visual-regression-quiz:q4}}

## Boss challenge

Finish a visual test. It must pass on the healthy page. It must fail when the logo is shifted and when a colour changes.

{{exercise:s21-visual-regression-boss}}

{{check:s21-visual-regression-quiz:q5}}

## Check yourself

The quiz has six questions.

> **Interview connection:** "How do you stop visual tests from being flaky?" A good answer has these parts. Fix the viewport and turn animations off. Mask dynamic regions. Create baselines on the same platform that compares them. Keep a small pixel limit. Update baselines only on purpose, and with a review.

## What you just unlocked

You can plan and write checks for browsers, screen sizes, languages and the look of a page. This finishes the compatibility part of Stage 21.
