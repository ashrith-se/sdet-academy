export function doubleThenAdd(promise, n) {
  return promise.then((x) => x * 2).then((x) => x + n);
}

export function withDefault(promise, fallback) {
  return promise.catch(() => fallback);
}
