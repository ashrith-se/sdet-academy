export function score(selector) {
  let base;
  if (selector.includes('data-testid')) base = 100;
  else if (/\[[^\]]*\]/.test(selector)) base = 70;
  else if (/#[\w-]+/.test(selector)) base = 60;
  else if (/\.[\w-]+/.test(selector)) base = 40;
  else base = 20;
  const nth = (selector.match(/:nth-child\(|:nth-of-type\(|:first-child|:last-child/g) || []).length;
  const stripped = selector.replace(/\[[^\]]*\]/g, '').replace(/\([^)]*\)/g, '').trim();
  const combinators = stripped.split(/\s*>\s*|\s+/).filter(Boolean).length - 1;
  const generated = /\d{4,}/.test(selector) || /(css|sc|ember)-?[a-z0-9]{4,}/i.test(selector) ? 30 : 0;
  return base - nth * 20 - Math.max(0, combinators) * 5 - generated;
}

export function rankSelectors(candidates) {
  return [...candidates].sort((a, b) => score(b) - score(a));
}
