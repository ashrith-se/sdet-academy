// A defect report. A developer should be able to repeat the bug from this note alone.
// 👉 YOUR TURN: fix severity and actual. Allowed severity words: critical, major, minor, trivial.
export const report = {
  title: 'Cart total is wrong after using promo code SAVE10 twice',
  severity: 'very bad',
  steps: ['Open the shop and log in', 'Add one mug to the cart', 'Apply the promo code SAVE10 two times'],
  expected: 'Total is 90.00',
  actual: 'Total is 90.00',
  environment: { browser: 'chromium', browserVersion: '141.0', os: 'Windows 11' },
};
