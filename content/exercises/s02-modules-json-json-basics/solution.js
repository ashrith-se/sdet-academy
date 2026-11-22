export function pretty(data) {
  return JSON.stringify(data, null, 2);
}

export function deepCopy(data) {
  return JSON.parse(JSON.stringify(data));
}

export function safeParse(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}
