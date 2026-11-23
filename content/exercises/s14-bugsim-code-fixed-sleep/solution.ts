const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Starts a report in the background. report.done becomes true when the server has answered.
function startReport(base: string, ms: number) {
  const report = { done: false, rows: 0 };
  fetch(`${base}/api/report?ms=${ms}`).then(async (res) => {
    const body = (await res.json()) as { rows: unknown[] };
    report.rows = body.rows.length;
    report.done = true;
  });
  return report;
}

// Checks every 50 ms until check() is true. Gives up with an error after timeoutMs.
async function waitUntil(check: () => boolean, timeoutMs = 5000): Promise<void> {
  const end = Date.now() + timeoutMs;
  while (!check()) {
    if (Date.now() > end) throw new Error('Gave up waiting');
    await sleep(50);
  }
}

// Loads the report from a server that needs serverMs, then returns the number of rows.
export async function rowsAfterLoad(base: string, serverMs: number): Promise<number> {
  const report = startReport(base, serverMs);
  await waitUntil(() => report.done);
  return report.rows;
}
