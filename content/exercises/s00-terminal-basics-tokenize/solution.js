export function tokenize(line) {
  const tokens = [];
  let cur = '';
  let quote = null;
  let started = false; // true once a token has begun (an empty "" is still a token)
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
    } else if (/\s/.test(ch)) {
      if (started) {
        tokens.push(cur);
        cur = '';
        started = false;
      }
    } else {
      cur += ch;
      started = true;
    }
  }
  if (quote) throw new Error('Unclosed quote: ' + quote);
  if (started) tokens.push(cur);
  return tokens;
}
