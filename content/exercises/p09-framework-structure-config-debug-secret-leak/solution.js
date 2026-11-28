// Failure scenario. File: utils/logger.ts in a real project.
// A teammate read the CI log of a test run and found the test password in it.
// The logger has a function that should hide secrets. Find out why it does not.

// Replaces each secret in the text with ******** .
export function maskSecrets(text, secrets) {
  let out = text;
  for (const secret of secrets) {
    if (secret === '') continue;
    out = out.replaceAll(secret, '********');
  }
  return out;
}

export function createLogger(prefix, sink, secrets = []) {
  function write(level, text) {
    sink(`[${prefix}] ${level.toUpperCase()} ${maskSecrets(text, secrets)}`);
  }
  return {
    info: (text) => write('info', text),
    warn: (text) => write('warn', text),
    error: (text) => write('error', text),
  };
}
