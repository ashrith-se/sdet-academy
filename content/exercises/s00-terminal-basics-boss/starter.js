export const command = 'node';

// 👉 YOUR TURN: add the flag '--verbose' after 'app.js'
export const args = ['app.js'];

// Already written: joins the command and the arguments with spaces.
export function commandLine() {
  return [command, ...args].join(' ');
}
