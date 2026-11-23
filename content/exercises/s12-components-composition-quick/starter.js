// Quick win: a component object for the top menu.
// A component object is a class for ONE part of a page.
export class NavBar {
  constructor(root) {
    this.root = root;
  }
  async goTo(linkName) {
    // 👉 YOUR TURN: find a LINK called linkName inside the menu, then click it.
    await this.root.getByText('TODO').click();
  }
}
