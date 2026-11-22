export function jsonType(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return 'invalid';
  }
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}
