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

  // 👉 YOUR TURN: write the three steps of a login.
  async login(email: string, password: string) {
    // 1. fill the Email field
    // 2. fill the Password field
    // 3. click the Login button
  }
}
