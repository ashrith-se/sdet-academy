export async function doubleInPage(page, n) {
  await page.goto('/');
  return await page.evaluate((x) => x * 2, n);
}
