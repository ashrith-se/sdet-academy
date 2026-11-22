export class LoginPage {
  static #SEL = { email: '#email', password: '#password', submit: '#submit', error: '#error', welcome: '#welcome' };
  #page;

  constructor(page) {
    this.#page = page;
  }

  async login(email, password) {
    if (typeof email !== 'string' || !email.includes('@') || typeof password !== 'string' || password === '') {
      throw new Error('Invalid credentials input');
    }
    await this.#page.fill(LoginPage.#SEL.email, email);
    await this.#page.fill(LoginPage.#SEL.password, password);
    await this.#page.click(LoginPage.#SEL.submit);
    return this;
  }

  async errorMessage() {
    const text = String((await this.#page.text(LoginPage.#SEL.error)) ?? '').trim();
    return text === '' ? null : text;
  }

  async isLoggedIn() {
    const text = String((await this.#page.text(LoginPage.#SEL.welcome)) ?? '').trim();
    return text !== '';
  }
}
