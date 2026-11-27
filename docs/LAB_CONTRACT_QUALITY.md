# Lab contract: Quality lab (Stage 21)

Base URL: `http://127.0.0.1:4320`. All pages work offline, link back to `/lab.html`, and use synthetic data.
Server module: `src/practice-app/labs/quality-lab.ts`. Tests: `tests/practice-app/lab-quality.test.ts`.

## Common rules
- The server renders each page. The planted defect is chosen per request from header `x-mutant` or cookie `mutant`. Turn one on with `extraHTTPHeaders: { 'x-mutant': id }` on the context, or `context.addCookies([{ name: 'mutant', value: id, url }])`.
- `<body data-lab-ready="true">` is present in the first HTML (no `/api/flags` wait needed). Waiting for it is still safe.
- Mutant ids start with `q-`. Every page has a link `Back to labs`.
- Find things by role, label or `data-testid`. Do not use CSS ids unless the contract says so.
- No state is kept on the server. `POST /__reset` is safe to call.
- Viewport matters for the responsive and visual pages. Set it in the test (`browser.newContext({ viewport })` or `page.setViewportSize`).

## 1. /lab/a11y-form.html  (accessibility)
Title "Accessibility lab", h1 "Create your account".

| Part | Find with | Healthy behaviour |
|---|---|---|
| Landmarks | `getByRole('banner')`, `getByRole('navigation', { name: 'Main' })`, `getByRole('main')` | One of each. Nav links: `Sign up`, `Help`. Link `Back to labs` is in the header before the nav |
| Image | `getByRole('img', { name: 'Academy logo' })` (also `data-testid=logo`) | Has `alt="Academy logo"` |
| Fields | `getByLabel('Full name')`, `getByLabel('Email address')`, `getByLabel('Password')`, `getByLabel('I accept the terms')` (checkbox) | Real `<label for>`. Placeholders repeat the label text (so `getByPlaceholder` also works, but it is not a label) |
| Submit | `getByRole('button', { name: 'Create account' })` | A real `<button type=submit>`. Works with mouse and Enter or Space |
| Status | `getByRole('status')` (also `data-testid=form-status`, `aria-live=polite`, always in the page, empty at first) | Missing field or terms: `Please fill in every field and accept the terms.` Bad email: `Enter a valid email address.` Success: `Account created for sam@example.test` |
| Tab order | Press `Tab` from the top of the page | `Back to labs`, `Sign up`, `Help`, Full name, Email, Password, terms checkbox, `Create account`, `Open help` (no positive tabindex) |
| Focus | Any control | A visible outline (3 px blue) on `:focus-visible` |
| Help dialog | button `Open help` (`id=help-open`); `getByRole('dialog', { name: 'Help' })`; inside: buttons `Contact support`, `Close` | Opening moves focus to `Close`. Tab and Shift+Tab stay inside the dialog (two buttons). `Escape` or `Close` hides it and focus returns to `Open help`. `Contact support` sets `help-result` to `Support will contact you.` |

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `q-a11y-no-label` | No `<label>` elements. Only placeholders remain | Use `getByLabel(...)` (fails: 0 matches). Do not fall back to `getByPlaceholder` |
| `q-a11y-div-button` | Create account is a `div` (`data-testid=submit-button`) with a click handler, no role, no tabindex | Use `getByRole('button', { name: 'Create account' })`, or check Tab reaches it |
| `q-a11y-no-alt` | The logo has no `alt` attribute | `getByRole('img', { name: 'Academy logo' })` fails; or assert the `alt` attribute exists |
| `q-a11y-focus-trap-broken` | Escape does nothing. Closing with `Close` leaves focus on the page body | Press Escape and expect the dialog hidden; after closing expect `Open help` `toBeFocused()` |
| `q-a11y-tab-order` | Positive `tabindex` on Create account (1) and on the three fields (2, 3, 4): the button gets focus first | Press Tab and compare the sequence with the list above |

