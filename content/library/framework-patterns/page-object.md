---
title: Page object
tags: page object, POM, locators, structure
---
Purpose: keep the locators and steps of one page in one class, so tests read like a short story.

```ts
import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async signIn(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
```

Rules that keep it healthy:
- A method is something a user does (`signIn`), not one single click.
- Locators live in the class. The `expect` calls stay in the test, so the test shows what is checked.
- One class per page or per big area of a page.

When not to use it: a test with one page and two steps. A plain locator is clearer. Wait until a page is used in at least two tests.

In plain English: a page object is a small helper that knows where things are on one page. If a button changes, you fix one file.

Lessons: s12-pom-basics, p09-framework-structure-config.
