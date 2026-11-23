const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Starts a report in the background. report.done becomes true when the server has answered.
function startReport(base, ms) {
  const report = { done: false, rows: 0 };
  fetch(`${base}/api/report?ms=${ms}`).then(async (res) => {
    const body = (await res.json());
    report.rows = body.rows.length;
    report.done = true;
  });
  return report;
}
// Checks every 50 ms until check() is true. Gives up with an error after timeoutMs.
async function waitUntil(check, timeoutMs = 5000) {
  const end = Date.now() + timeoutMs;
  while (!check()) {
    if (Date.now() > end)
      throw new Error('Gave up waiting');
    await sleep(50);
  }
}
// Loads the report from a server that needs serverMs, then returns the number of rows.
export async function rowsAfterLoad(base, serverMs) {
  const report = startReport(base, serverMs);
  // 👉 YOUR TURN: replace this fixed sleep with: wait until report.done is true.
  await sleep(1000);
  if (!report.done)
    throw new Error('The report was not ready yet');
  return report.rows;
}
