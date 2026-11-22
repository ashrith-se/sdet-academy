const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitFor(condition, { timeoutMs = 1000, intervalMs = 10 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (true) {
    try {
      const value = await condition();
      if (value) return value;
    } catch (error) {
      last = error;
    }
    if (Date.now() + intervalMs >= deadline) break;
    await sleep(intervalMs);
  }
  throw new Error(`Timed out after ${timeoutMs}ms`, last ? { cause: last } : undefined);
}
