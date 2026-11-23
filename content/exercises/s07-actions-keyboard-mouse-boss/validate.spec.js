import { test, expect } from '@playwright/test';
import { tricks } from './modifier-mouse.js';

const PAGE = `
<style>body{margin:0} #pad{position:absolute;left:100px;top:100px;width:200px;height:100px;background:#ccc}</style>
<button id="b">Select item</button>
<p data-testid="out"></p>
<div id="pad" aria-label="Pad"></div>
<p data-testid="pos"></p>
<script>
document.getElementById('b').addEventListener('click', (e) => {
  document.querySelector('[data-testid=out]').textContent = e.shiftKey ? 'Shift+click' : 'Plain click';
});
const pad = document.getElementById('pad');
pad.addEventListener('click', (e) => {
  const r = pad.getBoundingClientRect();
  document.querySelector('[data-testid=pos]').textContent = 'Pad clicked at ' + Math.round(e.clientX - r.left) + ',' + Math.round(e.clientY - r.top);
});
</script>`;

test('the button is clicked while Shift is held', async ({ page }) => {
  await page.setContent(PAGE);
  await tricks(page);
  await expect(page.getByTestId('out'), 'The page should say "Shift+click". Use click({ modifiers: [\'Shift\'] }).').toHaveText('Shift+click');
});

test('the pad is clicked at the right place', async ({ page }) => {
  await page.setContent(PAGE);
  await tricks(page);
  await expect(page.getByTestId('pos'), 'The pad should say "Pad clicked at 50,40". Use page.mouse.click(150, 140).').toHaveText('Pad clicked at 50,40');
});
