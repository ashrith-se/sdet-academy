function parseSpec(spec) {
  const at = spec.lastIndexOf('@');
  return at > 0 ? { name: spec.slice(0, at), version: spec.slice(at + 1) } : { name: spec, version: null };
}

const sorted = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

export function applyNpm(pkg, argv, registry) {
  const [command, ...rest] = argv;
  const flags = rest.filter((w) => w.startsWith('-'));
  const names = rest.filter((w) => !w.startsWith('-'));
  const next = structuredClone(pkg);
  if (flags.includes('-g') || flags.includes('--global')) return { pkg: next };
  if (['uninstall', 'remove'].includes(command)) {
    for (const spec of names) {
      for (const section of ['dependencies', 'devDependencies']) {
        if (next[section]) delete next[section][parseSpec(spec).name];
      }
    }
    return { pkg: next };
  }
  if (!['install', 'i', 'add'].includes(command)) return { error: 'Unknown command: ' + command };
  const section = flags.includes('-D') || flags.includes('--save-dev') ? 'devDependencies' : 'dependencies';
  const exact = flags.includes('-E') || flags.includes('--save-exact');
  for (const spec of names) {
    const { name, version } = parseSpec(spec);
    if (!Object.hasOwn(registry, name)) return { error: 'E404 ' + name };
    const v = version ?? registry[name];
    next[section] = sorted({ ...(next[section] ?? {}), [name]: exact ? v : '^' + v });
  }
  return { pkg: next };
}
