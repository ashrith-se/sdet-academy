export function describeDeps(pkg) {
  const runtime = Object.keys(pkg.dependencies ?? {}).sort();
  const dev = Object.keys(pkg.devDependencies ?? {}).sort();
  const both = runtime.filter((n) => dev.includes(n));
  return { runtime, dev, both, total: new Set([...runtime, ...dev]).size };
}
