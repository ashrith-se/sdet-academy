export class BrowserHistory {
  #entries;
  #index = 0;
  constructor(start = 'about:blank') {
    this.#entries = [start];
  }
  visit(url) {
    if (url === this.current) return;
    this.#entries.splice(this.#index + 1);
    this.#entries.push(url);
    this.#index = this.#entries.length - 1;
  }
  back() {
    if (!this.canGoBack) return false;
    this.#index--;
    return true;
  }
  forward() {
    if (!this.canGoForward) return false;
    this.#index++;
    return true;
  }
  replace(url) {
    this.#entries[this.#index] = url;
  }
  get current() {
    return this.#entries[this.#index];
  }
  get canGoBack() {
    return this.#index > 0;
  }
  get canGoForward() {
    return this.#index < this.#entries.length - 1;
  }
  get entries() {
    return [...this.#entries];
  }
}
