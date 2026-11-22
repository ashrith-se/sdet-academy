export function exportResults(results) {
  return JSON.stringify(results, (key, value) => (key === 'token' || key === 'password' ? undefined : value));
}

export function importResults(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data.map((r) => (r && r.at !== undefined ? { ...r, at: new Date(r.at) } : r));
}
