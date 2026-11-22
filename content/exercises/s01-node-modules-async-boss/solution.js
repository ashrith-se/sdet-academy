const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitForServer(baseUrl, { attempts = 10, waitMs = 50, fetchFn = fetch } = {}) {
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetchFn(new URL('/health', baseUrl));
      if (res.ok) return true;
    } catch {
      // server not listening yet: fall through and retry
    }
    if (i < attempts) await sleep(waitMs);
  }
  throw new Error('Server not ready after ' + attempts + ' attempts');
}
