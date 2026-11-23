export async function uploadNotes(page) {
  await page.goto('/actions.html');
  // 👉 YOUR TURN, job 1: put this file into the "Choose a file" box.
  const file = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') };
}

export async function downloadReport(page) {
  // 👉 YOUR TURN, job 2: click the link "Download report" while we wait for the download.
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    // add the click here
  ]);
  return download.suggestedFilename();
}
