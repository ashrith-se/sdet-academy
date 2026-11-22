// Debug mission: find two bugs.
export function addTag(test, tag) {
  const copy = { ...test };
  copy.tags.push(tag);
  return copy;
}

export function timeoutOf(options) {
  return options.timeout || 5000;
}
