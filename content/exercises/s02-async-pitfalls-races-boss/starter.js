// Boss challenge: this cache is flaky. Why? Fix it.
export function createCache(loader) {
  const values = new Map();
  return {
    async get(key) {
      if (values.has(key)) return values.get(key);
      const value = await loader(key);
      values.set(key, value);
      return value;
    },
    clear(key) {
      values.delete(key);
    },
    size() {
      return values.size;
    },
  };
}
