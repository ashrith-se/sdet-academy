export function addScript(jsonText, name, command) {
  if (typeof name !== 'string' || name.trim() === '') throw new Error('Script name must be a non-empty string');
  if (typeof command !== 'string' || command.trim() === '') throw new Error('Script command must be a non-empty string');
  const pkg = JSON.parse(jsonText);
  pkg.scripts ??= {};
  if (Object.hasOwn(pkg.scripts, name)) throw new Error('Script already exists: ' + name);
  pkg.scripts[name] = command;
  return JSON.stringify(pkg, null, 2) + '\n';
}
