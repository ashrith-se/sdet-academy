// Debug mission: this walker ignores shadow roots.
export function countByClass(node, className) {
  let total = node.classes.includes(className) ? 1 : 0;
  for (const child of node.children) {
    total += countByClass(child, className);
  }
  return total;
}
