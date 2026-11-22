// Symptom: "/home/sam/projects/.." and "/home/sam//tmp" show up in the prompt.
export function applyCd(cwd, arg) {
  return cwd + '/' + arg;
}
