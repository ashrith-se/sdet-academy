export function quoteArg(arg, shell) {
  if (arg === '') return "''";
  if (/^[A-Za-z0-9_.\/:@%+=,-]+$/.test(arg)) return arg;
  const inner = shell === 'powershell' ? arg.replace(/'/g, "''") : arg.replace(/'/g, "'\\''");
  return "'" + inner + "'";
}

const TABLE = {
  pwd: { n: [0], bash: () => 'pwd', powershell: () => 'Get-Location' },
  list: { n: [0, 1], bash: (a) => ['ls', ...a].join(' '), powershell: (a) => ['Get-ChildItem', ...a].join(' ') },
  show: { n: [1], bash: (a) => 'cat ' + a[0], powershell: (a) => 'Get-Content ' + a[0] },
  mkdir: { n: [1], bash: (a) => 'mkdir ' + a[0], powershell: (a) => 'New-Item -ItemType Directory -Path ' + a[0] },
  copy: { n: [2], bash: (a) => 'cp ' + a.join(' '), powershell: (a) => 'Copy-Item ' + a.join(' ') },
  move: { n: [2], bash: (a) => 'mv ' + a.join(' '), powershell: (a) => 'Move-Item ' + a.join(' ') },
  remove: { n: [1], bash: (a) => 'rm ' + a[0], powershell: (a) => 'Remove-Item ' + a[0] },
};

function unsafeRemove(t) {
  return t === '' || /[*?]/.test(t) || ['/', '~', '.', '..'].includes(t) || /[\\/]$/.test(t) || /^[A-Za-z]:[\\/]?$/.test(t);
}

export function translate(action, args, shell) {
  if (shell !== 'bash' && shell !== 'powershell') throw new Error('Unknown shell: ' + shell);
  const entry = Object.hasOwn(TABLE, action) ? TABLE[action] : undefined;
  if (!entry) throw new Error('Unknown action: ' + action);
  if (!entry.n.includes(args.length)) throw new Error('Wrong number of arguments for ' + action);
  if (action === 'remove' && unsafeRemove(args[0])) throw new Error('Refusing to remove: ' + args[0]);
  return entry[shell](args.map((a) => quoteArg(a, shell)));
}
