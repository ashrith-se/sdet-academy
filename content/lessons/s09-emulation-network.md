> **Mission:** By the end you can switch the network off in a test and pass an HTTP login box. You can also explain HTTPS certificate settings and read a config for several browsers.

**Time:** about 18 minutes. **Needs:** `s09-emulation-permissions`.

## Hook

A support agent says: "Customers on the train lose their cart." The cart works on a stable network. On a train the network drops for ten seconds. The app never shows an error and the order is lost. You can test this on a stable network. You only need to switch the network off for a moment.

## Code you will see

| Code | Plain meaning |
|---|---|
| `context.setOffline(true)` | the network is gone for this context |
| `httpCredentials` | a user name and password for the browser login box |
| `ignoreHTTPSErrors: true` | do not stop on a certificate error (test environments only) |
| `projects: [...]` | a list of named setups in the config |
| `base64` | a way to write bytes as plain text; it is not secret |

## Concept 1: Offline mode

**Offline mode** makes all pages in a context behave as if there is no network. Requests fail at once.

```js
await context.setOffline(true);
// page.evaluate(() => fetch('/api/flags'))  -> fails
await context.setOffline(false);
// the same call works again
```

Use it to test what the visitor sees when the network drops, and what happens when it comes back. Does the app show a clear message? Does it keep the data the visitor typed?

> **Analogy:** pulling the network cable from the wall for a few seconds, then putting it back.

{{exercise:s09-emulation-network-offline}}

{{check:s09-emulation-network-quiz:q1}}

In plain English: offline mode is a switch. Test the app with it on, then off.

## Concept 2: HTTP authentication

Some sites, often staging sites, ask for a name and a password before any page loads. The browser shows a small login box. This is **HTTP authentication**.

How it works in three steps:

1. The browser asks for a page.
2. The server answers `401` and says: `WWW-Authenticate: Basic`.
3. The browser asks again with the header `Authorization: Basic <text>`.

The `<text>` is `username:password` written in base64. For `tester` and `secret` the header is `Basic dGVzdGVyOnNlY3JldA==`.

A test cannot type into the browser's box. So give the answer in advance:

```js
const context = await browser.newContext({
  httpCredentials: { username: 'tester', password: 'secret' },
});
```

> **Common mistake:** thinking base64 hides the password. It does not. Anyone who sees the header can decode it. Use HTTPS, and keep real passwords in environment variables.

{{exercise:s09-emulation-network-basic-header}}

{{check:s09-emulation-network-quiz:q2}}

{{exercise:s09-emulation-network-http-auth}}

{{check:s09-emulation-network-quiz:q3}}

In plain English: `httpCredentials` answers the browser's login box for the test.

## Concept 3: HTTPS and certificate settings

**HTTPS** is http with encryption. A **certificate** is a digital ID card of the site. A trusted authority signs it. If the certificate is not trusted, the browser stops with an error page.

Test environments often use a certificate that they made themselves ("self-signed"). The browser does not trust it. For such environments only, you can tell the context to continue:

```js
const context = await browser.newContext({ ignoreHTTPSErrors: true });
```

Or in the config: `use: { ignoreHTTPSErrors: true }`.

**Honest note:** the academy's practice app uses plain `http` on your own computer. So there is no exercise for this part. It is explained here and checked in the quiz. Use the setting in a real project only for a test site.

> **Common mistake:** leaving `ignoreHTTPSErrors: true` on for a test against the real production site. A real certificate problem would then go unnoticed.

{{check:s09-emulation-network-quiz:q4}}

In plain English: the setting skips a certificate warning. Use it for test sites only.

## Concept 4: Cross-browser projects

Different browsers draw pages in slightly different ways. A **project** in the config is a named setup. The same test files run once for each project:

```js
// playwright.config.js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
});
```

```diagram
  tests/*.spec.js  --->  project chromium  -> report
                   --->  project firefox   -> report
                   --->  project webkit    -> report
                   --->  project phone     -> report
```

**Honest note:** this academy has only Chromium. It cannot run Firefox or WebKit, so no exercise here claims cross-browser results. Real projects install the other browsers with their own command, and you need approval to download them.

{{check:s09-emulation-network-quiz:q5}}

{{check:s09-emulation-network-quiz:q6}}

## Check yourself

The quiz has six questions.

> **Interview connection:** "How do you test an app on a flaky network?" A good answer: switch the context offline in the middle of a flow, check the message and the data, and bring the network back. Slow-network tests are a later topic.

## What you just unlocked

You can test the app in the visitor's world. Stage 9 is complete: you now handle contexts, state, login, roles and emulation.
