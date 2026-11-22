import { test, expect } from '@playwright/test';
import answers from './answers.js';

const PAGE = `<style>
  #menu { display: flex; }   #burger { display: none; }
  @media (max-width: 600px) { #menu { display: none; }  #burger { display: block; } }
</style>
<nav id="menu"><a href="#">Home</a></nav>
<button id="burger">Menu</button>
<iframe id="f" srcdoc="<button id='inner-btn'>Inside</button>"></iframe>`;

test('responsive layout and frames', async ({ page }) => {
  await page.setContent(PAGE);
  await page.frameLocator('#f').locator('#inner-btn').waitFor();
  const visibleAt = async (w, sel) => {
    await page.setViewportSize({ width: w, height: 800 });
    return page.locator(sel).isVisible();
  };
  const truth = {
    menuVisibleAt1200: await visibleAt(1200, '#menu'),
    menuVisibleAt600: await visibleAt(600, '#menu'),
    menuVisibleAt500: await visibleAt(500, '#menu'),
    burgerVisibleAt500: await visibleAt(500, '#burger'),
    framesCount: page.frames().length,
    plainLocatorSeesInnerButton: (await page.locator('#inner-btn').count()) > 0,
    frameLocatorSeesInnerButton: (await page.frameLocator('#f').locator('#inner-btn').count()) > 0,
  };
  const why = {
    menuVisibleAt1200: 'Wide screens: the media query does not apply, so the menu shows.',
    menuVisibleAt600: 'max-width: 600px includes 600 itself, so the small-screen rules already apply at exactly 600.',
    menuVisibleAt500: 'At 500 the small-screen rules hide the menu.',
    burgerVisibleAt500: 'At 500 the burger button is displayed.',
    framesCount: 'Count the main page plus each iframe.',
    plainLocatorSeesInnerButton: 'A plain page locator does not enter an iframe.',
    frameLocatorSeesInnerButton: 'frameLocator is the way into an iframe.',
  };
  for (const key of Object.keys(truth)) {
    expect(answers?.[key], `${key}: the real browser says ${truth[key]}. ${why[key]}`).toBe(truth[key]);
  }
});

test('history: back and forward', async ({ page }) => {
  await page.goto('/login.html');
  await page.goto('/shop.html');
  await page.goBack();
  const back = new URL(page.url()).pathname;
  await page.goForward();
  const forward = new URL(page.url()).pathname;
  expect(answers?.pathAfterBack, `After Back the real path is ${back}. Back moves to the previous history entry.`).toBe(back);
  expect(answers?.pathAfterForward, `After Forward the real path is ${forward}.`).toBe(forward);
});
