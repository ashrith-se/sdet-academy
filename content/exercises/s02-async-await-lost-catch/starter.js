// Debug mission: the catch never runs for async failures.
export async function valueOrFallback(load, fallback) {
  try {
    return load();
  } catch {
    return fallback;
  }
}
