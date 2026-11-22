export const makeMultiplier = (factor) => (n) => n * factor;
export const applyTwice = (fn, x) => fn(fn(x));
