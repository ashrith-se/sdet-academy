export function getPath(data, path) {
  const steps = path.match(/[^.[\]]+/g) ?? [];
  let current = data;
  for (const step of steps) {
    if (current === null || typeof current !== 'object' || !Object.hasOwn(current, step)) return undefined;
    current = current[step];
  }
  return current;
}
