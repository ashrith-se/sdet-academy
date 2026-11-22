const CORE = new Set(['fs', 'path', 'os', 'http', 'https', 'assert', 'util', 'crypto', 'url', 'events', 'stream', 'zlib', 'net', 'buffer', 'readline', 'child_process']);

function toPackageName(spec) {
  if (spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('node:')) return null;
  const parts = spec.split('/');
  const name = spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
  return CORE.has(name) ? null : name;
}

export function reviewDeps(pkg, sources) {
  const runtime = new Set(Object.keys(pkg.dependencies ?? {}));
  const dev = new Set(Object.keys(pkg.devDependencies ?? {}));
  const usedByApp = new Set();
  const usedByTests = new Set();
  for (const s of sources) {
    for (const spec of s.imports) {
      const name = toPackageName(spec);
      if (name) (s.test ? usedByTests : usedByApp).add(name);
    }
  }
  const declared = new Set([...runtime, ...dev]);
  const used = new Set([...usedByApp, ...usedByTests]);
  const unused = [...declared].filter((n) => !used.has(n)).sort();
  const missing = [...used].filter((n) => !declared.has(n)).sort();
  const misplaced = [];
  for (const name of [...declared].filter((n) => used.has(n)).sort()) {
    const shouldBe = usedByApp.has(name) ? 'runtime' : 'dev';
    const isNow = runtime.has(name) ? 'runtime' : 'dev';
    if (shouldBe !== isNow) misplaced.push({ name, shouldBe });
  }
  return { unused, missing, misplaced };
}
