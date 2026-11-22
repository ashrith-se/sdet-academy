export function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}

export function makeStepLogger() {
  const steps = [];
  return {
    log(message) { steps.push(message); },
    entries() { return [...steps]; },
    clear() { steps.length = 0; },
  };
}
