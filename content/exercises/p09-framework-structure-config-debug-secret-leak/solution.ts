// Failure scenario. File: utils/logger.ts in a real project.
// A teammate read the CI log of a test run and found the test password in it.
// The logger has a function that should hide secrets. Find out why it does not.

export type Level = 'info' | 'warn' | 'error';

// Replaces each secret in the text with ******** .
export function maskSecrets(text: string, secrets: string[]): string {
  let out = text;
  for (const secret of secrets) {
    if (secret === '') continue;
    out = out.replaceAll(secret, '********');
  }
  return out;
}

export function createLogger(prefix: string, sink: (line: string) => void, secrets: string[] = []) {
  function write(level: Level, text: string): void {
    sink(`[${prefix}] ${level.toUpperCase()} ${maskSecrets(text, secrets)}`);
  }
  return {
    info: (text: string) => write('info', text),
    warn: (text: string) => write('warn', text),
    error: (text: string) => write('error', text),
  };
}
