import { test, expect } from '@playwright/test';
import answers from './order.js';

const page_html = (stop) => `
<div id="outer" style="padding:20px;background:#eee">
  <div id="middle" style="padding:30px;background:#ccc"><button id="inner">Go</button></div>
</div>
<script>
  window.log = [];
  const L = (n) => () => window.log.push(n);
  outer.addEventListener('click', L('outer-capture'), true);
  outer.addEventListener('click', L('outer'));
  middle.addEventListener('click', (e) => { window.log.push('middle'); ${stop ? 'e.stopPropagation();' : ''} });
  inner.addEventListener('click', L('inner'));
</script>`;

test('clicking the button: capture down, then bubble up', async ({ page }) => {
  await page.setContent(page_html(false));
  await page.click('#inner');
  const real = await page.evaluate(() => window.log);
  expect(answers?.clickInner, `Real order was ${JSON.stringify(real)}. Capture listeners go first (top down), then the target, then bubbling listeners go up.`).toEqual(real);
});

test('clicking the middle box itself', async ({ page }) => {
  await page.setContent(page_html(false));
  await page.click('#middle', { position: { x: 3, y: 3 } });
  const real = await page.evaluate(() => window.log);
  expect(answers?.clickMiddle, `Real order was ${JSON.stringify(real)}. The button is not involved: the middle box is the target now.`).toEqual(real);
});

test('stopPropagation in the middle handler', async ({ page }) => {
  await page.setContent(page_html(true));
  await page.click('#inner');
  const real = await page.evaluate(() => window.log);
  expect(answers?.clickInnerStopped, `Real order was ${JSON.stringify(real)}. The middle handler runs, then the event goes no further up, so the outer bubbling listener never fires (the capture one already ran on the way down).`).toEqual(real);
});
