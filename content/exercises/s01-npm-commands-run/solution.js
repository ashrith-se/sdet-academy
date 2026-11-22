export function planNpmRun(pkg, argv) {
  const scripts = pkg.scripts ?? {};
  let [word, ...rest] = argv;
  if (word === 'test' || word === 'start') {
    rest = [word, ...rest];
    word = 'run';
  }
  if (word !== 'run') return { error: 'Unknown command: ' + word };
  const dd = rest.indexOf('--');
  const before = dd === -1 ? rest : rest.slice(0, dd);
  const extra = dd === -1 ? [] : rest.slice(dd + 1);
  const name = before[0];
  if (name === undefined) return { list: Object.keys(scripts) };
  if (!Object.hasOwn(scripts, name)) return { error: 'Missing script: "' + name + '"' };
  const main = extra.length ? scripts[name] + ' ' + extra.join(' ') : scripts[name];
  const commands = [];
  if (Object.hasOwn(scripts, 'pre' + name)) commands.push({ script: 'pre' + name, command: scripts['pre' + name] });
  commands.push({ script: name, command: main });
  if (Object.hasOwn(scripts, 'post' + name)) commands.push({ script: 'post' + name, command: scripts['post' + name] });
  return { commands };
}
