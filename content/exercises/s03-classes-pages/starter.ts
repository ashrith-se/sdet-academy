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

// TODO: fill in what the compiler says is missing
export class CartPage extends Page {}

// TODO: a Page cannot be created directly. Create a CartPage.
export const page = new Page("http://localhost:4320");
