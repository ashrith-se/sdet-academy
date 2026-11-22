export async function loadDashboard(loaders) {
  const entries = Object.entries(loaders);
  const settled = await Promise.allSettled(entries.map(([, loader]) => (async () => loader())()));
  const data = {};
  const errors = {};
  settled.forEach((result, i) => {
    const key = entries[i][0];
    if (result.status === 'fulfilled') data[key] = result.value;
    else errors[key] = result.reason instanceof Error ? result.reason.message : String(result.reason);
  });
  return { data, errors };
}
