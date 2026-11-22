export function unsafeFiles(paths) {
  return paths.filter((path) => {
    const parts = path.split('/');
    const name = parts[parts.length - 1];
    if (name === '.env' || (name.startsWith('.env.') && !['.env.example', '.env.sample'].includes(name))) return true;
    if (/\.(pem|key|p12)$/.test(name)) return true;
    if (parts[0] === 'auth' && parts.length > 1 && name.endsWith('.json')) return true;
    if (parts.includes('node_modules')) return true;
    if (['dist', 'test-results', 'playwright-report', '.runtime'].includes(parts[0]) && parts.length > 1) return true;
    if (name.endsWith('.log')) return true;
    return false;
  });
}
