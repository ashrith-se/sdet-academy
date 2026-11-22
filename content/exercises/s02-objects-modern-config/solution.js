export function mergeConfig(base, overrides) {
  return { ...base, ...overrides };
}

export function sum(...nums) {
  return nums.reduce((a, b) => a + b, 0);
}

export function splitFirst(list) {
  const [first, ...rest] = list;
  return { first, rest };
}
