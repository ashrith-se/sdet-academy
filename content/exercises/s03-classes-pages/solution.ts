export abstract class Page {
  static pagesCreated = 0;
  protected readonly baseUrl: string;
  abstract readonly path: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    Page.pagesCreated += 1;
  }

  url(): string {
    return this.baseUrl + this.path;
  }

  abstract title(): string;
}

export class LoginPage extends Page {
  readonly path = "/login.html";
  title(): string {
    return "Login";
  }
}

export class CartPage extends Page {
  readonly path = "/cart.html";
  title(): string {
    return "Your cart";
  }
}

export const page = new CartPage("http://localhost:4320");
