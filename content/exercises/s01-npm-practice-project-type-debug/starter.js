// greet.js starts with:   import path from 'node:path';
// $ node greet.js
// SyntaxError: Cannot use import statement outside a module
export const pkg = {
  name: 'tiny-greeter',
  version: '1.0.0',
  // 👉 YOUR TURN: change the module type so import works
  type: 'commonjs',
};
