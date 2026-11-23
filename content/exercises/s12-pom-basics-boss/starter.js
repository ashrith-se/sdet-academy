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
  // 👉 YOUR TURN: write the three steps of a login.
  async login(email, password) {
    // 1. fill the Email field
    // 2. fill the Password field
    // 3. click the Login button
  }
}
