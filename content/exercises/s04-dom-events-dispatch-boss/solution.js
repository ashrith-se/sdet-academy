export function dispatch(target, type) {
  const ancestors = [];
  for (let n = target.parent; n; n = n.parent) ancestors.unshift(n); // root ... parent
  let stopped = false;
  const event = { type, target, currentTarget: null, stopPropagation() { stopped = true; } };
  const run = (node, accept) => {
    event.currentTarget = node;
    for (const l of [...(node.listeners?.[type] ?? [])]) if (accept(l)) l.fn(event);
  };
  for (const node of ancestors) {
    if (stopped) return;
    run(node, (l) => l.capture);
  }
  if (stopped) return;
  run(target, () => true);
  for (const node of [...ancestors].reverse()) {
    if (stopped) return;
    run(node, (l) => !l.capture);
  }
}
