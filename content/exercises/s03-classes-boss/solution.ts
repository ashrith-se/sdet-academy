export interface Driver {
  fill(selector: string, value: string): void;
  click(selector: string): void;
  textOf(selector: string): string;
}

export abstract class BasePage {
  protected readonly driver: Driver;
  abstract readonly path: string;

  constructor(driver: Driver) {
    this.driver = driver;
  }
}

export class LoginPage extends BasePage {
  static readonly selectors = {
    email: "#email",
    password: "#password",
    submit: "#login",
    message: "#message",
  } as const;

  readonly path = "/login.html";

  login(email: string, password: string): void {
    this.driver.fill(LoginPage.selectors.email, email);
    this.driver.fill(LoginPage.selectors.password, password);
    this.driver.click(LoginPage.selectors.submit);
  }

  messageText(): string {
    return this.driver.textOf(LoginPage.selectors.message);
  }
}

export class LoginFlow {
  private readonly page: LoginPage;

  constructor(page: LoginPage) {
    this.page = page;
  }

  loginAs(user: { email: string; password: string }): boolean {
    this.page.login(user.email, user.password);
    return this.page.messageText().startsWith("Welcome");
  }
}

// ---- type tests: keep these lines (never executed) ----
declare const driver: Driver;
export function neverRuns(): void {
  const page = new LoginPage(driver);
  page.login("a@example.test", "pw");
  // @ts-expect-error the driver is protected
  page.driver;
  // @ts-expect-error BasePage is abstract
  new BasePage(driver);
  const flow = new LoginFlow(page);
  flow.loginAs({ email: "a@example.test", password: "pw" });
  // @ts-expect-error the flow's page is private
  flow.page;
}
