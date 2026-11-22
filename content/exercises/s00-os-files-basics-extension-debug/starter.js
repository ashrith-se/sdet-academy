// Symptom: wrong extensions for photo.PNG, archive.tar.gz, .gitignore.
export function extensionOf(name) {
  const parts = name.split('.');
  return parts[1] || '';
}
