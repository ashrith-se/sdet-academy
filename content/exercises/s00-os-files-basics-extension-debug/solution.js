export function getExtension(name) {
  const parts = name.split('.');
  return parts[parts.length - 1];
}
