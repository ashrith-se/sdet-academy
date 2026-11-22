export class Page {
  constructor(path) {
    this.path = path;
  }
  describe() {
    return `page at ${this.path}`;
  }
}

export class LoginPage extends Page {
  constructor() {
    super('/login');
  }
  describe() {
    return super.describe() + ' (login form)';
  }
  fields() {
    return ['email', 'password'];
  }
}
