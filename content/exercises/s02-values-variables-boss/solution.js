export function describe(value) {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return `array of ${value.length}`;
  switch (typeof value) {
    case 'number': return `number: ${value}`;
    case 'string': return `string: "${value}"`;
    case 'boolean': return `boolean: ${value}`;
    case 'function': return 'function';
    default: return 'object';
  }
}
