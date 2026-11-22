export function quoteArg(arg, shell) {
  if (arg === '') return "''";
  if (/^[A-Za-z0-9_.\/:@%+=,-]+$/.test(arg)) return arg;
  const inner = shell === 'powershell' ? arg.replace(/'/g, "''") : arg.replace(/'/g, "'\\''");
  return "'" + inner + "'";
}

export function buildCommand(command, args, shell) {
  return [command, ...args.map((a) => quoteArg(a, shell))].join(' ');
}
