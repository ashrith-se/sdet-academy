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

function compare(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

export function winner(rules) {
  let best = null;
  let bestScore = null;
  for (const rule of rules) {
    const score = specificity(rule.selector);
    if (best === null || compare(score, bestScore) >= 0) {
      best = rule;
      bestScore = score;
    }
  }
  return best ? best.color : null;
}
