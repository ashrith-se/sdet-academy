export function greet(commandLine) {
  const name = commandLine[2];
  return 'Hello, ' + name + '!';
}

export const pretendCommandLine = ['node', 'greet.js', 'Sam'];
