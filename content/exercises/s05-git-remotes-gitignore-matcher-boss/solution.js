function globToRegex(g) {
  let r = '';
  for (const c of g) {
    if (c === '*') r += '[^/]*';
    else if (c === '?') r += '[^/]';
    else r += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${r}$`);
}

function compile(line) {
  let p = line.replace(/\s+$/, '');
  if (!p || p.startsWith('#')) return null;
  let negate = false;
  if (p.startsWith('!')) {
    negate = true;
    p = p.slice(1);
  }
  let dirOnly = false;
  if (p.endsWith('/')) {
    dirOnly = true;
    p = p.slice(0, -1);
  }
  const anchored = p.includes('/');
  if (p.startsWith('/')) p = p.slice(1);
  return { negate, dirOnly, anchored, re: globToRegex(p) };
}

export function isIgnored(path, patterns) {
  const rules = patterns.map(compile).filter(Boolean);
  const segs = path.split('/');
  for (let i = 1; i <= segs.length; i++) {
    const candidate = segs.slice(0, i).join('/');
    const isDir = i < segs.length;
    let ignored = false;
    for (const r of rules) {
      if (r.dirOnly && !isDir) continue;
      const target = r.anchored ? candidate : candidate.split('/').pop();
      if (r.re.test(target)) ignored = !r.negate;
    }
    if (ignored) return true;
  }
  return false;
}
