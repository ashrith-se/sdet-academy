export interface Driver {
  fill(selector: string, value: string): void;
  click(selector: string): void;
  textOf(selector: string): string;
}

// TODO: BasePage, LoginPage and LoginFlow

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
