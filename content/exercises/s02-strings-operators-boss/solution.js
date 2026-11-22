export function formatReport(name, passed, total) {
  const clean = String(name).trim();
  const label = clean.charAt(0).toUpperCase() + clean.slice(1);
  const p = Number(passed);
  const t = Number(total);
  if (Number.isNaN(p) || Number.isNaN(t)) return `${label}: invalid numbers`;
  if (t === 0) return `${label}: no tests`;
  return `${label}: ${p}/${t} passed (${Math.round((p / t) * 100)}%)`;
}
