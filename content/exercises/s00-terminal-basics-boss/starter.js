// provided helper: quote an argument so the shell sees exactly one argument
export function quoteArg(arg, shell) {
  if (arg === '') return "''";
  if (/^[A-Za-z0-9_.\/:@%+=,-]+$/.test(arg)) return arg;
  const inner = shell === 'powershell' ? arg.replace(/'/g, "''") : arg.replace(/'/g, "'\\''");
  return "'" + inner + "'";
}

export function translate(action, args, shell) {
  // TODO: validate shell and argument count, apply the remove safety guard, build the command text
  throw new Error('not implemented');
}
