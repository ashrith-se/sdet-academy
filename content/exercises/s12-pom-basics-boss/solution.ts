// Mini boss: finish the login page object, then a real browser test uses it.
import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/login.html');
  }

  // Locators: they say WHERE things are. The test decides what to check.
  welcome(): Locator {
    return this.page.getByRole('status');
  }

  error(): Locator {
    return this.page.getByRole('alert');
  }

  async login(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}
