> **Mission:** By the end you can make a test browser pretend to be in another place, language, time zone, colour scheme and device, and check how the page reacts.

**Time:** about 18 minutes. **Needs:** `s09-cookies-storage`.

## Hook

A shop shows the date of delivery. A customer in Berlin orders at 00:30 local time. The page says the order was made on the 31st of January. It was the 1st of February in Berlin. The server was in another time zone. The tests ran fine on the developer's laptop, because the laptop was in the same zone as the server.

A real visitor can sit anywhere. A good test can too.

## Code you will see

| Code | Plain meaning |
|---|---|
| `locale: 'de-DE'` | the language and number style of the browser |
| `timezoneId: 'Europe/Berlin'` | the clock zone of the browser |
| `colorScheme: 'dark'` | the visitor likes dark mode |
| `geolocation: { latitude, longitude }` | the position the browser reports |
| `permissions: ['geolocation']` | the visitor allowed this feature |
| `...devices['Pixel 7']` | copy all the settings of that phone here |

## Concept 1: Locale, time zone and colour scheme

A **context** can pretend to be a visitor from anywhere. You give the settings when you create it.

```js
const context = await browser.newContext({
  locale: 'de-DE',
  timezoneId: 'Europe/Berlin',
  colorScheme: 'dark',
});
```

What the page then sees:

| Page code | Result |
|---|---|
| `navigator.language` | `de-DE` |
| `Intl.DateTimeFormat().resolvedOptions().timeZone` | `Europe/Berlin` |
| `matchMedia('(prefers-color-scheme: dark)').matches` | `true` |
| the date 23:30 UTC on 31 Jan, written as local text | `1.2.2026` |

The last row is the Berlin bug from the hook. It shows why testers set the time zone.

> **Analogy:** A film set. You change the sign on the door, the clock on the wall and the language on the radio. The actor (the page) believes it is in Berlin.

In a test file you can also set these for all tests: `test.use({ locale: 'de-DE' })`. And `page.emulateMedia({ colorScheme: 'dark' })` changes the colour scheme of one page while it is open.

{{check:s09-emulation-permissions-quiz:q2}}

{{exercise:s09-emulation-permissions-berlin}}

{{check:s09-emulation-permissions-quiz:q6}}

In plain English: set the language, the clock and the colour scheme, then check what the page shows.

## Concept 2: Geolocation and permissions

**Geolocation** is the position of the visitor. A page can ask for it. A real browser first asks the visitor: "Allow this site to know your location?" A test cannot click that box, so it sets two things:

- `geolocation`: the position to report.
- `permissions`: the list of features the visitor allowed.

```js
const context = await browser.newContext({
  geolocation: { latitude: 52.52, longitude: 13.405 },
  permissions: ['geolocation'],
});
```

Without `permissions`, the page gets the error `User denied Geolocation`. You can also change the position later with `await context.setGeolocation({ latitude, longitude })`. This is useful for a "store near me" test.

> **Common mistake:** setting a position and forgetting the permission. The position is then never delivered.

{{check:s09-emulation-permissions-quiz:q1}}

{{exercise:s09-emulation-permissions-location}}

In plain English: a location test needs the position and the permission.

## Concept 3: Viewport and device emulation

The **viewport** is the size of the visible page area. Apps change their layout for narrow screens. To test that, set the size:

```js
const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
```

A **device** is a ready-made bundle of settings. It holds the screen size, the pixel density, a touch screen, the mobile flag and the browser text. Playwright has a list of them in `devices`:

```js
import { devices } from '@playwright/test';
const context = await browser.newContext({ ...devices['Pixel 7'] });
```

Result: the page sees a 412 pixel wide screen, a touch screen, and a browser text that contains the word `Mobile`.

**Honest note:** this is emulation. The browser on your computer pretends to be a phone. It does not run Android, and it cannot find real phone bugs. Use real devices for those.

{{check:s09-emulation-permissions-quiz:q3}}

{{exercise:s09-emulation-permissions-phone}}

{{check:s09-emulation-permissions-quiz:q5}}

In plain English: a device is a bundle of settings. Spread it into the context.

## Check yourself

The quiz has six questions. Question 4 is about all the context settings you met.

> **Interview connection:** "How do you test a page for users in other countries?" A good answer: set `locale` and `timezoneId` on the context, test dates near midnight and month ends, and test with a right-to-left or long-text language if the design allows it.

## What you just unlocked

You can change the visitor's world. Next you will change the network: offline mode, HTTP login boxes, HTTPS certificates and several browsers.
