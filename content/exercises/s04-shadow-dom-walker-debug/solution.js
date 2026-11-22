export function countByClass(node, className) {
  let total = node.classes.includes(className) ? 1 : 0;
  for (const child of node.children) {
    total += countByClass(child, className);
  }
  if (node.shadow && node.shadow.mode === 'open') {
    for (const child of node.shadow.children) {
      total += countByClass(child, className);
    }
  }
  return total;
}
