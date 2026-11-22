export function whereAmI(globals) {
  if (globals.process?.versions?.node) return 'node';
  if (globals.window && globals.document) return 'browser';
  return 'unknown';
}
