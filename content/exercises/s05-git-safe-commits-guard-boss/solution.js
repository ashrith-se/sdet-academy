function isUnsafe(path) {
  const parts = path.split('/');
  const name = parts[parts.length - 1];
  if (name === '.env' || (name.startsWith('.env.') && !['.env.example', '.env.sample'].includes(name))) return true;
  if (/\.(pem|key|p12)$/.test(name)) return true;
  if (parts[0] === 'auth' && parts.length > 1 && name.endsWith('.json')) return true;
  if (parts.includes('node_modules')) return true;
  if (['dist', 'test-results', 'playwright-report', '.runtime'].includes(parts[0]) && parts.length > 1) return true;
  return name.endsWith('.log');
}

const NAMED = /(password|passwd|pwd|secret|token|api[_-]?key)\w*["']?\s*[:=]\s*(["'])([^"']{8,})\2/i;
const ENV = /^\+\s*[A-Za-z0-9_]*(PASSWORD|SECRET|TOKEN|API_?KEY)[A-Za-z0-9_]*\s*=\s*(\S{8,})\s*$/i;
const KEY = /-----BEGIN [A-Z ]*PRIVATE KEY-----/;
const placeholder = (v) => /^(process\.env|\$\{|<)/.test(v) || /example|changeme|placeholder|your-/i.test(v);

function secretLines(diff) {
  const lines = [];
  diff.split('\n').forEach((line, i) => {
    if (!line.startsWith('+') || line.startsWith('+++')) return;
    const body = line.slice(1);
    const named = NAMED.exec(body);
    const env = ENV.exec(line);
    if (KEY.test(body) || (named && !placeholder(named[3])) || (env && !placeholder(env[2]))) lines.push(i + 1);
  });
  return lines;
}

export function preCommitCheck({ stagedFiles, diff }) {
  const problems = [];
  for (const f of stagedFiles) {
    if (isUnsafe(f.path)) problems.push({ type: 'unsafe-file', path: f.path });
    if (f.size > 1_000_000) problems.push({ type: 'large-file', path: f.path });
  }
  for (const line of secretLines(diff)) problems.push({ type: 'secret', line });
  return { ok: problems.length === 0, problems };
}
