export async function tricks(page) {
  const button = page.getByRole('button', { name: 'Select item' });

  await button.click({ modifiers: ['Shift'] });
  await page.mouse.click(150, 140);
}
