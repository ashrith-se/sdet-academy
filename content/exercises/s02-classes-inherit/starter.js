export class Page {
  constructor(path) {
    this.path = path;
  }
  describe() {
    return `page at ${this.path}`;
  }
}

// Mission: extend Page.
export class LoginPage {
  // TODO: make it extend Page
}
