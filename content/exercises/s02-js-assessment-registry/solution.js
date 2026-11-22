export class DuplicateTestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DuplicateTestError';
  }
}

export class TestRegistry {
  #tests = new Map();
  #plugins = [];

  register(name, fn) {
    if (typeof name !== 'string' || name === '') throw new TypeError('Test name must be a non-empty string');
    if (typeof fn !== 'function') throw new TypeError('Test body must be a function');
    if (this.#tests.has(name)) throw new DuplicateTestError(`Test already registered: ${name}`);
    this.#tests.set(name, fn);
    return this;
  }

  names() {
    return [...this.#tests.keys()].sort();
  }

  use(plugin) {
    this.#plugins.push(plugin);
    return this;
  }

  async #callHooks(method, ...args) {
    for (const plugin of this.#plugins) {
      try {
        await plugin?.[method]?.(...args);
      } catch {
        // hook errors never change the test outcome
      }
    }
  }

  async run(name) {
    const fn = this.#tests.get(name);
    if (!fn) throw new Error(`Unknown test: ${name}`);
    await this.#callHooks('before', name);
    let outcome;
    try {
      const value = await fn();
      outcome = { ok: true, value };
      return value;
    } catch (error) {
      outcome = { ok: false, error };
      throw error;
    } finally {
      await this.#callHooks('after', name, outcome);
    }
  }
}
