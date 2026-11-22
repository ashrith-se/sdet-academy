export const command = 'node';

export const args = ['app.js', '--verbose'];

export function commandLine() {
  return [command, ...args].join(' ');
}