Playwright snippets (all pass on the healthy app, fail with the named mutant):
```ts
// q-a11y-no-label, q-a11y-div-button, q-a11y-no-alt
await page.getByLabel('Full name').fill('Sam Test');
await page.getByLabel('Email address').fill('sam@example.test');
await page.getByLabel('Password').fill('longenough1');
await page.getByLabel('I accept the terms').check();
await page.getByRole('button', { name: 'Create account' }).click();
await expect(page.getByRole('status')).toHaveText('Account created for sam@example.test');
await expect(page.getByRole('img', { name: 'Academy logo' })).toBeVisible();

// q-a11y-focus-trap-broken
const opener = page.getByRole('button', { name: 'Open help' });
await opener.focus();
await page.keyboard.press('Enter');
const dialog = page.getByRole('dialog', { name: 'Help' });
await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
await page.keyboard.press('Escape');
await expect(dialog).toBeHidden();
await expect(opener).toBeFocused();

// q-a11y-tab-order (load the page fresh, do not click first)
const seen: string[] = [];
for (let i = 0; i < 5; i++) {
  await page.keyboard.press('Tab');
  seen.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent?.trim() || ''));
}
expect(seen).toEqual(['Back to labs', 'Sign up', 'Help', 'fullname', 'email']);
```

## 2. /lab/i18n.html?lang=en|de|ar  (internationalisation)
Query parameters: `lang` = `en` (default, also used for unknown values), `de`, `ar`. `count` = whole number 0 to 1000 (default 3) for the plural text.
Title "Internationalisation lab". The page has a nav `Language` with links `English`, `Deutsch`, `العربية`.

| Part | Find with | `en` | `de` | `ar` |
|---|---|---|---|---|
| `<html>` | `page.locator('html')` | `lang=en dir=ltr` | `lang=de dir=ltr` | `lang=ar dir=rtl` |
| Name (h1) | `getByTestId('product-name')` | `Wireless mouse` | `Kabellose Maus` | `ماوس لاسلكي` |
| Price | `getByTestId('price')` (`Intl.NumberFormat`) | `$1,234.50` | `1.234,50 €` (space is a no-break space) | `‏١٬٢٣٤٫٥٠ ج.م.‏` (Arabic digits, marks around it) |
| Date (fixed: 5 March 2026) | `getByTestId('release-date')` (`<time datetime=2026-03-05>`, `Intl.DateTimeFormat` long) | `March 5, 2026` | `5. März 2026` | `٥ مارس ٢٠٢٦` |
| Plural | `getByTestId('review-count')` (`Intl.PluralRules`) | `3 reviews`; `count=1`: `1 review` | `3 Bewertungen`; `count=1`: `1 Bewertung` | `٣ تقييمات` (few); `count=1`: `تقييم واحد` |
| Button | `getByTestId('add-to-cart')` | `Add to cart` | `In den Warenkorb` | `أضف إلى السلة` |

The strings come from ICU in the Node that runs the app, so a test should compare them with a regular expression or with `Intl` run in the test, not with a fixed string, when the exact marks matter. Playwright can also set the browser language: `browser.newContext({ locale: 'de-DE' })` (does not change this page: it uses `?lang`).

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `q-i18n-hardcoded-english` | `?lang=de`: button says `Add to cart` | Assert the German button text, not only that a button exists |
| `q-i18n-no-rtl` | `?lang=ar`: `<html>` has no `dir` attribute | `expect(page.locator('html')).toHaveAttribute('dir', 'rtl')` |
| `q-i18n-date-format` | Date is `03/05/2026` in every language | Assert the localized date text for `de` and `en` |

Playwright snippets:
```ts
// q-i18n-hardcoded-english
await page.goto('/lab/i18n.html?lang=de');
await expect(page.locator('html')).toHaveAttribute('lang', 'de');
await expect(page.getByTestId('add-to-cart')).toHaveText('In den Warenkorb');

// q-i18n-no-rtl
await page.goto('/lab/i18n.html?lang=ar');
await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

// q-i18n-date-format
await page.goto('/lab/i18n.html?lang=de');
await expect(page.getByTestId('release-date')).toHaveText('5. März 2026');
```

