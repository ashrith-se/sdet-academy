export class TestResult {
  #reason = '';

  constructor(name, status = 'pending') {
    this.name = name;
    this.status = status;
  }

  pass() {
    this.status = 'pass';
    return this;
  }

  fail(reason) {
    this.status = 'fail';
    this.#reason = reason;
    return this;
  }

  get summary() {
    return this.#reason ? `${this.name}: ${this.status} (${this.#reason})` : `${this.name}: ${this.status}`;
  }

  static pending(name) {
    return new TestResult(name);
  }
}
