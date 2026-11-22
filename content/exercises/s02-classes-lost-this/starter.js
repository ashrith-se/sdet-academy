export class Clicker {
  count = 0;
  click() {
    this.count++;
    return this.count;
  }
}

// Debug mission: the handler loses its `this`.
export function makeButton(clicker) {
  return { onClick: clicker.click };
}
