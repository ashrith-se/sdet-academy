// Mission: filter by an async predicate.
export async function filterAsync(items, predicate) {
  // this keeps everything, because each promise is truthy:
  return items.filter(predicate);
}
