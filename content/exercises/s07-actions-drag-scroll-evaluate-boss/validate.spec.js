import { test, expect } from '@playwright/test';
import { moveAndScroll } from './move-and-scroll.js';

const PAGE = "\n<style>body{margin:0} #zone{width:200px;height:80px;border:2px dashed #888;margin:20px} #card{display:inline-block;padding:8px;background:#fd8;margin:20px} #tall{height:1500px}</style>\n<div id=\"card\" draggable=\"true\">Task A</div>\n<div id=\"zone\" data-testid=\"zone\">Drop here</div>\n<p data-testid=\"msg\"></p>\n<div id=\"tall\"></div>\n<footer>Page footer</footer>\n<script>\nconst msg = document.querySelector('[data-testid=msg]');\ndocument.getElementById('card').addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', 'Task A'));\nconst zone = document.getElementById('zone');\nzone.addEventListener('dragover', (e) => e.preventDefault());\nzone.addEventListener('drop', (e) => { e.preventDefault(); msg.textContent = 'Dropped: ' + e.dataTransfer.getData('text/plain'); });\n</script>";

test('the card is dropped on the zone', async ({ page }) => {
  await page.setContent(PAGE);
  await moveAndScroll(page);
  await expect(page.getByTestId('msg'), 'The page should say "Dropped: Task A". Use card.dragTo(zone).').toHaveText('Dropped: Task A');
});

test('the window has the new size and the footer is on screen', async ({ page }) => {
  await page.setContent(PAGE);
  await moveAndScroll(page);
  expect(page.viewportSize(), 'The window should be 800 wide and 400 high. Use page.setViewportSize({ width: 800, height: 400 }).').toEqual({ width: 800, height: 400 });
  await expect(page.getByText('Page footer'), 'The footer should be inside the visible window. Use footer.scrollIntoViewIfNeeded().').toBeInViewport();
});
