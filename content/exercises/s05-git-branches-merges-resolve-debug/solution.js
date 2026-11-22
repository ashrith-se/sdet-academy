export function resolve(text, choice) {
  if (!['ours', 'theirs', 'both'].includes(choice)) throw new Error(`Unknown choice: ${choice}`);
  return text.replace(/<<<<<<< .*\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> .*\n/g, (all, ours, theirs) => {
    if (choice === 'ours') return ours;
    if (choice === 'theirs') return theirs;
    return ours + theirs;
  });
}
