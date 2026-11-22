const TEXT = ['txt', 'md', 'json', 'js', 'ts', 'html', 'css', 'yml', 'csv'];
const PROGRAM = ['exe', 'msi', 'sh', 'bat', 'cmd', 'ps1'];
const ARCHIVE = ['zip', 'tar', 'gz', '7z'];

export function isHidden(name) {
  return name.startsWith('.');
}

export function kindOf(extension) {
  if (TEXT.includes(extension)) return 'text';
  if (PROGRAM.includes(extension)) return 'program';
  if (ARCHIVE.includes(extension)) return 'archive';
  return 'other';
}