## 3. /lab/responsive.html  (responsive layout)
Title "Responsive lab", h1 "Recent orders". The breakpoint is 768 px: 768 px and wider is "desktop"; 767 px and narrower is "mobile".

| Part | Find with | Desktop (>= 768) | Mobile (< 768) |
|---|---|---|---|
| Menu | `getByRole('navigation', { name: 'Main menu' })`, links `Home`, `Products`, `Orders`, `Help` (list `data-testid=site-menu`) | Links visible | Links hidden until the menu button is pressed |
| Menu button | `getByRole('button', { name: 'Menu' })` (`aria-expanded`, `aria-controls=site-menu`) | Hidden | Visible. Click sets `aria-expanded=true` and shows the links. Click again hides them |
| Orders table | `getByTestId('orders')`, rows `getByTestId('order-row')` (4 rows: A-100 Ada $25.00 Shipped, A-101 Ben $40.50 Packed, A-102 Cy $12.00 New, A-103 Dee $99.99 Shipped), column headers in `thead` | Normal table, header row visible | Each row becomes a card (`display:block`), `thead` hidden, each cell shows its column name (cell `data-label`: Order, Customer, Total, Status) |
| Scrolling | `document.documentElement.scrollWidth <= clientWidth` | no sideways scroll | no sideways scroll at 375 px |

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `q-resp-menu-missing-mobile` | Mobile: no `Menu` button in the page and the links stay hidden. Desktop is fine | At a 375 px viewport, expect the `Menu` button visible and the links reachable |
| `q-resp-overflow` | Mobile: the table keeps `min-width: 700px` (no cards), page scrolls sideways | At 375 px, expect `scrollWidth <= clientWidth` |

Playwright snippets:
```ts
await page.setViewportSize({ width: 375, height: 700 });
await page.goto('/lab/responsive.html');
// q-resp-menu-missing-mobile
const burger = page.getByRole('button', { name: 'Menu' });
await expect(burger).toBeVisible();
await expect(page.getByRole('link', { name: 'Products' })).toBeHidden();
await burger.click();
await expect(page.getByRole('link', { name: 'Products' })).toBeVisible();
// q-resp-overflow
const noSideScroll = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
expect(noSideScroll).toBe(true);
// desktop
await page.setViewportSize({ width: 1024, height: 700 });
await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
```

## 4. /lab/visual.html  (visual checks)
Title "Visual lab", h1 "Visual lab". A fixed layout: top bar, logo (48 x 48 px, `getByTestId('logo')`, at x = 24 on the page), three plan cards (`Basic`, `Team`, `organization`) inside `getByRole('region', { name: 'Plans' })`. Blue accent `#1d4ed8`. Fonts are `system-ui` with fixed sizes. No animation, no date, no random data.

Dynamic region: `getByTestId('dynamic-region')` shows `Ticks: N` and goes up by one every second. It has a fixed width, so the layout does not move. **Mask it** in screenshots: `mask: [page.getByTestId('dynamic-region')]`.

Use a fixed viewport (for example 800 x 600) for the picture. Baseline images depend on the operating system and the browser build, so create the baseline on the machine that compares it (`npx playwright test --update-snapshots`).

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `q-visual-shifted-logo` | The logo is 24 px further right (x = 48) | Compare a screenshot with a baseline (or assert the logo box) |
| `q-visual-color-change` | Card borders and titles are red `#b91c1c` instead of blue | Compare a screenshot with a baseline |

Playwright snippets:
```ts
await page.setViewportSize({ width: 800, height: 600 });
await page.goto('/lab/visual.html');
await expect(page).toHaveScreenshot('visual.png', { mask: [page.getByTestId('dynamic-region')] });
// without the mask this fails on the healthy app too, because the counter changes
```
First run: `npx playwright test --update-snapshots` on the healthy app creates `visual.png`. Later runs pass on the healthy app and fail with `q-visual-shifted-logo` or `q-visual-color-change`.
