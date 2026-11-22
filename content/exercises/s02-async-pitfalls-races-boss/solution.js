export function createCache(loader) {
  const entries = new Map();
  return {
    get(key) {
      if (entries.has(key)) return entries.get(key);
      const promise = Promise.resolve().then(() => loader(key));
      entries.set(key, promise);
      promise.catch(() => {
        if (entries.get(key) === promise) entries.delete(key);
      });
      return promise;
    },
    clear(key) {
      entries.delete(key);
    },
    size() {
      return entries.size;
    },
  };
}
