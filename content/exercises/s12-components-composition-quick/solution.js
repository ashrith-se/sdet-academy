// Quick win: a component object for the top menu.
// A component object is a class for ONE part of a page.
export class NavBar {
  constructor(root) {
    this.root = root;
  }
  async goTo(linkName) {
    await this.root.getByRole('link', { name: linkName }).click();
  }
}
