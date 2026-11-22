export function kind(selector) {
  const s = selector.trim();
  if (s.includes(',')) return 'group';
  if (/\s*>\s*/.test(s)) return 'child';
  if (/\s*\+\s*/.test(s)) return 'adjacent-sibling';
  if (/\s*~\s*/.test(s)) return 'general-sibling';
  if (/\s/.test(s)) return 'descendant';
  if (s.startsWith('#')) return 'id';
  if (s.startsWith('.')) return 'class';
  if (s.startsWith('[')) return 'attribute';
  return 'tag';
}
