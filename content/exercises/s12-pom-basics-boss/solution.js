// Mini boss: finish the login page object, then a real browser test uses it.
export class LoginPage {
  constructor(page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/login.html');
  }
  // Locators: they say WHERE things are. The test decides what to check.
  welcome() {
    return this.page.getByRole('status');
  }
  error() {
    return this.page.getByRole('alert');
  }
  async login(email, password) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}
