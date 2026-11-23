> **Mission:** By the end you can move a flat test into a page object. You can say what a page object holds. You can say what an action and a check are.

**Time:** about 15 minutes. **Needs:** the login test lesson (`locators-login`).

## Code you will see

| You see | It means |
|---|---|
| `class LoginPage { ... }` | a plan for one kind of object. Here: one page. |
| `constructor(page)` | runs once when you write `new LoginPage(page)` |
| `this.page` | the `page` that this object keeps |
| `async login() { ... }` | a function that can wait. Use `await` inside it. |
| `import type { Page } from '@playwright/test'` | borrows a type name only. The JavaScript version leaves this line out. |

## Hook

Maria writes 30 login tests. Each one types `getByLabel('Email')` by itself. One day the label changes to `E-mail`. Now she must fix 30 files.

A better plan keeps the label in one place. This lesson shows how.

## Concept 1: why a framework needs a plan

A **framework** is the set of shared code that all your tests use. A plan for that code is called its **architecture**.

Here is a flat test. Every detail sits in the test:

```js
test('user can log in', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
});
```

With 30 tests, those four lines appear 30 times. A change to the page means 30 edits.

```diagram
  FLAT TESTS                      WITH A PAGE OBJECT
  test A --> locators             test A --\
  test B --> locators             test B ---+--> LoginPage --> locators
  test C --> locators             test C --/
  (30 copies of the same lines)   (1 copy; fix it once)
```

> **Analogy:** a restaurant menu. Waiters do not copy the recipe each time. They say the dish name and the kitchen knows how to cook it.

In plain English: put each detail in one place, and let tests use that place.

{{check:s12-pom-basics-quiz:q1}}

## Concept 2: the page object

A **page object** is a class that knows how to use ONE page. It follows three rules:

1. It keeps the locators for its page. Tests never repeat them.
2. It offers **actions** with human names, such as `login(email, password)`.
3. It does not decide what the test should expect.

Here is the same login, as a page object:

```ts
import type { Page } from '@playwright/test';

export class LoginPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/login.html');
  }

  async login(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}
```

And now the test is short and easy to read:

```ts
const login = new LoginPage(page);
await login.open();
await login.login('user@example.test', 'Password123!');
```

This move is called a **refactor**. You change how the code is built. You do not change what it does.

In plain English: a page object is a class with the page's locators and the things you can do on that page.

Your first job is small. The password field has a wrong label in the class. Fix it.

**How this works here:** the Quick win and the Debug mission use a pretend page. It records every action, so the run takes about one second. The Mini boss uses a real browser and the practice site.

{{exercise:s12-pom-basics-quick}}

> **Common mistake:** putting a locator in the page object AND in the test. Then you have two copies again. The test should only call the page object.

{{check:s12-pom-basics-quiz:q2}}

## Concept 3: actions and checks

An **action** does something: click, fill, open. A **check** (also called an assertion) says what you expect to see.

Good page objects have actions. They also give **locators or small questions**, such as `welcome()` or `welcomeMessage()`. The test then decides what to expect.

```ts
// In the page object: WHERE the message is.
welcome(): Locator { return this.page.getByRole('status'); }

// In the test: WHAT we expect.
await expect(login.welcome()).toHaveText('Welcome, user@example.test');
```

Why? The test then reads like a story. A reader sees the expected result without opening another file. Some teams put small `expectWelcome()` methods inside the page object. That is fine if the name says what it checks. Do not hide business rules there.

One more rule: every action is async. If you forget `await`, the next line can run too early. The Debug mission shows how that looks.

In plain English: the page object knows how to act. The test knows what is right.

{{check:s12-pom-basics-quiz:q3}}

## Debug mission

A teammate's `login()` runs, yet the welcome message is empty right after. Find the cause.

{{exercise:s12-pom-basics-debug}}

The cause: the click was not awaited. `login()` returned before the click finished. Always use `await` on every Playwright action. A lint rule named `no-floating-promises` can warn you about this.

## Mini boss

Write the three steps of `login()` and run them in a real browser. The practice site `/login.html` has an Email field, a Password field and a Login button.

{{exercise:s12-pom-basics-boss}}

## Check yourself

{{check:s12-pom-basics-quiz:q4}}

> **Interview connection:** "What is the Page Object Model and why use it?" A good answer: it puts the locators and actions of one page in one class. Tests become short and readable. A page change needs one edit. Add one limit: do not put every test rule inside the page object, and do not make one giant class for the whole site.

## What you just unlocked

You can turn a flat test into a page object and explain the idea in one minute. Next you learn to build pages from smaller parts and when to avoid parent classes.
