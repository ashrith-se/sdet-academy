export function expandVars(text, env) {
  return text.replace(/\$env:(\w+)|\$\{(\w+)\}|\$(\w+)|%(\w+)%/g, (_m, a, b, c, d) => {
    const name = a ?? b ?? c ?? d;
    return env[name] ?? '';
  });
}
