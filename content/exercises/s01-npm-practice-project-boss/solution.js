const NAME = /^(?:@[a-z0-9-][a-z0-9._~-]*\/)?[a-z0-9-][a-z0-9._~-]*$/;

export function planProject(spec, registry) {
  if (typeof spec.name !== 'string' || !NAME.test(spec.name)) throw new Error('Illegal package name: ' + spec.name);
  const blocked = new Set();
  const ranges = (names) => {
    const out = {};
    for (const n of [...new Set(names ?? [])].sort()) {
      if (Object.hasOwn(registry, n)) out[n] = '^' + registry[n];
      else blocked.add(n);
    }
    return out;
  };
  const dependencies = ranges(spec.dependencies);
  const devDependencies = ranges(spec.devDependencies);
  const pkg = { name: spec.name, version: '0.1.0' };
  if (spec.description) pkg.description = spec.description;
  pkg.private = true;
  pkg.type = spec.module ? 'module' : 'commonjs';
  if (spec.scripts && Object.keys(spec.scripts).length) pkg.scripts = spec.scripts;
  if (Object.keys(dependencies).length) pkg.dependencies = dependencies;
  if (Object.keys(devDependencies).length) pkg.devDependencies = devDependencies;
  return { text: JSON.stringify(pkg, null, 2) + '\n', blocked: [...blocked].sort() };
}
