**By the end you can:** find elements on a page the way a user does, write a login test, and fix a test that breaks when the page changes.

**Time:** about 40 minutes. **Needs:** nothing yet; this is the first hands-on lesson.

## Why this matters
Every Playwright test starts by *finding* something, such as a field, a button or a message. A **locator** tells Playwright how to find one element on the page. A good locator still works after a redesign. A bad one breaks the day someone adds a `div`.

In plain English: a locator is the address of one thing on the page.

## The idea in one minute
Playwright has locators that work the way people see the page. Here are four of them:

| Locator | Finds | Example |
|---|---|---|
| `getByLabel('Email')` | a form field by its visible label | the input next to the text "Email" |
| `getByRole('button', { name: 'Login' })` | an element by accessibility role and name | the Login button |
| `getByText('Welcome')` | an element by its visible text | a message |
| `locator('div > div:nth-child(2) > button')` | an element by position in the HTML (CSS) | fragile, avoid when you can |

The practice site at `/login.html` has an Email field, a Password field and a Login button. Use these made-up login details: `user@example.test` / `Password123!`.

## Demonstration
```js
import { test, expect } from '@playwright/test';

test('user can log in', async ({ page }) => {
  await page.goto('/login.html');                              // 1
  await page.getByLabel('Email').fill('user@example.test');    // 2
  await page.getByLabel('Password').fill('Password123!');      // 3
  await page.getByRole('button', { name: 'Login' }).click();   // 4
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test'); // 5
});
```
1. `page.goto` opens the page. The relative path works because the academy sets a `baseURL`.
2. And 3. `fill` types into a field found by its label.
4. `click` presses the button found by role and name.
5. `expect(...).toHaveText` is a **web-first assertion**: it tries again and again until the text appears or the time limit ends. So you never need a fixed pause.

Every Playwright action returns a Promise. A Promise is a result that arrives a little later. So each line needs `await`, which means "wait for it". A missing `await` is one of the most common beginner bugs.

## Your tasks (use the exercise tabs)
1. **Guided:** finish the TODOs in the starter test, then press Run.
2. **Debug:** this test is broken because of a fragile CSS selector. Read the error, find the cause, and fix it with a role-based locator.
3. **Challenge:** write the whole test yourself. Cover a successful login **and** a failed login. No TODOs this time.

## How your work is judged
Your test must pass against the real practice app. Then the academy runs it again against broken copies of the app, made on purpose. One example is a copy that never shows the welcome message. If your test still passes there, it is not checking enough. Then it will not count as *validated*.

## Knowledge check
- Why is `getByRole('button', { name: 'Login' })` more robust than `div:nth-child(3) > button`?
- What does "web-first assertion" mean, and why does it remove the need for `waitForTimeout`?
- What happens if you forget `await` before `click()`?
