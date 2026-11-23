export async function moveAndScroll(page) {
  const card = page.getByText('Task A');
  const zone = page.getByTestId('zone');
  const footer = page.getByText('Page footer');

  await card.dragTo(zone);
  await page.setViewportSize({ width: 800, height: 400 });
  await footer.scrollIntoViewIfNeeded();
}
