export function isSecure(text) {
  try {
    return new URL(text).protocol === 'https:';
  } catch {
    return false;
  }
}
