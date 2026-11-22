export class Clicker {
  count = 0;
  click() {
    this.count++;
    return this.count;
  }
}

export function makeButton(clicker) {
  return { onClick: () => clicker.click() };
}
