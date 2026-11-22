export function topFunction(error) {
  const lines = String(error.stack).split('\n');
  const frame = lines.find((line) => line.trim().startsWith('at '));
  if (!frame) return null;
  const match = /^\s*at (?:async )?([^\s(]+) \(/.exec(frame);
  return match ? match[1] : null;
}
