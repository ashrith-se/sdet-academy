// Debug mission: this resolves only the first conflict.
export function resolve(text, choice) {
  return text.replace(/<<<<<<< .*\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> .*\n/, (all, ours, theirs) => {
    if (choice === 'ours') return ours;
    if (choice === 'theirs') return theirs;
    return ours + theirs;
  });
}
