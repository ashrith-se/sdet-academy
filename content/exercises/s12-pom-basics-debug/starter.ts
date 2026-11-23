// Debug mission: a login page object that answers too early.
import type { Page } from '@playwright/test';

export class LoginPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/login.html');
  }

  // 👉 YOUR TURN: find what is wrong inside this action and fix it.
  async login(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    this.page.getByRole('button', { name: 'Login' }).click();
  }

  async welcomeMessage() {
    return await this.page.getByRole('status').textContent();
  }
}
