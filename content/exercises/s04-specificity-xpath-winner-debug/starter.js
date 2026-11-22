// Debug mission: the "winner" prediction is wrong. specificity() is fine; the comparison is not.
function specificity(selector) {
  let s = selector;
  const count = (text, re) => (text.match(re) || []).length;
  const attrs = count(s, /\[[^\]]*\]/g);
  s = s.replace(/\[[^\]]*\]/g, ' ');
  const pe = count(s, /::[\w-]+/g);
  s = s.replace(/::[\w-]+/g, ' ');
  const pc = count(s, /:[\w-]+/g);
  s = s.replace(/:[\w-]+/g, ' ');
  const ids = count(s, /#[\w-]+/g);
  s = s.replace(/#[\w-]+/g, ' ');
  const classes = count(s, /\.[\w-]+/g);
  s = s.replace(/\.[\w-]+/g, ' ');
  const tags = s.split(/[\s>+~]+/).filter((w) => /^[a-zA-Z]/.test(w)).length;
  return [ids, classes + attrs + pc, tags + pe];
}

export function winner(rules) {
  let best = null;
  let bestScore = -1;
  for (const rule of rules) {
    const [a, b, c] = specificity(rule.selector);
    const score = a + b + c; // <- suspicious
    if (score >= bestScore) {
      best = rule;
      bestScore = score;
    }
  }
  return best ? best.color : null;
}
