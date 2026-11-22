// Already written: reads the name from the command line.
export function greet(commandLine) {
  const name = commandLine[2]; // item 0 = node, item 1 = the script, item 2 = the first extra word
  return 'Hello, ' + name + '!';
}

// 👉 YOUR TURN: this list pretends the command was:  node greet.js Sam
export const pretendCommandLine = ['node', 'greet.js'];
