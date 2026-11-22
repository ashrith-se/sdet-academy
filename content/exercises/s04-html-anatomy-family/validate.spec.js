import { test, expect } from '@playwright/test';
import answers from './answers.js';

const PAGE = `<main id="shop"><h1>Shop</h1><ul id="menu"><li>Tea</li><li>Coffee</li><li>Cake</li></ul><p id="note">Open <b>daily</b></p></main>`;

test('your family-tree answers match the real DOM', async ({ page }) => {
  await page.setContent(PAGE);
  const truth = await page.evaluate(() => {
    const tagOf = (e) => e.tagName.toLowerCase();
    return {
      menuChildren: document.querySelector('ul').children.length,
      secondItemText: document.querySelector('ul').children[1].textContent,
      childrenOfMain: document.querySelector('main').children.length,
      parentOfBold: tagOf(document.querySelector('b').parentElement),
      parentOfNote: tagOf(document.querySelector('#note').parentElement),
      nextSiblingOfH1: tagOf(document.querySelector('h1').nextElementSibling),
    };
  });
  const hints = {
    menuChildren: 'Count only the <li> elements directly inside the <ul>.',
    secondItemText: 'The second <li> (counting from 1) holds this text.',
    childrenOfMain: 'Direct children of <main>: elements one level down, not the grandchildren.',
    parentOfBold: 'Which element directly contains <b>?',
    parentOfNote: 'Which element directly contains <p id="note">?',
    nextSiblingOfH1: 'A sibling shares the parent; look at what follows <h1> inside <main>.',
  };
  for (const key of Object.keys(truth)) {
    expect(answers?.[key], `${key}: ${hints[key]}`).toBe(truth[key]);
  }
});
