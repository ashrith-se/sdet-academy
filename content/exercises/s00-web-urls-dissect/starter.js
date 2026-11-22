// TODO: use the built-in URL class and fill in each field.
export function dissectUrl(text) {
  const u = new URL(text);
  return { scheme: '', host: '', port: 0, path: '', query: {}, fragment: '' };
}
