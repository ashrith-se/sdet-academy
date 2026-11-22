export function addTag(test, tag) {
  return { ...test, tags: [...test.tags, tag] };
}

export function timeoutOf(options) {
  return options.timeout ?? 5000;
}
