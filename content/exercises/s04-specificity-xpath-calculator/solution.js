const count = (text, re) => (text.match(re) || []).length;

export function specificity(selector) {
  let s = selector;
  const attrs = count(s, /\[[^\]]*\]/g);
  s = s.replace(/\[[^\]]*\]/g, ' ');
  const pseudoElements = count(s, /::[\w-]+/g);
  s = s.replace(/::[\w-]+/g, ' ');
  const pseudoClasses = count(s, /:[\w-]+/g);
  s = s.replace(/:[\w-]+/g, ' ');
  const ids = count(s, /#[\w-]+/g);
  s = s.replace(/#[\w-]+/g, ' ');
  const classes = count(s, /\.[\w-]+/g);
  s = s.replace(/\.[\w-]+/g, ' ');
  const tags = s.split(/[\s>+~]+/).filter((w) => /^[a-zA-Z]/.test(w)).length;
  return [ids, classes + attrs + pseudoClasses, tags + pseudoElements];
}
