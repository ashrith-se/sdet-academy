export function resolveHost(host, table) {
  const name = host.toLowerCase().replace(/\.$/, '');
  if (name === 'localhost') return '127.0.0.1';
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(name)) return name;
  if (Object.hasOwn(table, name)) return table[name];
  throw new Error('ENOTFOUND ' + name);
}
