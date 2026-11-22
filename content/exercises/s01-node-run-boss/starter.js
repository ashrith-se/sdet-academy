// Boss mission: parse process.argv style input.
export function parseArgs(argv) {
  const [node, script, ...rest] = argv;
  const flags = {};
  const args = [];
  // TODO: walk "rest" and fill flags and args
  return { node, script, flags, args };
}
