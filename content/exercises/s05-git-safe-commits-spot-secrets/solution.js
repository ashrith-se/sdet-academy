const NAMED = /(password|passwd|pwd|secret|token|api[_-]?key)\w*["']?\s*[:=]\s*(["'])([^"']{8,})\2/i;
const ENV = /^\+\s*[A-Za-z0-9_]*(PASSWORD|SECRET|TOKEN|API_?KEY)[A-Za-z0-9_]*\s*=\s*(\S{8,})\s*$/i;
const KEY = /-----BEGIN [A-Z ]*PRIVATE KEY-----/;

function isPlaceholder(value) {
  return /^(process\.env|\$\{|<)/.test(value) || /example|changeme|placeholder|your-/i.test(value);
}

export function findSecrets(diff) {
  const hits = [];
  diff.split('\n').forEach((line, i) => {
    if (!line.startsWith('+') || line.startsWith('+++')) return;
    const body = line.slice(1);
    if (KEY.test(body)) {
      hits.push(i + 1);
      return;
    }
    const named = NAMED.exec(body);
    if (named && !isPlaceholder(named[3])) {
      hits.push(i + 1);
      return;
    }
    const env = ENV.exec(line);
    if (env && !isPlaceholder(env[2])) hits.push(i + 1);
  });
  return hits;
}
