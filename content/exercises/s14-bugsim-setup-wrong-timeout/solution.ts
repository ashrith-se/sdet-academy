const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function startReport(base: string, ms: number) {
  const report = { done: false };
  fetch(`${base}/api/report?ms=${ms}`).then(() => {
    report.done = true;
  });
  return report;
}

async function waitUntil(check: () => boolean, timeoutMs: number): Promise<void> {
  const end = Date.now() + timeoutMs;
  while (!check()) {
    if (Date.now() > end) throw new Error('Gave up waiting');
    await sleep(50);
  }
}

export const TIMEOUT_MS = 4000;

// A report that normally takes about 800 ms.
export async function reportLoads(base: string): Promise<boolean> {
  const report = startReport(base, 800);
  await waitUntil(() => report.done, TIMEOUT_MS);
  return true;
}
