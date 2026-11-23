// Quick win: a component object for the top menu.
// A component object is a class for ONE part of a page.
import type { Locator } from '@playwright/test';

export class NavBar {
  private root: Locator;

  constructor(root: Locator) {
    this.root = root;
  }

  async goTo(linkName: string) {
    // 👉 YOUR TURN: find a LINK called linkName inside the menu, then click it.
    await this.root.getByText('TODO').click();
  }
}
