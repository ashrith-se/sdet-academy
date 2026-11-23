export async function actionsTour(page) {
  await page.goto('/actions.html');

  const dbl = page.getByRole('button', { name: 'Double-click me' });
  await dbl.dblclick();
  await dbl.dblclick();

  const right = page.getByRole('button', { name: 'Right-click me' });
  await right.click({ button: 'right' });
  const box = page.getByLabel('Type here');
  await box.fill('I did it');
  await box.press('Enter');
}
