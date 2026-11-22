export async function filterAsync(items, predicate) {
  const answers = await Promise.all(items.map((item) => predicate(item)));
  return items.filter((_, index) => answers[index]);
}
