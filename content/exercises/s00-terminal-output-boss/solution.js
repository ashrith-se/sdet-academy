const RULES = [
  ['port-in-use', null, /EADDRINUSE|address already in use/i],
  ['command-not-found', [127, 9009], /command not found|is not recognized as the name of a cmdlet|is not recognized as an internal or external command/i],
  ['permission', [126], /permission denied|access is denied|access to the path|is denied|EACCES|EPERM/i],
  ['missing-file', null, /no such file or directory|cannot find path|ENOENT|cannot find module/i],
  ['network', null, /ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|ECONNRESET|proxy/i],
  ['syntax', null, /SyntaxError/i],
];

export function diagnose({ exitCode, stderr }) {
  if (exitCode === 0) return 'success';
  const text = stderr ?? '';
  for (const [category, codes, re] of RULES) {
    if ((codes && codes.includes(exitCode)) || re.test(text)) return category;
  }
  return 'unknown';
}
