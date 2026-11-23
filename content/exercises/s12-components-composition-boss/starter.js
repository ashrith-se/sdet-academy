// Mini boss: a page object built from parts (composition).
export class NavBar {
  constructor(page) {
    this.page = page;
  }
  async goTo(linkName) {
    await this.page.getByRole('navigation').getByRole('link', { name: linkName }).click();
  }
}
export class Toast {
  constructor(page) {
    this.page = page;
  }
  async message() {
    return await this.page.getByRole('status').textContent();
  }
}
// A finished example. It builds its parts in the constructor.
export class OrdersPage {
  constructor(page) {
    this.page = page;
    this.nav = new NavBar(page);
  }
  async open() {
    await this.page.goto('/orders.html');
  }
}
export class ShopPage {
  constructor(page) {
    this.page = page;
    // 👉 YOUR TURN: create this.nav and this.toast from the same page.
  }
  async open() {
    await this.page.goto('/shop.html');
  }
  async openOrders() {
    await this.nav.goTo('Orders');
  }
  async readToast() {
    return await this.toast.message();
  }
}
