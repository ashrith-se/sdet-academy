export async function valueOrFallback(load, fallback) {
  try {
    return await load();
  } catch {
    return fallback;
  }
}
