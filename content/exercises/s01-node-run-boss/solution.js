export function parseArgs(argv) {
  const [node, script, ...rest] = argv;
  const flags = {};
  const args = [];
  let flagsDone = false;
  for (const token of rest) {
    if (flagsDone) {
      args.push(token);
    } else if (token === '--') {
      flagsDone = true;
    } else if (token.startsWith('--no-') && token.length > 5 && !token.includes('=')) {
      flags[token.slice(5)] = false;
    } else if (token.startsWith('--') && token.length > 2) {
      const i = token.indexOf('=');
      if (i === -1) flags[token.slice(2)] = true;
      else flags[token.slice(2, i)] = token.slice(i + 1);
    } else if (token.startsWith('-') && token.length > 1) {
      for (const ch of token.slice(1)) flags[ch] = true;
    } else {
      args.push(token);
    }
  }
  return { node, script, flags, args };
}
