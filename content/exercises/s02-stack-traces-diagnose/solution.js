export function diagnose(error) {
  const msg = String(error?.message ?? '');
  if (msg.includes('Cannot read properties of')) return 'missing-value';
  if (msg.endsWith('is not a function')) return 'not-a-function';
  if (error instanceof ReferenceError && msg.includes('is not defined')) return 'not-defined';
  if (msg.includes('Assignment to constant variable')) return 'const-assignment';
  if (error instanceof SyntaxError) return 'bad-json';
  return 'other';
}
