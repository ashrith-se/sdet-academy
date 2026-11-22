import { test, expect } from '@playwright/test';
import { html } from './page.js';

const checks = [
  ['navigation', 'Main', 'Turn the menu container into a <nav> and give it aria-label="Main".'],
  ['link', 'Cart', 'The cart link has only an icon: it needs the text (or aria-label) "Cart".'],
  ['textbox', 'Search products', 'A placeholder is not a dependable name. Add aria-label="Search products" or a label.'],
  ['button', 'Search', 'A clickable <div> is not a button. Use <button> and give the icon-only button aria-label="Search".'],
  ['img', 'Shop logo', 'Images need alt text: alt="Shop logo".'],
];
for (const [role, name, advice] of checks) {
  test(`getByRole('${role}', { name: '${name}' }) finds exactly one element`, async ({ page }) => {
    await page.setContent(html);
    const n = await page.getByRole(role, { name, exact: true }).count();
    expect(n, `Found ${n} element(s) for role "${role}" and name "${name}". ${advice}`).toBe(1);
  });
}
