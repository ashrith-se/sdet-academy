// A good log line has a label AND the value.
// Lists and objects need JSON.stringify. Without it they print as "[object Object]".
export function logLine(label, value) {
  return `${label}: ${JSON.stringify(value)}`;
}
