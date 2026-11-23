// Debug mission: a login page object that answers too early.
export class LoginPage {
  constructor(page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/login.html');
  }
  // 👉 YOUR TURN: find what is wrong inside this action and fix it.
  async login(email, password) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    this.page.getByRole('button', { name: 'Login' }).click();
  }
  async welcomeMessage() {
    return await this.page.getByRole('status').textContent();
  }
}
