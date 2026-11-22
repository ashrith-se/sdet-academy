// Debug mission: run it and read the error.
export function cleanNames(names) {
  const out = [];
  for (let i = 0; i <= names.length; i++) {
    out.push(names[i].trim());
  }
  return out;
}
