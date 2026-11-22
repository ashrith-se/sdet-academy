import { test, expect } from '@playwright/test';
import answers from './answers.js';

const SOURCE = `<ul id="todos"><li>Write test</li></ul>
<button id="add">Add</button> <button id="clear">Clear</button>
<script>
  let n = 1;
  add.onclick = () => { n++; const li = document.createElement('li'); li.textContent = 'Task ' + n; todos.appendChild(li); };
  clear.onclick = () => todos.replaceChildren();
</script>`;

test('your predictions match the real live DOM', async ({ page }) => {
  await page.setContent(SOURCE);
  const items = page.locator('#todos li');
  for (let i = 0; i < 3; i++) await page.click('#add');
  const count1 = await items.count();
  const last1 = await items.last().textContent();
  expect(answers?.afterThreeAdds?.count, `After 3 adds the list really has ${count1} items (the original one plus 3). You said ${answers?.afterThreeAdds?.count}.`).toBe(count1);
  expect(answers?.afterThreeAdds?.lastText, `The last item's text is really "${last1}". Remember the counter n goes up BEFORE the item is named.`).toBe(last1);

  await page.click('#clear');
  await page.click('#add');
  const count2 = await items.count();
  const first2 = await items.first().textContent();
  expect(answers?.afterClearThenAdd?.count, `After Clear and one Add the list really has ${count2} item(s). You said ${answers?.afterClearThenAdd?.count}.`).toBe(count2);
  expect(answers?.afterClearThenAdd?.firstText, `The first item's text is really "${first2}". Clear removes items but does not reset the counter n.`).toBe(first2);

  expect(answers?.sourceHasTask2, 'The original HTML source text never contains "Task 2": scripts create it later in the live DOM. Answer false.').toBe(SOURCE.includes('Task 2'));
});
