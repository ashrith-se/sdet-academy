// The tokenizer is provided. Your job is parseCommand at the bottom.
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

// TODO: split into { command, flags, args }.
export function parseCommand(line) {
  const [command = '', ...rest] = tokenize(line);
  return { command, flags: [], args: rest };
}
