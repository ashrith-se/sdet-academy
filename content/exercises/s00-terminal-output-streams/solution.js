export function summarise(events, exitCode) {
  const join = (stream) => events.filter((e) => e.stream === stream).map((e) => e.text).join('');
  return { stdout: join('stdout'), stderr: join('stderr'), passed: exitCode === 0 };
}
