export const pkg = {
  name: 'tiny-greeter',
  version: '1.0.0',
  type: 'module',
  scripts: { start: 'node greet.js' },
};

export function greeting(name) {
  return 'Hello, ' + name + '!';
}
