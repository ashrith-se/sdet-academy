// Quick win: a page object for the login page.
// A page object is a class that knows how to use ONE page.
export class LoginPage {
  constructor(page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/login.html');
  }
  async login(email, password) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}
