// Symptom: buildCommand("rm", ["my notes.txt"], "bash") prints  rm my notes.txt
export function buildCommand(command, args, shell) {
  return [command, ...args].join(' ');
}
