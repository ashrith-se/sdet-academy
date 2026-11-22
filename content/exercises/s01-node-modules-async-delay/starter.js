// TODO 1: a Promise that resolves with value after ms milliseconds
export function delay(ms, value) {
  return Promise.resolve(value);
}

// TODO 2: race the promise against a timer that rejects
export function withTimeout(promise, ms) {
  return promise;
}
