# Locators: automate a login page

**You will be able to:** find elements on a page the way a user (and a screen reader) would, so your tests do not break when the page styling changes.

**Time:** about 40 minutes. **Needs:** nothing yet; this is the first hands-on lesson.

## Why this matters
Every Playwright test starts by *finding* something: a field, a button, a message. A **locator** is Playwright's description of how to find an element. A good locator survives a redesign. A bad one breaks the day someone adds a `div`.

## The idea in one minute
Playwright offers locators that mirror how people see the page:

| Locator | Finds | Example |
|---|---|---|
| `getByLabel('Email')` | a form field by its visible label | the input next to the text "Email" |
| `getByRole('button', { name: 'Login' })` | an element by accessibility role and name | the Login button |
| `getByText('Welcome')` | an element by its visible text | a message |
| `locator('div > div:nth-child(2) > button')` | an element by position in the HTML (CSS) | fragile, avoid when you can |

The practice site at `/login.html` has an Email field, a Password field and a Login button. Valid synthetic credentials: `user@example.test` / `Password123!`.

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
2. and 3. `fill` types into a field found by its label.
4. `click` presses the button found by role and name.
5. `expect(...).toHaveText` is a **web-first assertion**: it retries until the text appears or a timeout passes. You never need a fixed sleep.

Every Playwright action returns a Promise, so each line needs `await`. A missing `await` is one of the most common beginner bugs.

## Your tasks (use the exercise tabs)
1. **Guided:** finish the TODOs in the starter test, then press Run.
2. **Debug:** this test is broken because of a fragile CSS selector. Read the error, find the cause, and fix it with a role-based locator.
3. **Challenge:** write the whole test yourself. Cover a successful login **and** a failed login. No TODOs this time.

## How your work is judged
Your test must pass against the real practice app. Then the academy runs it again against deliberately broken copies of the app (for example, one that never shows the welcome message). If your test still passes there, it is not checking enough, and it will not count as *validated*.

## Knowledge check
- Why is `getByRole('button', { name: 'Login' })` more robust than `div:nth-child(3) > button`?
- What does "web-first assertion" mean, and why does it remove the need for `waitForTimeout`?
- What happens if you forget `await` before `click()`?
