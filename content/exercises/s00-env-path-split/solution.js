export function splitPath(value, platform) {
  const sep = platform === 'windows' ? ';' : ':';
  return value.split(sep).filter((d) => d !== '');
}
