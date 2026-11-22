export function sortAscending(nums) {
  return [...nums].sort((a, b) => a - b);
}

export function lastItem(list) {
  return list.at(-1);
}
