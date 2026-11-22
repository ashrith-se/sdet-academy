export function captureError(fn) {
  try {
    fn();
  } catch (value) {
    if (value instanceof Error) {
      const frames = String(value.stack)
        .split('\n')
        .map((line) => /^\s*at (?:async )?([^\s(]+) \(/.exec(line))
        .filter(Boolean)
        .map((m) => m[1]);
      return { name: value.name, message: value.message, frames };
    }
    return { name: 'NonError', message: String(value), frames: [] };
  }
  return null;
}
