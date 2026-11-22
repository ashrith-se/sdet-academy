const DEV_TOOLS = ['node', 'npm', 'npx', 'vite', 'tsx'];

function findListener(lines, port) {
  for (const line of lines) {
    const c = line.trim().split(/\s+/);
    if (c.length < 5 || c[0] !== 'TCP' || c[3] !== 'LISTENING') continue;
    const local = c[1];
    if (Number(local.slice(local.lastIndexOf(':') + 1)) === port) return Number(c[4]);
  }
  return null;
}

export function stopPlan(lines, port, processes, platform) {
  const pid = findListener(lines, port);
  if (pid === null) return { action: 'none' };
  const proc = processes.find((p) => p.pid === pid);
  const name = proc ? proc.name : 'unknown';
  const base = name.toLowerCase().replace(/\.(exe|cmd)$/, '');
  if (!proc || !DEV_TOOLS.includes(base)) return { action: 'ask', pid, name };
  const command = platform === 'windows' ? 'Stop-Process -Id ' + pid : 'kill ' + pid;
  return { action: 'stop', pid, name, command };
}
