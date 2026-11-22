function collect(source) {
  const map = new Map();
  for (const section of ['dependencies', 'devDependencies']) {
    for (const [name, range] of Object.entries(source?.[section] ?? {})) map.set(name, section + ':' + range);
  }
  return map;
}

export function lockInSync(pkg, lock) {
  const declared = collect(pkg);
  const locked = collect(lock?.packages?.[''] ?? {});
  const missing = [...declared.keys()].filter((n) => !locked.has(n)).sort();
  const extra = [...locked.keys()].filter((n) => !declared.has(n)).sort();
  const changed = [...declared.keys()].filter((n) => locked.has(n) && locked.get(n) !== declared.get(n)).sort();
  return { inSync: missing.length + extra.length + changed.length === 0, missing, extra, changed };
}
